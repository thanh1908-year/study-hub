"""Bộ giải theo dạng đề THPT quốc gia: Toán - Lý - Tin học.

Mỗi hàm trả về dict: {answer, numeric, steps, engine}.
"""

from __future__ import annotations

import ast
import itertools
import math
import re
from typing import Any

import sympy as sp

from parser import as_number, eval_expression, parse_math, run_python

EPS = 1e-9


def fmt(value: Any) -> str:
    """Định dạng kết quả SymPy thành chuỗi dễ đọc, khớp đáp án hệ thống."""
    value = sp.simplify(value)
    if isinstance(value, sp.NumberSymbol):
        return str(value)
    if value.is_number:
        if value.is_rational:
            return str(value)
        try:
            number = float(value.evalf())
        except TypeError:
            return str(value)
        if abs(number - round(number)) < EPS:
            return str(int(round(number)))
        return f"{number:.10g}"
    return str(value)


def fmt_decimal(value: Any) -> str:
    """Ưu tiên số thập phân cho các bài Lý (6.8 thay vì 34/5)."""
    value = sp.simplify(value)
    if value.is_rational:
        return f"{float(value):.10g}"
    return fmt(value)


def numeric_of(text: str) -> float | None:
    try:
        cleaned = text.strip()
        if cleaned.startswith("x = "):
            cleaned = cleaned[4:].split(",")[0].strip()
        return float(sp.N(cleaned)) if cleaned else None
    except Exception:
        return None


def make_result(kind: str, answer: str, steps: list[str], numeric: float | None = None, engine: str = "sympy") -> dict[str, Any]:
    return {
        "kind": kind,
        "answer": answer,
        "numeric": numeric if numeric is not None else numeric_of(answer),
        "steps": steps,
        "engine": engine,
    }


def _split_equation(text: str) -> tuple[sp.Expr, sp.Expr]:
    if "=" not in text:
        return parse_math(text), sp.Integer(0)
    left, right = text.split("=", 1)
    return parse_math(left), parse_math(right)


def _satisfies_constraints(solution: sp.Expr, constraints: list[str], variable: sp.Symbol) -> bool:
    for raw in constraints:
        match = re.match(r"\s*([A-Za-z]\w*)\s*(>=|<=|>|<|==|!=)\s*(.+?)\s*$", str(raw))
        if not match:
            continue
        name, op, target_text = match.groups()
        if name != variable.name:
            continue
        target = as_number(target_text)
        try:
            value = float(sp.N(solution))
            limit = float(sp.N(target))
        except (TypeError, ValueError):
            return False
        tests = {
            ">": value > limit, ">=": value >= limit, "<": value < limit,
            "<=": value <= limit, "==": abs(value - limit) < EPS, "!=": abs(value - limit) >= EPS,
        }
        if not tests.get(op, True):
            return False
    return True


def solve_equation(data: dict[str, Any]) -> dict[str, Any]:
    variable = sp.Symbol(str(data.get("variable", "x")))
    left, right = _split_equation(str(data["equation"]))
    equation = sp.Eq(left, right)
    roots = sp.solve(equation, variable)
    constraints = data.get("constraints") or []
    roots = [r for r in roots if _satisfies_constraints(r, constraints, variable)]
    roots = sorted(roots, key=lambda r: float(sp.N(r)) if r.is_number else 0)
    answer = f"{variable.name} = " + ", ".join(fmt(r) for r in roots) if roots else "không có nghiệm"
    steps = [
        f"Đưa về phương trình: {sp.simplify(left - right)} = 0",
        f"Nghiệm tìm được: {', '.join(fmt(r) for r in roots) if roots else 'không có'}",
    ]
    if constraints:
        steps.append("Đã kiểm tra điều kiện: " + "; ".join(map(str, constraints)))
    return make_result("algebra.solve_equation", answer, steps)


