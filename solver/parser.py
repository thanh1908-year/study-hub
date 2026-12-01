"""Bộ phân tích an toàn: SymPy cho biểu thức toán và AST cho Python/Tin học.

Không dùng eval() trực tiếp trên dữ liệu người dùng. Mọi biểu thức đều đi qua
whitelist ký tự/tên gọi hoặc validator AST trước khi thực thi.
"""

from __future__ import annotations

import ast
import re
from typing import Any

import sympy as sp
from sympy.parsing.sympy_parser import (
    convert_xor,
    implicit_multiplication_application,
    parse_expr,
    standard_transformations,
)

SYMBOL_NAMES = {"x", "y", "z", "t", "n", "a", "b", "c", "k", "m", "v", "u", "s", "r", "i"}
SYMPY_FUNCS = {
    "sin": sp.sin,
    "cos": sp.cos,
    "tan": sp.tan,
    "sqrt": sp.sqrt,
    "log": sp.log,
    "ln": sp.log,
    "exp": sp.exp,
    "Abs": sp.Abs,
    "factorial": sp.factorial,
    "Max": sp.Max,
    "Min": sp.Min,
    "Rational": sp.Rational,
}
TRANSFORMATIONS = standard_transformations + (implicit_multiplication_application, convert_xor)
_BAD_TOKEN = re.compile(r"__|import|eval|exec|open|lambda|class|input|getattr|setattr|globals|locals", re.I)
_ALLOWED_CHARS = re.compile(r"[^0-9A-Za-z+\-*/^().,_=\s]")


def parse_math(text: str, local_overrides: dict[str, Any] | None = None) -> sp.Expr:
    """Phân tích biểu thức toán thành SymPy Expr với môi trường bị giới hạn."""
    source = str(text).strip()
    if not source or len(source) > 500:
        raise ValueError("Biểu thức trống hoặc quá dài (tối đa 500 ký tự).")
    if _ALLOWED_CHARS.search(source):
        raise ValueError("Biểu thức chứa ký tự không được phép.")
    if _BAD_TOKEN.search(source):
        raise ValueError("Biểu thức chứa từ khóa không được phép.")

    local: dict[str, Any] = {name: sp.Symbol(name) for name in SYMBOL_NAMES}
    local.update({"E": sp.E, "pi": sp.pi, "oo": sp.oo, "I": sp.I})
    local.update(SYMPY_FUNCS)
    if local_overrides:
        local.update(local_overrides)

    return parse_expr(source, local_dict=local, transformations=TRANSFORMATIONS, evaluate=True)


def as_number(value: Any) -> sp.Expr:
    """Chuyển chuỗi số ('1/2', '2*pi') thành SymPy number."""
    return parse_math(str(value))


# ---------------------------------------------------------------------------
# Python an toàn (Tin học)
# ---------------------------------------------------------------------------

SAFE_FUNCS: dict[str, Any] = {
    "range": range,
    "len": len,
    "int": int,
    "float": float,
    "str": str,
    "bool": bool,
    "abs": abs,
    "min": min,
    "max": max,
    "sum": sum,
    "pow": pow,
    "round": round,
    "list": list,
    "sorted": sorted,
    "print": print,
}

_ALLOWED_NODES = (
    ast.Module, ast.Expression, ast.Expr, ast.Assign, ast.AugAssign, ast.AnnAssign,
    ast.For, ast.While, ast.If, ast.Pass, ast.Break, ast.Continue,
    ast.BinOp, ast.UnaryOp, ast.BoolOp, ast.Compare, ast.Call,
    ast.Name, ast.Load, ast.Store, ast.Constant,
    ast.List, ast.Tuple, ast.Dict, ast.Set, ast.Subscript, ast.Slice, ast.keyword,
    ast.Add, ast.Sub, ast.Mult, ast.Div, ast.FloorDiv, ast.Mod, ast.Pow, ast.MatMult,
    ast.UAdd, ast.USub, ast.Not, ast.Invert,
    ast.And, ast.Or, ast.Lt, ast.LtE, ast.Gt, ast.GtE, ast.Eq, ast.NotEq, ast.In, ast.NotIn,
    ast.Is, ast.IsNot,
)


class BreakSignal(Exception):
    pass


class ContinueSignal(Exception):
    pass