def _fmt_interval(interval: sp.Interval, variable: sp.Symbol) -> str:
    start, end = interval.start, interval.end
    # sympy mới trả về BooleanTrue/BooleanFalse nên không dùng `is False` (so sánh tham chiếu sẽ sai).
    left_closed = not interval.left_open
    right_closed = not interval.right_open
    if start == -sp.oo and end != sp.oo:
        return f"{variable.name} {'<=' if right_closed else '<'} {fmt(end)}"
    if end == sp.oo and start != -sp.oo:
        return f"{variable.name} {'>=' if left_closed else '>'} {fmt(start)}"
    if start == -sp.oo and end == sp.oo:
        return f"{variable.name} thuộc R"
    left_symbol = "<=" if left_closed else "<"
    right_symbol = "<=" if right_closed else "<"
    return f"{fmt(start)} {left_symbol} {variable.name} {right_symbol} {fmt(end)}"


def _fmt_solution_set(solution: Any, variable: sp.Symbol) -> str:
    if isinstance(solution, sp.Union):
        return " hoặc ".join(_fmt_interval(part, variable) for part in solution.args)
    if isinstance(solution, sp.Interval):
        return _fmt_interval(solution, variable)
    return str(solution)


def solve_inequality(data: dict[str, Any]) -> dict[str, Any]:
    variable = sp.Symbol(str(data.get("variable", "x")))
    expression = parse_math(str(data["expression"]))
    operator = str(data.get("operator", ">"))
    relation = {">": sp.Gt, ">=": sp.Ge, "<": sp.Lt, "<=": sp.Le}.get(operator, sp.Gt)
    solution = sp.solve_univariate_inequality(relation(expression, 0), variable, relational=False)
    answer = _fmt_solution_set(solution, variable)
    steps = [
        f"Biểu thức: {sp.factor(expression)}",
        f"Điểm tới hạn: {', '.join(fmt(r) for r in sp.solve(sp.Eq(expression, 0), variable))}",
        f"Nghiệm: {answer}",
    ]
    return make_result("algebra.solve_inequality", answer, steps)


def extremum(data: dict[str, Any]) -> dict[str, Any]:
    variable = sp.Symbol(str(data.get("variable", "x")))
    expression = parse_math(str(data["expression"]))
    mode = str(data.get("mode", "min")).lower()
    derivative = sp.diff(expression, variable)
    candidates = list(sp.solve(sp.Eq(derivative, 0), variable))
    for key in ("lower", "upper"):
        if key in data:
            candidates.append(as_number(data[key]))
    unique: list[sp.Expr] = []
    for candidate in candidates:
        if not any(sp.simplify(candidate - seen) == 0 for seen in unique):
            unique.append(candidate)
    values = [(point, sp.simplify(expression.subs(variable, point))) for point in unique]
    chooser = min if mode in {"min", "minimum", "minima"} else max
    point, value = chooser(values, key=lambda pair: float(sp.N(pair[1])))
    # quantity="value" trả về giá trị cực trị (dùng cho câu hỏi "lợi nhuận lớn nhất"), mặc định vẫn là điểm.
    if str(data.get("quantity", "point")).lower() in {"value", "f"}:
        answer = f"{fmt(value)}"
    else:
        answer = f"{variable.name} = {fmt(point)}"
    steps = [
        f"Đạo hàm: f'({variable.name}) = {derivative}",
        "Điểm xét: " + ", ".join(f"{variable.name}={fmt(p)} → f={fmt(v)}" for p, v in values),
        f"Giá trị {'nhỏ' if chooser is min else 'lớn'} nhất: f = {fmt(value)}",
    ]
    return make_result("calculus.extremum", answer, steps)


def definite_integral(data: dict[str, Any]) -> dict[str, Any]:
    variable = sp.Symbol(str(data.get("variable", "x")))
    expression = parse_math(str(data["expression"]))
    lower, upper = as_number(data["lower"]), as_number(data["upper"])
    antiderivative = sp.integrate(expression, variable)
    value = sp.simplify(expression.integrate((variable, lower, upper)))
    steps = [f"Nguyên hàm: F = {antiderivative}", f"F({fmt(upper)}) − F({fmt(lower)}) = {fmt(value)}"]
    return make_result("calculus.definite_integral", fmt(value), steps)


def limit_value(data: dict[str, Any]) -> dict[str, Any]:
    variable = sp.Symbol(str(data.get("variable", "n")))
    expression = parse_math(str(data["expression"]))
    point = as_number(data["point"])
    value = sp.limit(expression, variable, point)
    answer = fmt(value)
    steps = [f"Giới hạn: {sp.limit(expression, variable, point, dir='+') if point == -sp.oo else value}"]
    return make_result("calculus.limit", answer, steps)


def binomial_probability(data: dict[str, Any]) -> dict[str, Any]:
    n, k = int(as_number(data["n"])), int(as_number(data["k"]))
    p = as_number(data["p"])
    probability = sp.simplify(sp.binomial(n, k) * p**k * (1 - p) ** (n - k))
    steps = [f"C({n},{k}) = {sp.binomial(n,k)}", f"P = C({n},{k})·p^{k}·(1−p)^{n-k} = {fmt(probability)}"]
    return make_result("probability.binomial", fmt(probability), steps)


# ---------------------------------------------------------------------------
# Lý lớp 12
# ---------------------------------------------------------------------------

def shm(data: dict[str, Any]) -> dict[str, Any]:
    variable = sp.Symbol(str(data.get("variable", "t")))
    expression = parse_math(str(data["expression"]))
    trig = expression.atoms(sp.cos, sp.sin)
    if not trig:
        raise ValueError("Không tìm thấy thành phần cos/sin trong phương trình dao động.")
    argument = next(iter(trig)).args[0]
    omega = sp.simplify(sp.diff(argument, variable))
    quantity = str(data.get("quantity", "frequency"))
    if quantity == "period":
        value = sp.simplify(2 * sp.pi / omega)
    elif quantity == "amplitude":
        value = sp.simplify(expression.subs(variable, 0) / next(iter(trig)).func(0))
    else:
        value = sp.simplify(omega / (2 * sp.pi))
    steps = [f"Biểu thức: {expression}", f"ω = {fmt(omega)}", f"{quantity} = {fmt(value)}"]
    return make_result("physics.shm", fmt(value), steps)


def wave(data: dict[str, Any]) -> dict[str, Any]:
    speed, frequency = as_number(data["speed"]), as_number(data["frequency"])
    quantity = str(data.get("quantity", "wavelength"))
    if quantity == "frequency":
        value = sp.simplify(speed / as_number(data["wavelength"]))
    else:
        value = sp.simplify(speed / frequency)
    answer = fmt_decimal(value)
    return make_result("physics.wave", answer, [f"v = fλ → λ = {fmt_decimal(speed)}/{fmt_decimal(frequency)} = {answer}"])


def resistors(data: dict[str, Any]) -> dict[str, Any]:
    r1, r2 = as_number(data["r1"]), as_number(data["r2"])
    connection = str(data.get("connection", "parallel"))
    value = sp.simplify(r1 * r2 / (r1 + r2)) if connection == "parallel" else sp.simplify(r1 + r2)
    formula = "R₁R₂/(R₁+R₂)" if connection == "parallel" else "R₁+R₂"
    return make_result("physics.resistors", fmt(value), [f"R = {formula} = {fmt(value)} Ω"])


def ohm(data: dict[str, Any]) -> dict[str, Any]:
    quantity = str(data.get("quantity", "power"))
    if quantity == "current":
        value = sp.simplify(as_number(data["u"]) / as_number(data["r"]))
        formula = "I = U/R"
    else:
        value = sp.simplify(as_number(data["u"]) ** 2 / as_number(data["r"]))
        formula = "P = U²/R"
    return make_result("physics.ohm", fmt_decimal(value), [f"{formula} = {fmt_decimal(value)}"])


def half_life(data: dict[str, Any]) -> dict[str, Any]:
    periods = sp.simplify(as_number(data["elapsed"]) / as_number(data["half_life"]))
    value = sp.Rational(1, 2) ** periods if periods.is_rational else sp.Pow(sp.Rational(1, 2), periods)
    value = sp.simplify(value)
    return make_result(
        "physics.half_life", fmt(value),
        [f"Số chu kỳ bán rã: {fmt(periods)}", f"Phần còn lại: (1/2)^{fmt(periods)} = {fmt(value)}"],
    )