def _validate(node: ast.AST, allowed_names: set[str] | None = None, program_mode: bool = False) -> None:
    for child in ast.walk(node):
        if not isinstance(child, _ALLOWED_NODES):
            raise ValueError(f"Cấu trúc Python không được hỗ trợ: {type(child).__name__}")
        if isinstance(child, ast.Name):
            if child.id.startswith("_"):
                raise ValueError("Tên biến bắt đầu bằng '_' bị cấm.")
            if allowed_names is not None and child.id not in allowed_names and child.id not in SAFE_FUNCS:
                raise ValueError(f"Biến không được khai báo: {child.id}")
        if isinstance(child, ast.Call):
            if not isinstance(child.func, ast.Name) or child.func.id not in SAFE_FUNCS:
                raise ValueError("Chỉ được gọi các hàm an toàn đã cho phép.")
        if isinstance(child, (ast.Assign, ast.AugAssign, ast.AnnAssign, ast.For)):
            targets = child.targets if isinstance(child, ast.Assign) else [child.target]
            for target in targets:
                if not isinstance(target, ast.Name):
                    raise ValueError("Chỉ gán cho biến đơn, không gán cho thuộc tính/phần tử.")
        if program_mode and isinstance(child, (ast.Import, ast.ImportFrom)):
            raise ValueError("Không cho phép import.")


def eval_expression(source: str, names: dict[str, Any]) -> Any:
    """Đánh giá biểu thức Boolean/số với whitelist AST."""
    tree = ast.parse(str(source).strip(), mode="eval")
    _validate(tree, allowed_names=set(names))
    scope = {"__builtins__": {}}
    scope.update(SAFE_FUNCS)
    scope.update(names)
    return eval(compile(tree, "<safe-expression>", "eval"), scope, {})  # noqa: S307 - AST đã kiểm soát