def projectile(data: dict[str, Any]) -> dict[str, Any]:
    v0, g = as_number(data["v0"]), as_number(data["g"])
    angle = as_number(data["angle_deg"]) * sp.pi / 180
    quantity = str(data.get("quantity", "range"))
    if quantity == "max_height":
        value = sp.simplify(v0**2 * sp.sin(angle) ** 2 / (2 * g))
        formula = "H = v₀²sin²θ/(2g)"
    elif quantity == "time_of_flight":
        value = sp.simplify(2 * v0 * sp.sin(angle) / g)
        formula = "T = 2v₀sinθ/g"
    else:
        value = sp.simplify(v0**2 * sp.sin(2 * angle) / g)
        formula = "R = v₀²sin(2θ)/g"
    return make_result("physics.projectile", fmt(value), [f"{formula} = {fmt(value)}"])


# ---------------------------------------------------------------------------
# Tin học lớp 12
# ---------------------------------------------------------------------------

DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"


def to_base(number: int, base: int) -> str:
    if base < 2 or base > len(DIGITS):
        raise ValueError("Cơ số phải nằm trong khoảng 2 đến 36.")
    if number == 0:
        return "0"
    negative = number < 0
    number = abs(number)
    result = ""
    while number:
        result = DIGITS[number % base] + result
        number //= base
    return ("-" if negative else "") + result


def base_convert(data: dict[str, Any]) -> dict[str, Any]:
    value_text = str(data["value"]).strip()
    from_base, to_base_value = int(data.get("from_base", 10)), int(data.get("to_base", 2))
    try:
        number = int(value_text, from_base) if from_base != 10 else int(value_text)
    except ValueError as exc:
        raise ValueError(f"Không đọc được số {value_text} ở cơ số {from_base}.") from exc
    answer = to_base(number, to_base_value)
    steps = [f"{value_text} (cơ {from_base}) = {number} (cơ 10)", f"= {answer} (cơ {to_base_value})"]
    return make_result("cs.base_convert", answer, steps, engine="python")


def boolean_count(data: dict[str, Any]) -> dict[str, Any]:
    expression = str(data["expression"])
    variables = [str(v) for v in (data.get("variables") or [])]
    if not variables:
        variables = sorted(set(re.findall(r"\b[A-Za-z]\w*\b", expression)) - {"and", "or", "not", "True", "False"})
    if not variables or len(variables) > 8:
        raise ValueError("Cần từ 1 đến 8 biến logic.")
    table: list[str] = []
    true_count = 0
    for combo in itertools.product([False, True], repeat=len(variables)):
        scope = dict(zip(variables, combo))
        result = bool(eval_expression(expression, scope))
        true_count += int(result)
        table.append(f"{''.join('1' if v else '0' for v in combo)} → {int(result)}")
    answer = str(true_count)
    steps = [f"Bảng chân giá trị có 2^{len(variables)} = {2 ** len(variables)} dòng"] + table[:16]
    return make_result("cs.boolean_count", answer, steps, engine="python")


def python_trace(data: dict[str, Any]) -> dict[str, Any]:
    code = str(data["code"])
    run = run_python(code)
    answer = run["output"][-1] if run["output"] else ""
    steps = run["steps"][:20] or ["Chương trình không thay đổi biến nào."]
    if run["output"]:
        steps.append("Kết quả in ra: " + " | ".join(run["output"]))
    return make_result("cs.python_trace", answer, steps, engine="python")


def _read_array(raw: Any) -> list[float | int]:
    try:
        value = ast.literal_eval(str(raw))
    except (ValueError, SyntaxError) as exc:
        raise ValueError("Dãy không hợp lệ, ví dụ [1, 3, 5].") from exc
    if not isinstance(value, (list, tuple)) or not all(isinstance(x, (int, float)) for x in value):
        raise ValueError("Dãy phải là danh sách các số.")
    return list(value)


def binary_search(data: dict[str, Any]) -> dict[str, Any]:
    array = _read_array(data["array"])
    target = float(as_number(data["target"]))
    if list(array) != sorted(array):
        raise ValueError("Tìm kiếm nhị phân yêu cầu dãy đã sắp xếp.")
    left, right, comparisons, steps = 0, len(array) - 1, 0, []
    found_index = None
    while left <= right:
        mid = (left + right) // 2
        comparisons += 1
        value = float(array[mid])
        steps.append(f"Lần {comparisons}: giữa = {mid}, a[{mid}] = {fmt(value)}, so với {fmt(target)}")
        if abs(value - target) < EPS:
            found_index = mid
            break
        if value < target:
            left = mid + 1
        else:
            right = mid - 1
    quantity = str(data.get("quantity", "comparisons"))
    if quantity == "index":
        answer = str(found_index if found_index is not None else -1)
    else:
        answer = str(comparisons)
    return make_result("cs.binary_search", answer, steps, engine="python")


def bubble_sort(data: dict[str, Any]) -> dict[str, Any]:
    array = _read_array(data["array"])
    values = list(array)
    swaps, comparisons = 0, 0
    for i in range(len(values)):
        for j in range(len(values) - 1 - i):
            comparisons += 1
            if values[j] > values[j + 1]:
                values[j], values[j + 1] = values[j + 1], values[j]
                swaps += 1
    quantity = str(data.get("quantity", "swaps"))
    answer = str(swaps if quantity == "swaps" else comparisons)
    steps = [f"Dãy ban đầu: {array}", f"Số lần đổi chỗ = số nghịch thế = {swaps}", f"Dãy sau sắp xếp: {values}"]
    return make_result("cs.bubble_sort", answer, steps, engine="python")


def fibonacci_calls(data: dict[str, Any]) -> dict[str, Any]:
    n = int(as_number(data["n"]))
    base = int(data.get("base", 1))
    if n < 0 or n > 30:
        raise ValueError("n phải nằm trong khoảng 0 đến 30.")
    if n <= 1:
        calls, value = 1, base
    else:
        prev_calls, curr_calls = 1, 1
        prev_value, curr_value = base, base
        for _ in range(2, n + 1):
            prev_calls, curr_calls = curr_calls, prev_calls + curr_calls + 1
            prev_value, curr_value = curr_value, prev_value + curr_value
        calls, value = curr_calls, curr_value
    steps = [f"F({n}) = {value}", f"T(0)=T(1)=1, T(k)=T(k−1)+T(k−2)+1", f"T({n}) = {calls}"]
    return make_result("cs.fibonacci_calls", str(calls), steps, engine="python")


def solve_system(data: dict[str, Any]) -> dict[str, Any]:
    variables = [sp.Symbol(str(v)) for v in (data.get("variables") or ["x", "y"])]
    equations = [_split_equation(str(item)) for item in data["equations"]]
    system = [sp.Eq(left, right) for left, right in equations]
    solutions = sp.solve(system, variables, dict=True)
    if not solutions:
        answer = "không có nghiệm"
    elif len(solutions) == 1:
        answer = ", ".join(f"{var.name} = {fmt(solutions[0][var])}" for var in variables)
    else:
        answer = "; ".join(
            ", ".join(f"{var.name} = {fmt(solution[var])}" for var in variables)
            for solution in solutions
        )
    return make_result("algebra.solve_system", answer, [f"Hệ gồm {len(system)} phương trình, {len(variables)} ẩn.", f"Nghiệm: {answer}"])


def derivative_at(data: dict[str, Any]) -> dict[str, Any]:
    variable = sp.Symbol(str(data.get("variable", "x")))
    expression = parse_math(str(data["expression"]))
    point = as_number(data["point"])
    derivative = sp.diff(expression, variable)
    value = sp.simplify(derivative.subs(variable, point))
    steps = [f"Đạo hàm: {derivative}", f"Thay {variable.name} = {fmt(point)} → {fmt(value)}"]
    return make_result("calculus.derivative_at", fmt(value), steps)


def geometric_sum(data: dict[str, Any]) -> dict[str, Any]:
    first = as_number(data["a1"])
    ratio = as_number(data["ratio"])
    n = int(as_number(data["n"]))
    if n < 1 or n > 500:
        raise ValueError("n phải nằm trong khoảng 1 đến 500.")
    value = sp.simplify(first * n) if ratio == 1 else sp.simplify(first * (1 - ratio**n) / (1 - ratio))
    formula = "Sₙ = n·a₁" if ratio == 1 else "Sₙ = a₁(1 − qⁿ)/(1 − q)"
    return make_result("sequence.geometric_sum", fmt(value), [f"{formula} = {fmt(value)}"])