class SafePythonRunner:
    """Thực thi tập con nhỏ của Python, có giới hạn bước và không truy cập hệ thống."""

    MAX_STEPS = 20_000
    MAX_SNAPSHOTS = 30

    def __init__(self) -> None:
        self.vars: dict[str, Any] = {}
        self.output: list[str] = []
        self.steps: list[str] = []
        self.ticks = 0

    def _tick(self) -> None:
        self.ticks += 1
        if self.ticks > self.MAX_STEPS:
            raise ValueError("Chương trình chạy quá số bước cho phép.")

    def _snapshot(self) -> None:
        if len(self.steps) < self.MAX_SNAPSHOTS:
            self.steps.append(", ".join(f"{k} = {v}" for k, v in self.vars.items()) or "(chưa có biến)")

    def evaluate(self, node: ast.AST) -> Any:
        if isinstance(node, ast.Constant):
            return node.value
        if isinstance(node, ast.Name):
            if node.id in self.vars:
                return self.vars[node.id]
            if node.id in SAFE_FUNCS:
                return SAFE_FUNCS[node.id]
            raise ValueError(f"Biến chưa được định nghĩa: {node.id}")
        if isinstance(node, ast.List):
            return [self.evaluate(item) for item in node.elts]
        if isinstance(node, ast.Tuple):
            return tuple(self.evaluate(item) for item in node.elts)
        if isinstance(node, ast.Dict):
            return {self.evaluate(k): self.evaluate(v) for k, v in zip(node.keys, node.values)}
        if isinstance(node, ast.Subscript):
            return self.evaluate(node.value)[self.evaluate(node.slice)]
        if isinstance(node, ast.BinOp):
            left, right = self.evaluate(node.left), self.evaluate(node.right)
            ops = {
                ast.Add: lambda: left + right, ast.Sub: lambda: left - right,
                ast.Mult: lambda: left * right, ast.Div: lambda: left / right,
                ast.FloorDiv: lambda: left // right, ast.Mod: lambda: left % right,
                ast.Pow: lambda: left ** right,
            }
            for op_type, action in ops.items():
                if isinstance(node.op, op_type):
                    return action()
            raise ValueError("Toán tử không được hỗ trợ.")
        if isinstance(node, ast.UnaryOp):
            value = self.evaluate(node.operand)
            if isinstance(node.op, ast.USub):
                return -value
            if isinstance(node.op, ast.UAdd):
                return +value
            if isinstance(node.op, ast.Not):
                return not value
            raise ValueError("Toán tử một ngôi không được hỗ trợ.")
        if isinstance(node, ast.BoolOp):
            values = [self.evaluate(v) for v in node.values]
            return all(values) if isinstance(node.op, ast.And) else any(values)
        if isinstance(node, ast.Compare):
            left = self.evaluate(node.left)
            matched = True
            for op, comparator in zip(node.ops, node.comparators):
                right = self.evaluate(comparator)
                if isinstance(op, ast.Lt):
                    matched = bool(left < right)
                elif isinstance(op, ast.LtE):
                    matched = bool(left <= right)
                elif isinstance(op, ast.Gt):
                    matched = bool(left > right)
                elif isinstance(op, ast.GtE):
                    matched = bool(left >= right)
                elif isinstance(op, ast.Eq):
                    matched = bool(left == right)
                elif isinstance(op, ast.NotEq):
                    matched = bool(left != right)
                elif isinstance(op, ast.In):
                    matched = bool(left in right)
                elif isinstance(op, ast.NotIn):
                    matched = bool(left not in right)
                else:
                    raise ValueError("Phép so sánh không được hỗ trợ.")
                if not matched:
                    break
                left = right
            return matched
        if isinstance(node, ast.Call):
            if not isinstance(node.func, ast.Name) or node.func.id not in SAFE_FUNCS:
                raise ValueError("Hàm không được phép gọi.")
            args = [self.evaluate(arg) for arg in node.args]
            kwargs = {kw.arg: self.evaluate(kw.value) for kw in node.keywords if kw.arg}
            if node.func.id == "print":
                self.output.append(" ".join(str(arg) for arg in args))
                return None
            return SAFE_FUNCS[node.func.id](*args, **kwargs)
        raise ValueError(f"Biểu thức không được hỗ trợ: {type(node).__name__}")

    def execute(self, node: ast.AST) -> None:
        self._tick()
        if isinstance(node, ast.Module):
            for child in node.body:
                self.execute(child)
            return
        if isinstance(node, ast.Assign):
            value = self.evaluate(node.value)
            for target in node.targets:
                if not isinstance(target, ast.Name):
                    raise ValueError("Mục tiêu gán không hợp lệ.")
                self.vars[target.id] = value
            self._snapshot()
            return
        if isinstance(node, ast.AugAssign):
            if not isinstance(node.target, ast.Name):
                raise ValueError("Mục tiêu gán không hợp lệ.")
            current = self.vars.get(node.target.id, 0)
            temp = ast.BinOp(left=ast.Constant(value=current), op=node.op, right=node.value)
            self.vars[node.target.id] = self.evaluate(temp)
            self._snapshot()
            return
        if isinstance(node, ast.Expr):
            self.evaluate(node.value)
            return
        if isinstance(node, ast.Pass):
            return
        if isinstance(node, ast.If):
            if self.evaluate(node.test):
                for child in node.body:
                    self.execute(child)
            else:
                for child in node.orelse:
                    self.execute(child)
            return
        if isinstance(node, ast.For):
            for item in self.evaluate(node.iter):
                self._tick()
                if not isinstance(node.target, ast.Name):
                    raise ValueError("Mục tiêu vòng lặp không hợp lệ.")
                self.vars[node.target.id] = item
                try:
                    for child in node.body:
                        self.execute(child)
                except ContinueSignal:
                    continue
                except BreakSignal:
                    break
                self._snapshot()
            return
        if isinstance(node, ast.While):
            while self.evaluate(node.test):
                self._tick()
                try:
                    for child in node.body:
                        self.execute(child)
                except ContinueSignal:
                    continue
                except BreakSignal:
                    break
            return
        if isinstance(node, ast.Break):
            raise BreakSignal()
        if isinstance(node, ast.Continue):
            raise ContinueSignal()
        raise ValueError(f"Câu lệnh không được hỗ trợ: {type(node).__name__}")


def run_python(code: str) -> dict[str, Any]:
    source = str(code).strip()
    if not source or len(source) > 4000:
        raise ValueError("Chương trình trống hoặc quá dài (tối đa 4000 ký tự).")
    tree = ast.parse(source)
    _validate(tree, program_mode=True)
    runner = SafePythonRunner()
    runner.execute(tree)
    return {"output": runner.output, "steps": runner.steps, "variables": runner.vars}