def kinematics(data: dict[str, Any]) -> dict[str, Any]:
    u, a, t = as_number(data["u"]), as_number(data["a"]), as_number(data["t"])
    quantity = str(data.get("quantity", "distance"))
    if quantity == "final_velocity":
        value = sp.simplify(u + a * t)
        formula = "v = v₀ + at"
    else:
        value = sp.simplify(u * t + sp.Rational(1, 2) * a * t**2)
        formula = "s = v₀t + ½at²"
    return make_result("physics.kinematics", fmt_decimal(value), [f"{formula} = {fmt_decimal(value)}"])


def collision(data: dict[str, Any]) -> dict[str, Any]:
    m1, v1 = as_number(data["m1"]), as_number(data["v1"])
    m2, v2 = as_number(data["m2"]), as_number(data["v2"])
    value = sp.simplify((m1 * v1 + m2 * v2) / (m1 + m2))
    return make_result(
        "physics.collision", fmt_decimal(value),
        [f"V = (m₁v₁ + m₂v₂)/(m₁+m₂) = {fmt_decimal(value)} m/s"],
    )


def factorial(data: dict[str, Any]) -> dict[str, Any]:
    n = int(as_number(data["n"]))
    if n < 0 or n > 20:
        raise ValueError("n phải nằm trong khoảng 0 đến 20.")
    value = math.factorial(n)
    calls = n + 1
    steps = [f"n! = 1·2·...·{n}", f"n! = {value}", f"Đệ quy naïve gọi hàm {calls} lần"]
    return make_result("cs.factorial", str(value), steps, engine="python")


def palindrome(data: dict[str, Any]) -> dict[str, Any]:
    text = str(data["text"])
    normalized = "".join(ch.lower() for ch in text if ch.isalnum())
    result = normalized == normalized[::-1]
    answer = "True" if result else "False"
    steps = [f"Chuỗi sau khi chuẩn hóa: {normalized}", f"So sánh với chuỗi đảo ngược: {normalized[::-1]}"]
    return make_result("cs.palindrome", answer, steps, engine="python")


def bitwise(data: dict[str, Any]) -> dict[str, Any]:
    left = int(str(data["a"]), 0)
    right = int(str(data["b"]), 0)
    operation = str(data.get("op", "and")).lower()
    operations = {
        "and": left & right, "or": left | right, "xor": left ^ right,
        "lshift": left << right, "rshift": left >> right,
    }
    if operation not in operations:
        raise ValueError("op phải là and, or, xor, lshift hoặc rshift.")
    value = operations[operation]
    answer = str(value)
    steps = [f"a = {left} ({to_base(left, 2)}₂)", f"b = {right} ({to_base(right, 2)}₂)", f"a {operation} b = {answer}"]
    return make_result("cs.bitwise", answer, steps, engine="python")


def html_tag_count(data: dict[str, Any]) -> dict[str, Any]:
    html = str(data["html"])
    tag = str(data["tag"]).strip().lower()
    if not re.fullmatch(r"[a-z][a-z0-9-]*", tag):
        raise ValueError("tag phải là tên thẻ HTML hợp lệ, ví dụ p, div, img.")
    matches = re.findall(rf"<\s*{re.escape(tag)}(?=[\s>/])", html, flags=re.I)
    answer = str(len(matches))
    steps = [
        f"Chỉ đếm thẻ mở <{tag}> (không đếm thẻ đóng </{tag}>).",
        f"Trong đoạn HTML có {answer} thẻ <{tag}>.",
    ]
    return make_result("cs.html_tag_count", answer, steps, engine="python")


def html_attr_count(data: dict[str, Any]) -> dict[str, Any]:
    html = str(data["html"])
    attribute = str(data["attribute"]).strip().lower()
    if not re.fullmatch(r"[a-z_:][-\w:.]*", attribute):
        raise ValueError("attribute phải là tên thuộc tính HTML hợp lệ, ví dụ class, src.")
    tags = re.findall(r"<[A-Za-z][^>]*>", html)
    pattern = rf"\s{re.escape(attribute)}(?:\s*=|\s|/?>)"
    matches = sum(len(re.findall(pattern, tag, flags=re.I)) for tag in tags)
    answer = str(matches)
    steps = [
        f"Xét từng thẻ mở và đếm thuộc tính {attribute}.",
        f"Không đếm {attribute} nếu nó chỉ nằm trong giá trị của thuộc tính khác.",
        f"Tổng số lần xuất hiện: {answer}.",
    ]
    return make_result("cs.html_attr_count", answer, steps, engine="python")


def css_selector_count(data: dict[str, Any]) -> dict[str, Any]:
    css = str(data["css"])
    first_brace = css.find("{")
    if first_brace > 0:
        css = css[css.rfind("\n", 0, first_brace) + 1:]
    selector = str(data["selector"]).strip()
    if not selector:
        raise ValueError("selector không được để trống.")
    rules = re.findall(r"([^{}]+)\{([^{}]*)\}", css)
    matched = [
        item for item, _ in rules
        if any(part.strip() == selector for part in item.split(","))
    ]
    answer = str(len(matched))
    steps = [
        f"Mỗi quy tắc CSS có thể có nhiều bộ chọn cách nhau bằng dấu phẩy.",
        f"Đếm các quy tắc có bộ chọn đúng {selector} (sau khi bỏ khoảng trắng): {answer}.",
    ]
    return make_result("cs.css_selector_count", answer, steps, engine="python")


def css_box_width(data: dict[str, Any]) -> dict[str, Any]:
    width = float(as_number(data["width"]))
    padding_left = float(as_number(data.get("padding_left", "0")))
    padding_right = float(as_number(data.get("padding_right", padding_left)))
    border_left = float(as_number(data.get("border_left", "0")))
    border_right = float(as_number(data.get("border_right", border_left)))
    box_sizing = str(data.get("box_sizing", "content-box")).lower()
    if box_sizing not in {"content-box", "border-box"}:
        raise ValueError("box_sizing phải là content-box hoặc border-box.")
    extras = padding_left + padding_right + border_left + border_right
    total = width if box_sizing == "border-box" else width + extras
    steps = [
        f"box-sizing: {box_sizing}; width khai báo là {fmt_decimal(width)} px.",
        f"padding trái/phải: {fmt_decimal(padding_left)} + {fmt_decimal(padding_right)} px; border trái/phải: {fmt_decimal(border_left)} + {fmt_decimal(border_right)} px.",
        (
            "Với border-box, chiều rộng khai báo đã gồm padding và border."
            if box_sizing == "border-box"
            else f"Với content-box, tổng chiều rộng = {fmt_decimal(width)} + {fmt_decimal(extras)} = {fmt_decimal(total)} px."
        ),
    ]
    return make_result("cs.css_box_width", fmt_decimal(total), steps, engine="python")


SOLVERS = {
    "algebra.solve_system": solve_system,
    "calculus.derivative_at": derivative_at,
    "sequence.geometric_sum": geometric_sum,
    "physics.kinematics": kinematics,
    "physics.collision": collision,
    "cs.factorial": factorial,
    "cs.palindrome": palindrome,
    "cs.bitwise": bitwise,
    "algebra.solve_equation": solve_equation,
    "algebra.solve_inequality": solve_inequality,
    "calculus.extremum": extremum,
    "calculus.definite_integral": definite_integral,
    "calculus.limit": limit_value,
    "probability.binomial": binomial_probability,
    "physics.shm": shm,
    "physics.wave": wave,
    "physics.resistors": resistors,
    "physics.ohm": ohm,
    "physics.half_life": half_life,
    "physics.projectile": projectile,
    "cs.base_convert": base_convert,
    "cs.boolean_count": boolean_count,
    "cs.python_trace": python_trace,
    "cs.binary_search": binary_search,
    "cs.bubble_sort": bubble_sort,
    "cs.fibonacci_calls": fibonacci_calls,
    "cs.html_tag_count": html_tag_count,
    "cs.html_attr_count": html_attr_count,
    "cs.css_selector_count": css_selector_count,
    "cs.css_box_width": css_box_width,
}


def solve(kind: str, data: dict[str, Any]) -> dict[str, Any]:
    handler = SOLVERS.get(kind)
    if not handler:
        raise ValueError(f"Dạng bài chưa được hỗ trợ: {kind}. Các dạng: {', '.join(sorted(SOLVERS))}")
    if not isinstance(data, dict):
        raise ValueError("Trường data phải là đối tượng JSON.")
    return handler(data)
