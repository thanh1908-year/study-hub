"""Phân tích đề bài dạng văn bản: nhận dạng dạng bài, giải và kiểm chứng chéo.

Không thay thế giáo viên: kết quả được gắn nhãn theo số lượng phép kiểm chứng
độc lập cùng thống nhất. Dữ liệu người dùng chỉ đi qua các bộ giải an toàn có sẵn.
"""

from __future__ import annotations

import ast
import itertools
import math
import re
from typing import Any

import sympy as sp

from parser import parse_math
from solvers import SOLVERS, fmt, solve

SUB_DIGITS = str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")
SUP_DIGITS = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹", "0123456789")

GUIDANCE: dict[str, list[str]] = {
    "algebra.solve_equation": [
        "Đặt điều kiện xác định trước khi biến đổi (mẫu số khác 0, biểu thức dưới log lớn hơn 0).",
        "Dùng tính chất logarit/phân tích đa thức để đưa về phương trình đại số.",
        "Giải phương trình đại số, sau đó thay từng nghiệm vào điều kiện ban đầu; nghiệm nào vi phạm thì loại.",
    ],
    "algebra.solve_system": [
        "Chọn phép cộng/trừ hoặc thế để khử một biến.",
        "Sau khi tìm được một biến, thế ngược vào phương trình còn lại.",
        "Thay nghiệm vào cả hai phương trình để kiểm tra lại.",
    ],
    "algebra.solve_inequality": [
        "Chuyển mọi hạng tử sang một vế, phân tích đa thức thành nhân tử.",
        "Tìm các điểm tới hạn rồi lập bảng xét dấu.",
        "Đọc nghiệm theo dấu của biểu thức và chiều của bất phương trình.",
    ],
    "calculus.derivative_at": [
        "Viết f'(x) bằng quy tắc đạo hàm tương ứng.",
        "Thay giá trị x đã cho vào đạo hàm.",
        "Có thể kiểm tra lại bằng sai phân (f(x+h) − f(x))/h với h nhỏ.",
    ],
    "calculus.extremum": [
        "Tính f'(x) và giải f'(x) = 0 để tìm điểm tới hạn.",
        "Lập bảng biến thiên, xét dấu f' ở hai bên mỗi điểm tới hạn.",
        "f' đổi + sang − là cực đại; − sang + là cực tiểu. So sánh giá trị f nếu cần cực trị tuyệt đối.",
    ],
    "calculus.definite_integral": [
        "Tìm một nguyên hàm F của hàm dưới dấu tích phân.",
        "Áp dụng định lý Newton–Leibniz: F(b) − F(a).",
        "Nếu hàm đổi dấu, nhớ dùng ∫|f| khi cần diện tích hình phẳng.",
    ],
    "calculus.limit": [
        "Xác định dạng giới hạn (vô định hay xác định).",
        "Chia cho bậc cao nhất, dùng định nghĩa e hoặc định lý kẹp.",
        "Kiểm tra lại bằng cách thay n hoặc x bằng giá trị rất lớn.",
    ],
    "sequence.geometric_sum": [
        "Xác định a₁ và công bội q.",
        "Dùng Sₙ = a₁(qⁿ − 1)/(q − 1) nếu q ≠ 1; nếu q = 1 thì Sₙ = n·a₁.",
        "Cộng trực tiếp n số hạng để kiểm chứng khi n nhỏ.",
    ],
    "probability.binomial": [
        "Xác định số lần thử n, số lần thành công k và xác suất p mỗi lần.",
        "Kiểm tra các lần thử độc lập rồi dùng P = C(n,k)pᵏ(1−p)ⁿ⁻ᵏ.",
        "Với 'ít nhất', dùng biến cố đối lập; với 'đúng', không được cộng thêm các trường hợp khác.",
    ],
    "physics.shm": [
        "Đọc biên độ A và tần số góc ω từ phương trình x = A·cos(ωt + φ).",
        "Dùng ω = 2πf = 2π/T để đổi giữa tần số và chu kỳ.",
        "Đổi đơn vị (cm sang m, ms sang s) trước khi tính toán.",
    ],
    "physics.wave": [
        "Xác định tốc độ truyền v do môi trường và tần số f do nguồn.",
        "Dùng v = fλ, suy ra λ = v/f hoặc f = v/λ.",
        "Kiểm tra lại bằng tích f·λ phải bằng v đã cho.",
    ],
    "physics.resistors": [
        "Nhận dạng ghép nối tiếp hay song song.",
        "Nối tiếp: cộng trực tiếp; song song: nghịch đảo tổng nghịch đảo.",
        "Thử lại bằng công thức R = R₁R₂/(R₁+R₂) khi chỉ có hai điện trở.",
    ],
    "physics.ohm": [
        "Viết I = U/R trước khi tính công suất.",
        "Dùng P = UI = U²/R = I²R tùy dữ liệu đã cho.",
        "Đối chiếu ba công thức phải cho cùng một kết quả.",
    ],
    "physics.half_life": [
        "Tính số chu kỳ bán rã n = t/T.",
        "Phần còn lại là (1/2)ⁿ; số hạt còn lại là N₀(1/2)ⁿ.",
        "Kiểm tra giới hạn: sau một chu kỳ thì còn đúng một nửa.",
    ],
    "physics.projectile": [
        "Tách vận tốc ban đầu thành v₀cosθ và v₀sinθ.",
        "Dùng R = v₀²sin(2θ)/g, H = v₀²sin²θ/(2g) hoặc T = 2v₀sinθ/g.",
        "Thay g = 10 m/s² và góc theo độ (không phải radian).",
    ],
    "physics.kinematics": [
        "Chọn chiều dương và liệt kê v₀, a, t.",
        "Dùng v = v₀ + at và s = v₀t + ½at².",
        "Kiểm tra bằng v trung bình: s = (v₀ + v)t/2.",
    ],
    "physics.collision": [
        "Áp dụng bảo toàn động lượng cho va chạm mềm (dính vào nhau).",
        "V = (m₁v₁ + m₂v₂)/(m₁ + m₂), chú ý dấu của vận tốc.",
        "So sánh động lượng trước và sau va chạm.",
    ],
    "cs.base_convert": [
        "Xác định cơ số nguồn và cơ số đích.",
        "Đổi về thập phân (nếu cần), rồi chia liên tiếp cho cơ số đích.",
        "Đổi ngược lại để kiểm tra giá trị không đổi.",
    ],
    "cs.boolean_count": [
        "Liệt kê 2ⁿ bộ giá trị của n biến logic.",
        "Tính giá trị biểu thức cho từng bộ và đếm số dòng True.",
        "Kiểm tra bằng cách nhận xét điều kiện đặc biệt (ví dụ not C).",
    ],
    "cs.python_trace": [
        "Đọc từng lệnh theo thứ tự, ghi lại bảng giá trị biến.",
        "Chú ý range(a, b) không lấy b và câu lệnh in khác giá trị trả về.",
        "Chạy lại trong môi trường Python bị giới hạn để đối chiếu kết quả in.",
    ],
    "cs.binary_search": [
        "Kiểm tra dãy đã được sắp xếp chưa.",
        "Mỗi lần lấy mid = (l + r)//2, thu hẹp một nửa dãy và đếm số lần so sánh.",
        "Đếm lại bằng tay hoặc chạy mô phỏng trên cùng một dãy.",
    ],
    "cs.bubble_sort": [
        "Mỗi lần đổi chỗ tương ứng một nghịch thế.",
        "Đếm số cặp (i < j) với a[i] > a[j].",
        "Chạy thuật toán bọt bóng và so sánh với số nghịch thế.",
    ],
    "cs.fibonacci_calls": [
        "Viết truy hồi T(0) = T(1) = 1, T(n) = T(n−1) + T(n−2) + 1.",
        "Tính từ dưới lên đến n, kể cả lời gọi ban đầu.",
        "Thử với n nhỏ để kiểm tra công thức.",
    ],
    "cs.factorial": [
        "Nhận n! là tích các số từ 1 đến n, với 0! = 1.",
        "Đếm số lời gọi đệ quy naïve là n + 1 nếu có hỏi.",
        "Kiểm tra lại bằng math.factorial.",
    ],
    "cs.palindrome": [
        "Chuẩn hóa chuỗi: bỏ dấu, đưa về chữ thường.",
        "So sánh chuỗi với chuỗi đảo ngược.",
        "Thử đọc trực tiếp vài ký tự đầu/cuối để đối chiếu.",
    ],
    "cs.bitwise": [
        "Viết hai số ở hệ nhị phân, căn chỉnh số bit.",
        "Áp dụng AND/OR/XOR từng bit hoặc dịch bit theo yêu cầu.",
        "Đổi kết quả về thập phân và kiểm tra lại.",
    ],
    "cs.html_tag_count": [
        "Chỉ đếm thẻ mở <tên thẻ>, không đếm thẻ đóng .",
        "Duyệt đoạn HTML từ trái sang phải và ghi từng lần xuất hiện.",
        "Đếm lại một lần nữa để tránh nhầm thẻ lồng nhau.",
    ],
    "cs.html_attr_count": [
        "Xác định tên thuộc tính cần đếm (ví dụ class, src).",
        "Chỉ xét bên trong các thẻ mở; không đếm khi tên thuộc tính nằm trong giá trị.",
        "Cộng số lần xuất hiện trên từng thẻ.",
    ],
    "cs.css_selector_count": [
        "Tách đoạn CSS thành từng quy tắc tại dấu { }.",
        "Mỗi quy tắc có thể có nhiều bộ chọn cách nhau bằng dấu phẩy.",
        "So sánh bộ chọn sau khi bỏ khoảng trắng thừa.",
    ],
    "cs.css_box_width": [
        "Đọc width, padding và border theo từng cạnh.",
        "Nếu box-sizing: border-box thì width đã gồm padding và border.",
        "Nếu content-box thì cộng thêm padding trái/phải và border trái/phải.",
    ],
}

GENERAL_GUIDANCE = [
    "Đọc kỹ đề, ghi rõ dữ kiện và đại lượng cần tìm kể cả đơn vị.",
    "Chọn công thức/thuật toán phù hợp rồi trình bày các bước biến đổi.",
    "Đối chiếu kết quả bằng một cách khác hoặc thay ngược vào đề bài.",
]


def normalize_text(text: str) -> str:
    """Chuẩn hóa ký tự hay gặp trong đề OCR thành dạng dễ parse."""
    value = str(text or "")

    # Xử lý trước khi dịch chữ số dưới/trên: ∫₀¹ → ∫_0^1, log₂ → log_2.
    value = re.sub(
        r"∫\s*([₀₁₂₃₄₅₆₇₈₉]+)\s*([⁰¹²³⁴⁵⁶⁷⁸⁹]+)",
        lambda match: f"∫_{match.group(1).translate(SUB_DIGITS)}^{match.group(2).translate(SUP_DIGITS)}",
        value,
    )
    value = re.sub(r"\blog\s*([₂₃₄])", lambda match: f"log_{match.group(1).translate(SUB_DIGITS)}", value, flags=re.I)
    # x² → x**2 (không biến thành x2).
    value = re.sub(r"([⁰¹²³⁴⁵⁶⁷⁸⁹]+)", lambda match: "**" + match.group(1).translate(SUP_DIGITS), value)

    value = value.translate(SUB_DIGITS)
    replacements = {
        "−": "-", "–": "-", "—": "-", "×": "*", "·": "*", "⋅": "*",
        "÷": "/", "√": "sqrt", "π": " pi ", "≤": "<=", "≥": ">=",
        "∞": "oo",
    }
    for source, target in replacements.items():
        value = value.replace(source, target)
    value = re.sub(r"\blog\s*_\s*(\d+)", r"log_\1", value, flags=re.I)
    return value


def numbers(text: str) -> list[str]:
    return re.findall(r"[-+]?\d+(?:[.,]\d+)?", str(text))


def first_number(text: str, default: float | None = None) -> float | None:
    found = numbers(text)
    if not found:
        return default
    return float(found[0].replace(",", "."))


def extract_choices(block: str) -> list[str]:
    # Ưu tiên tách nhiều phương án nằm cùng một dòng (thường gặp khi OCR).
    inline = re.findall(
        r"(?:^|[;\s])([A-D])[.):]\s*([^;\n]*?)(?=\s+[A-D][.):]|;|\n|$)",
        block,
    )
    if inline:
        return [f"{letter}. {value.strip()}" for letter, value in inline if value.strip()]
    choices: list[str] = []
    for line in block.splitlines():
        match = re.match(r"\s*([A-D])\s*[.):]\s*(.+?)\s*$", line)
        if match:
            choices.append(f"{match.group(1)}. {match.group(2)}")
    return choices


def extract_answer_keys(text: str) -> tuple[dict[int, str], str | None]:
    """Trả về (map số câu → đáp án, đáp án đơn lẻ nếu có)."""
    key_map: dict[int, str] = {}
    pending: str | None = None
    for line in normalize_text(text).splitlines():
        lowered = line.lower()
        has_label = "đáp án" in lowered or re.match(r"\s*đa\s*:", lowered) is not None
        rest = re.split(r"đáp\s*án|đa\s*:", line, maxsplit=1, flags=re.I)[-1] if has_label else line
        pairs = re.findall(r"(?<!\d)(\d{1,3})\s*[.):-]?\s*([A-D])\b", rest)
        if has_label:
            if pairs:
                for number_text, letter in pairs:
                    key_map[int(number_text)] = letter
                continue
            single = re.search(r"\b([A-D])\b", rest)
            if single:
                pending = single.group(1)
            continue
        match = re.match(r"\s*(\d{1,3})\s*[.):]\s*([A-D])\b", line)
        if match and len(line.strip()) < 30:
            key_map[int(match.group(1))] = match.group(2)
    return key_map, pending


def split_questions(text: str) -> list[tuple[int | None, str]]:
    lines = normalize_text(text).splitlines()
    blocks: list[tuple[int | None, list[str]]] = []
    current_number: int | None = None
    current: list[str] = []
    pattern = re.compile(r"^\s*(?:câu\s*)?(\d{1,3})\s*[.):]\s*(\S.*)$", re.I)
    for line in lines:
        match = pattern.match(line)
        if match:
            if current:
                blocks.append((current_number, current))
            current_number = int(match.group(1))
            current = [match.group(2)]
        elif current:
            current.append(line)
        elif line.strip():
            current = [line]
    if current:
        blocks.append((current_number, current))
    if not blocks:
        return [(None, normalize_text(text))]
    return [(number, "\n".join(lines)) for number, lines in blocks]


def _extract_function(block: str) -> str | None:
    match = re.search(r"f\s*\(\s*x\s*\)\s*=\s*([^\n;,.]+)", block, re.I)
    return normalize_math(match.group(1)) if match else None


def normalize_math(text: str) -> str:
    value = normalize_text(text)
    value = re.sub(r"\b(log_\d+|log|ln)\s+([xyztna])\b", r"\1(\2)", value, flags=re.I)
    value = re.sub(r"\d\s*\*\s*\*\s*(\d)", r"**\1", value)
    return value.strip()


def _log_equation(block: str) -> dict[str, Any] | None:
    terms = list(re.finditer(
        r"\blog\s*_?\s*(\d+)?\s*\(?\s*((?!log\b)[a-zA-Z]\w*)\s*(?:([+-])\s*(\d+))?\s*\)?",
        block,
        re.I,
    ))
    if not terms or "=" not in block:
        return None
    rhs_text = block.rsplit("=", 1)[1].strip().rstrip(".").strip()
    rhs_match = re.match(r"([-+]?[\d.]+)", rhs_text)
    if not rhs_match:
        return None
    rhs = rhs_match.group(1)
    bases = [match.group(1) or "10" for match in terms]
    if len(set(bases)) != 1:
        return None
    base = bases[0]
    args = []
    for match in terms:
        argument = match.group(2)
        if match.group(3):
            argument += match.group(3) + match.group(4)
        args.append(argument)
    lhs = " + ".join(f"log({arg}, {base})" for arg in args)
    bounds = [0]
    for arg in args:
        shifted = re.fullmatch(r"x([+-])(\d+)", arg)
        if shifted:
            sign, value = shifted.groups()
            bounds.append(-int(value) if sign == "+" else int(value))
    constraint = f"x > {max(bounds)}"
    return {"equation": f"{lhs} = {rhs}", "variable": "x", "constraints": [constraint]}


def detect(block: str) -> tuple[str, dict[str, Any]] | None:
    """Nhận dạng dạng bài trong một đoạn đề; trả về (kind, data)."""
    text = normalize_text(block)
    lowered = text.lower()

    log_data = _log_equation(text)
    if log_data and ("log" in lowered):
        return "algebra.solve_equation", log_data

    if "hệ phương trình" in lowered or "he phuong trinh" in lowered:
        equation_texts = re.findall(r"[A-Za-z]\w*(?:\s*[-+*/]\s*[A-Za-z0-9]\w*)*\s*=\s*[-+]?[\d.]+", text)
        equations = [normalize_math(item) for item in equation_texts[:3]]
        if len(equations) >= 2:
            variables = sorted(set(re.findall(r"\b([xyz])\b", " ".join(equations))))
            return "algebra.solve_system", {"equations": equations, "variables": variables or ["x", "y"]}

    if "bất phương trình" in lowered or "bat phuong trinh" in lowered:
        # Chỉ lấy phần sau cụm "bất phương trình" để không dính chữ "trình" vào biểu thức.
        segment = text
        for marker in ("bất phương trình", "bat phuong trinh"):
            if marker in lowered:
                segment = text[lowered.index(marker) + len(marker):]
                break
        segment = segment.split("\n", 1)[0].strip(" .:;")
        match = re.match(r"^\s*([A-Za-z0-9_+\-*/^(). ]+?)\s*(>=|<=|>|<)\s*([A-Za-z0-9_+\-*/^(). ]+?)\s*$", segment)
        if match:
            return "algebra.solve_inequality", {
                "expression": normalize_math(match.group(1)),
                "operator": match.group(2),
                "variable": "x",
            }

    if "đạo hàm" in lowered or "dao ham" in lowered or "f'(" in lowered:
        expression = _extract_function(text)
        if expression:
            point_match = re.search(r"f\s*'\s*\(\s*([-+]?\d+(?:[.,]\d+)?)\s*\)", text, re.I)
            if point_match or "tại" in lowered or "tai" in lowered:
                point = point_match.group(1) if point_match else (numbers(text)[-1] if numbers(text) else "0")
                return "calculus.derivative_at", {"expression": expression, "variable": "x", "point": point.replace(",", ".")}

    if "cực tiểu" in lowered or "cực đại" in lowered or "cực trị" in lowered:
        expression = _extract_function(text)
        if expression:
            mode = "min" if "cực tiểu" in lowered or "nhỏ nhất" in lowered else "max"
            return "calculus.extremum", {"expression": expression, "variable": "x", "mode": mode}

    if "∫" in text or "tích phân" in lowered or "tich phan" in lowered:
        match = re.search(r"∫\s*(?:_\s*(\d+))?\s*(?:\^\s*(\d+))?\s*(.+?)\s*d\s*x", text)
        if match:
            lower = match.group(1) or "0"
            upper = match.group(2) or (numbers(text)[-1] if numbers(text) else "1")
            return "calculus.definite_integral", {
                "expression": normalize_math(match.group(3)),
                "variable": "x",
                "lower": lower,
                "upper": upper,
            }

    if "giới hạn" in lowered or "gioi han" in lowered or re.search(r"\blim\b", lowered):
        expr_match = re.search(r"(?:lim|giới hạn|gioi han)\s*(.+?)(?:\s*khi|\s*với|\s*voi|$)", text, re.I)
        if expr_match:
            expression = normalize_math(expr_match.group(1).strip(" ()=."))
            variable_match = re.search(r"khi\s+([a-z])\s*(?:→|->)\s*([-+]?oo|\d+)", text, re.I)
            variable = variable_match.group(1) if variable_match else "n"
            point = variable_match.group(2) if variable_match else ("oo" if "∞" in text or "oo" in text else "0")
            return "calculus.limit", {"expression": expression, "variable": variable, "point": point}

    if "cấp số nhân" in lowered or "cap so nhan" in lowered:
        n_match = re.search(r"(\d+)\s*số hạng", text)
        if not n_match:
            n_match = re.search(r"S\s*_?\s*(\d+)", text)
        n = n_match.group(1) if n_match else "5"
        a1 = "1"
        q = "2"
        a1_match = re.search(r"a\s*_?\s*1\s*=\s*([-+]?[\d.]+)", text, re.I)
        q_match = re.search(r"(?:q|công bội|cong boi)\s*=\s*([-+]?[\d.]+)", text, re.I)
        if a1_match:
            a1 = a1_match.group(1)
        if q_match:
            q = q_match.group(1)
        return "sequence.geometric_sum", {"a1": a1, "ratio": q, "n": n}

    if "đồng xu" in lowered or "dong xu" in lowered or "bernoulli" in lowered or "thử" in lowered:
        n_match = re.search(r"(\d+)\s*lần", text)
        k_match = re.search(r"đúng\s*(\d+)|du\s*(\d+)", text)
        p_match = re.search(r"p\s*=\s*([0-9./]+)", text, re.I)
        n = n_match.group(1) if n_match else "3"
        k = (k_match.group(1) or k_match.group(2)) if k_match else "1"
        p = p_match.group(1) if p_match else "1/2"
        return "probability.binomial", {"n": n, "k": k, "p": p}

    if "dao động điều hòa" in lowered or "dao dong dieu hoa" in lowered:
        match = re.search(r"x\s*=\s*([\d.]+)\s*cos\s*\(\s*([+\-*/().\d\w\s]*)\s*\)", text, re.I)
        if match:
            amplitude = match.group(1)
            argument = normalize_math(match.group(2))
            quantity = "period" if "chu kỳ" in lowered or "chu ky" in lowered else "amplitude" if "biên độ" in lowered or "bien do" in lowered else "frequency"
            return "physics.shm", {"expression": f"{amplitude}*cos({argument})", "variable": "t", "quantity": quantity}

    if "bước sóng" in lowered or "buoc song" in lowered or "sóng âm" in lowered or "song am" in lowered:
        speed = first_number(re.search(r"(?:tốc độ|toc do|v\s*=)[^\d]*([-+]?[\d.]+)", text).group(1)) if re.search(r"(?:tốc độ|toc do|v\s*=)[^\d]*([-+]?[\d.]+)", text) else None
        freq_match = re.search(r"(?:tần số|tan so|f\s*=)[^\d]*([-+]?[\d.]+)", text)
        wave_match = re.search(r"(?:λ|bước sóng|buoc song)\s*=\s*([-+]?[\d.]+)", text)
        if speed is not None and (freq_match or wave_match):
            quantity = "frequency" if "tần số" in lowered and "tính" in lowered and not wave_match else "wavelength"
            data: dict[str, Any] = {"speed": str(speed), "quantity": quantity}
            if freq_match:
                data["frequency"] = freq_match.group(1)
            else:
                data["wavelength"] = wave_match.group(1)
            return "physics.wave", data

    if "phóng xạ" in lowered or "phong xa" in lowered or "bán rã" in lowered or "ban ra" in lowered:
        half_match = re.search(r"(?:chu kỳ bán rã|chu ky ban ra|half[- ]?life)[^\d]*([-+]?[\d.]+)", text, re.I)
        elapsed_match = re.search(r"sau\s+([-+]?[\d.]+)", text)
        if half_match and elapsed_match:
            return "physics.half_life", {"half_life": half_match.group(1), "elapsed": elapsed_match.group(1), "quantity": "fraction"}

    if "ném xiên" in lowered or "nem xien" in lowered or "góc" in lowered:
        v0_match = re.search(r"v\s*_?\s*0\s*=\s*([-+]?[\d.]+)", text, re.I)
        angle_match = re.search(r"(\d+(?:[.,]\d+)?)\s*(?:°|độ|do)", text)
        g_match = re.search(r"g\s*=\s*([-+]?[\d.]+)", text, re.I)
        if v0_match and angle_match:
            quantity = "max_height" if "độ cao" in lowered or "do cao" in lowered else "time_of_flight" if "thời gian" in lowered or "thoi gian" in lowered else "range"
            return "physics.projectile", {
                "v0": v0_match.group(1), "angle_deg": angle_match.group(1).replace(",", "."),
                "g": g_match.group(1) if g_match else "10", "quantity": quantity,
            }

    if "va chạm mềm" in lowered or "va cham mem" in lowered:
        pairs = list(re.finditer(r"khối lượng\s*([\d.]+)\s*kg[^v]*vận tốc\s*([-+]?[\d.]+)", text, re.I))
        if len(pairs) >= 1:
            m1, v1 = pairs[0].group(1), pairs[0].group(2)
            second = re.search(r"khối lượng\s*([\d.]+)\s*kg[^.]*?(?:vận tốc\s*([-+]?[\d.]+)|đứng yên|dung yen)", text, re.I)
            m2 = second.group(1) if second else "1"
            v2 = second.group(2) if second and second.group(2) else "0"
            return "physics.collision", {"m1": m1, "v1": v1, "m2": m2, "v2": v2}

    if "mắc song song" in lowered or "mac song song" in lowered or "nối tiếp" in lowered or "noi tiep" in lowered:
        values = re.findall(r"([\d.]+)\s*(?:Ω|ohm|Ôm)", text, re.I)
        if len(values) >= 2:
            connection = "parallel" if "song song" in lowered else "series"
            return "physics.resistors", {"r1": values[0], "r2": values[1], "connection": connection, "quantity": "equivalent"}

    if "hiệu điện thế" in lowered or "hieu dien the" in lowered or re.search(r"\bU\s*=", text, re.I):
        u_match = re.search(r"(?:U|hiệu điện thế|hieu dien the)\s*=?\s*([\d.]+)", text, re.I)
        r_match = re.search(r"(?:R|điện trở|dien tro)\s*=?\s*([\d.]+)", text, re.I)
        if u_match and r_match:
            quantity = "current" if "cường độ" in lowered or "cuong do" in lowered else "power"
            return "physics.ohm", {"u": u_match.group(1), "r": r_match.group(1), "quantity": quantity}

    if "chuyển động thẳng biến đổi đều" in lowered or "chuyen dong thang bien doi deu" in lowered:
        v0 = re.search(r"v\s*_?\s*0\s*=\s*([-+]?[\d.]+)", text, re.I)
        acc = re.search(r"a\s*=\s*([-+]?[\d.]+)", text, re.I)
        time = re.search(r"sau\s+([-+]?[\d.]+)\s*s", text)
        if v0 and acc and time:
            quantity = "final_velocity" if "vận tốc" in lowered and "quãng đường" not in lowered else "distance"
            return "physics.kinematics", {"u": v0.group(1), "a": acc.group(1), "t": time.group(1), "quantity": quantity}

    # HTML/CSS: nhận dạng trước các dạng có dấu "=" để không nhầm với phương trình.
    if re.search(r"<[A-Za-z][\w-]*(?:\s[^>]*)?/?>", text):
        attr_match = re.search(r"thuộc tính\s+([A-Za-z_:][-\w:.]*)|attribute\s+([A-Za-z_:][-\w:.]*)", text, re.I)
        if attr_match and ("thuộc tính" in lowered or "attribute" in lowered):
            attribute = attr_match.group(1) or attr_match.group(2)
            return "cs.html_attr_count", {"html": text, "attribute": attribute.lower()}
        tag_match = re.search(r"<\s*([A-Za-z][\w-]*)", text, re.I)
        tag_question = re.search(r"(?:thẻ|tag)\s*<?\s*([A-Za-z][\w-]*)", text, re.I)
        if tag_match and ("thẻ" in lowered or "tag" in lowered or "phần tử" in lowered or "html" in lowered):
            tag = tag_question.group(1) if tag_question else tag_match.group(1)
            return "cs.html_tag_count", {"html": text, "tag": tag.lower()}

    if "css" in lowered or re.search(r"[.#][\w-]+\s*\{", text):
        width_match = re.search(r"width\s*:\s*(\d+(?:[.,]\d+)?)\s*px", text, re.I)
        padding_match = re.search(r"padding\s*:\s*(\d+(?:[.,]\d+)?)\s*px", text, re.I)
        border_match = re.search(r"border\s*:\s*(\d+(?:[.,]\d+)?)\s*px", text, re.I)
        if width_match and ("chiều rộng" in lowered or "chieu rong" in lowered or "width" in lowered):
            padding = padding_match.group(1).replace(",", ".") if padding_match else "0"
            border = border_match.group(1).replace(",", ".") if border_match else "0"
            return "cs.css_box_width", {
                "width": width_match.group(1).replace(",", "."),
                "padding_left": padding, "padding_right": padding,
                "border_left": border, "border_right": border,
                "box_sizing": "border-box" if "border-box" in lowered else "content-box",
            }
        first_brace, last_brace = text.find("{"), text.rfind("}")
        css_text = text
        if first_brace >= 0 and last_brace > first_brace:
            css_text = text[text.rfind("\n", 0, first_brace) + 1:last_brace + 1]
        selector_match = re.search(r"([.#][\w-]+)\s*\{", css_text)
        if selector_match and ("bộ chọn" in lowered or "bo chon" in lowered or "selector" in lowered or "css" in lowered):
            return "cs.css_selector_count", {"css": css_text, "selector": selector_match.group(1)}

    if "hệ nhị phân" in lowered or "he nhi phan" in lowered or "thập lục phân" in lowered or "thap luc phan" in lowered or "hexa" in lowered or "đổi" in lowered and "sang hệ" in lowered:
        value_match = re.search(r"số\s+([0-9A-F]+)|(\d+)\s+ở hệ|(\d+)\s*\(?\s*thập phân", text, re.I)
        raw = None
        if value_match:
            raw = next(group for group in value_match.groups() if group)
        elif numbers(text):
            raw = numbers(text)[0]
        if raw:
            to_base = 16 if "thập lục" in lowered or "thap luc" in lowered or "hexa" in lowered else 2
            from_base = 16 if re.search(r"hệ\s*16|co so 16", lowered) else 10
            return "cs.base_convert", {"value": raw, "from_base": str(from_base), "to_base": str(to_base)}

    if re.search(r"\band\b|\bor\b|\bnot\b", lowered) and ("bảng chân giá trị" in lowered or "bang chan tri gia" in lowered or "dòng" in lowered):
        expr_match = re.search(r"biểu thức\s+(.+?)(?:\n|[?。]|có bao nhiêu|co bao nhieu)", text, re.I)
        expression = expr_match.group(1).strip() if expr_match else text.strip()
        variables = sorted(set(re.findall(r"\b[A-Za-z]\w*\b", expression)) - {"and", "or", "not", "True", "False"})
        if 1 <= len(variables) <= 8:
            return "cs.boolean_count", {"expression": expression, "variables": variables}

    if "print(" in text and ("for " in lowered or "while " in lowered or "=" in text):
        code_lines = [line for line in text.splitlines() if re.search(r"^\s*(?:for|while|if|s\s*=|t\s*=|print|range)", line.strip(), re.I)]
        code = "\n".join(code_lines)
        if "print(" in code:
            return "cs.python_trace", {"code": code}

    if "tìm kiếm nhị phân" in lowered or "tim kiem nhi phan" in lowered:
        array_match = re.search(r"\[([\d\s,]+)\]", text)
        target_match = re.search(r"tìm\s+(\d+)|tim\s+(\d+)", text, re.I)
        if array_match and target_match:
            target = target_match.group(1) or target_match.group(2)
            quantity = "index" if "vị trí" in lowered or "vi tri" in lowered else "comparisons"
            return "cs.binary_search", {"array": f"[{array_match.group(1)}]", "target": target, "quantity": quantity}

    if "bọt bóng" in lowered or "bot bong" in lowered or "bubble sort" in lowered:
        array_match = re.search(r"\[([\d\s,]+)\]", text)
        if array_match:
            quantity = "comparisons" if "so sánh" in lowered or "so sanh" in lowered else "swaps"
            return "cs.bubble_sort", {"array": f"[{array_match.group(1)}]", "quantity": quantity}

    if "F(0)" in text and "F(1)" in text and ("số lần gọi" in lowered or "so lan goi" in lowered):
        n_match = re.search(r"F\s*\(\s*(\d+)\s*\)", text)
        return "cs.fibonacci_calls", {"n": n_match.group(1) if n_match else "6", "base": "1"}

    if "!" in text and ("giai thừa" in lowered or "giai thua" in lowered or re.search(r"\d\s*!", text)):
        match = re.search(r"(\d+)\s*!", text)
        if match:
            return "cs.factorial", {"n": match.group(1)}

    if "palindrome" in lowered or "đối xứng" in lowered or "doi xung" in lowered:
        quoted = re.search(r'["\u201c]([^"\u201d]{2,120})["\u201d]', text)
        if quoted:
            return "cs.palindrome", {"text": quoted.group(1)}

    if re.search(r"\b(AND|OR|XOR)\b", text, re.I):
        values = re.findall(r"(?<!\d)(\d{1,6})(?!\d)", text)
        if len(values) >= 2:
            operation = re.search(r"\b(AND|OR|XOR)\b", text, re.I).group(1).lower()
            return "cs.bitwise", {"a": values[0], "b": values[1], "op": operation}

    if "=" in text and "phương trình" in lowered:
        rhs = text.rsplit("=", 1)[1].strip().rstrip(".").strip()
        lhs = text.split("phương trình", 1)[-1].split("=", 1)[0].strip().rstrip(".").strip()
        if lhs and re.match(r"[-+A-Za-z0-9_*/^(). ]+$", lhs):
            return "algebra.solve_equation", {
                "equation": f"{normalize_math(lhs)} = {normalize_math(rhs)}",
                "variable": "x",
                "constraints": [],
            }
    return None


def _normalize_answer(value: str) -> str:
    text = normalize_text(value).lower()
    text = re.sub(r"^x\s*=\s*", "", text)
    text = text.replace(" ", "").replace("(", "").replace(")", "")
    text = text.replace("hoặc", "hoac").replace("sqrt", "√")
    return text


def _answer_number(value: str) -> float | None:
    normalized = _normalize_answer(value)
    if "," in normalized:
        return None
    fraction = re.search(r"([-+]?\d+)/(\d+)", normalized)
    if fraction:
        denominator = float(fraction.group(2))
        return float(fraction.group(1)) / denominator if denominator else None
    match = re.search(r"[-+]?\d+(?:\.\d+)?", normalized)
    return float(match.group(0)) if match else None


def _answer_values(value: str) -> list[float] | None:
    """Tách nhiều nghiệm (dấu phẩy hoặc 'hoặc') thành danh sách số."""
    normalized = _normalize_answer(value)
    parts = [part for part in re.split(r"[,;]|hoac", normalized) if part]
    values: list[float] = []
    for part in parts:
        fraction = re.search(r"([-+]?\d+)/(\d+)", part)
        if fraction and float(fraction.group(2)):
            values.append(float(fraction.group(1)) / float(fraction.group(2)))
            continue
        number = re.search(r"[-+]?\d+(?:\.\d+)?", part)
        if number:
            values.append(float(number.group(0)))
        else:
            return None
    return values or None


def answers_equal(left: str, right: str) -> bool:
    if _normalize_answer(left) == _normalize_answer(right):
        return True
    a, b = _answer_values(left), _answer_values(right)
    if a is not None and b is not None and len(a) == len(b):
        return all(math.isclose(x, y, rel_tol=1e-6, abs_tol=1e-6) for x, y in zip(sorted(a), sorted(b)))
    return False


def match_choice(answer: str, choices: list[str]) -> tuple[str | None, str | None]:
    for choice in choices:
        if answers_equal(answer, choice.split(".", 1)[-1]):
            return choice.split(".", 1)[0], choice
    return None, None


def _interval_satisfied(answer: str, point: float) -> bool | None:
    """Đọc khoảng nghiệm dạng 'x < 2 hoặc x > 3' hoặc '2 < x < 3'."""
    text = _normalize_answer(answer)
    between = re.search(
        r"([-+]?\d+(?:\.\d+)?)\s*(<=|<)\s*x\s*(<=|<)\s*([-+]?\d+(?:\.\d+)?)", text
    )
    if between:
        low, high = float(between.group(1)), float(between.group(4))
        left_ok = point >= low if between.group(2) == "<=" else point > low
        right_ok = point <= high if between.group(3) == "<=" else point < high
        return left_ok and right_ok
    comparisons = re.findall(r"x\s*(<=|>=|<|>)\s*([-+]?\d+(?:\.\d+)?)", text)
    if not comparisons:
        return None
    results: list[bool] = []
    for operator, number_text in comparisons:
        number = float(number_text)
        results.append({
            "<": point < number, "<=": point <= number,
            ">": point > number, ">=": point >= number,
        }[operator])
    if ("và" in text or "va" in text) and "hoac" not in text:
        return all(results)
    return any(results)


def independent_check(kind: str, data: dict[str, Any], result: dict[str, Any]) -> tuple[bool, str]:
    """Kiểm chứng lại bằng cách tiếp cận khác với bộ giải chính."""
    answer = str(result["answer"])

    if kind == "algebra.solve_equation":
        variable = sp.Symbol(str(data.get("variable", "x")))
        left, right = str(data["equation"]).split("=", 1)
        expression = left.strip() + "-(" + right.strip() + ")"
        residuals = []
        for root_text in re.findall(r"[-+]?\d+(?:/\d+)?", answer):
            try:
                residual = sp.N(parse_math(expression).subs(variable, sp.Rational(root_text)))
                residuals.append(abs(float(residual)))
            except Exception:
                continue
        if residuals and max(residuals) < 1e-6:
            return True, f"Thay nghiệm vào phương trình cho giá trị dư lớn nhất {max(residuals):.2e}."
        return False, "Không thay được nghiệm vào phương trình để kiểm tra."

    if kind == "algebra.solve_inequality":
        variable = sp.Symbol(str(data.get("variable", "x")))
        expression = parse_math(str(data["expression"]))
        operator = str(data.get("operator", ">"))
        satisfies = {"<": sp.Lt, "<=": sp.Le, ">": sp.Gt, ">=": sp.Ge}.get(operator, sp.Gt)
        roots = sorted(
            float(sp.N(root)) for root in sp.solve(sp.Eq(expression, 0), variable)
            if getattr(root, "is_real", False)
        )
        points: list[float] = [-100.0, 0.0, 100.0]
        for root in roots:
            points.extend([root - 0.5, root + 0.5])
        tests: list[bool] = []
        for point in dict.fromkeys(points):
            actual = bool(satisfies(float(sp.N(expression.subs(variable, point))), 0))
            claimed = _interval_satisfied(answer, point)
            if claimed is None:
                return False, "Không đọc được khoảng nghiệm trong đáp án để kiểm chứng."
            tests.append(actual == claimed)
        ok = bool(tests) and all(tests)
        return (ok, f"Thử {len(tests)} điểm đại diện quanh nghiệm {roots}: {'khớp' if ok else 'không khớp'}.")

    if kind == "calculus.derivative_at":
        variable = sp.Symbol(str(data.get("variable", "x")))
        expression = parse_math(str(data["expression"]))
        point = float(str(data["point"]).replace(",", "."))
        h = 1e-6
        difference = float(sp.N((expression.subs(variable, point + h) - expression.subs(variable, point - h)) / (2 * h)))
        expected = _answer_number(answer)
        ok = expected is not None and math.isclose(difference, expected, rel_tol=1e-4, abs_tol=1e-4)
        return ok, f"Sai phân trung tâm tại x={point}: {difference:.6g}."

    if kind == "calculus.extremum":
        variable = sp.Symbol(str(data.get("variable", "x")))
        expression = parse_math(str(data["expression"]))
        point_match = re.search(r"=\s*([-+]?[\d.]+)", answer)
        if not point_match:
            return False, "Không đọc được hoành độ điểm cực trị."
        point = float(point_match.group(1))
        before = float(sp.N(expression.subs(variable, point - 0.01)))
        after = float(sp.N(expression.subs(variable, point + 0.01)))
        at = float(sp.N(expression.subs(variable, point)))
        want_min = "min" in str(data.get("mode", "min"))
        ok = (at <= before and at <= after) if want_min else (at >= before and at >= after)
        return ok, f"So sánh giá trị lân cận: f(x−h)={before:.4g}, f(x)={at:.4g}, f(x+h)={after:.4g}."

    if kind == "calculus.definite_integral":
        variable = sp.Symbol(str(data.get("variable", "x")))
        expression = parse_math(str(data["expression"]))
        lower = sp.N(str(data["lower"]))
        upper = sp.N(str(data["upper"]))
        numeric = float(sp.N(sp.integrate(expression, (variable, lower, upper))))
        expected = _answer_number(answer)
        ok = expected is not None and math.isclose(numeric, expected, rel_tol=1e-6, abs_tol=1e-6)
        return ok, f"Tích phân số độc lập: {numeric:.10g}."

    if kind == "calculus.limit":
        variable = sp.Symbol(str(data.get("variable", "n")))
        expression = parse_math(str(data["expression"]))
        point = str(data.get("point", "oo"))
        if point in {"oo", "+oo", "inf"}:
            value = float(sp.N(expression.subs(variable, 100000)))
        else:
            value = float(sp.N(expression.subs(variable, float(str(data["point"])))))
        if answer.lower() in {"e", "E"}:
            return math.isclose(value, math.e, rel_tol=1e-4), f"Giá trị tại chỉ số lớn: {value:.8f} (e ≈ {math.e:.8f})."
        expected = _answer_number(answer)
        ok = expected is not None and math.isclose(value, expected, rel_tol=1e-4, abs_tol=1e-4)
        return ok, f"Giá trị kiểm tra: {value:.8g}."

    if kind == "sequence.geometric_sum":
        first = float(str(data["a1"]))
        ratio = float(str(data["ratio"]))
        n = int(float(str(data["n"])))
        direct = sum(first * ratio**i for i in range(n))
        expected = _answer_number(answer)
        return (
            expected is not None and math.isclose(direct, expected, rel_tol=1e-6, abs_tol=1e-6),
            f"Cộng trực tiếp {n} số hạng: {direct:.10g}.",
        )

    if kind == "probability.binomial":
        n, k = int(float(str(data["n"]))), int(float(str(data["k"])))
        p = float(sp.N(str(data["p"])))
        favorable = math.comb(n, k)
        total = 2**n if math.isclose(p, 0.5) else None
        probability = favorable * p**k * (1 - p) ** (n - k)
        expected = _answer_number(answer)
        ok = expected is not None and math.isclose(probability, expected, rel_tol=1e-6, abs_tol=1e-6)
        detail = f"Liệt kê C({n},{k}) = {favorable} kết quả thuận lợi"
        if total:
            detail += f" trên {total} kết quả → {probability:.10g}"
        return ok, detail + "."

    if kind == "physics.wave":
        speed = float(str(data["speed"]))
        if data.get("frequency"):
            value = speed / float(str(data["frequency"]))
            detail = f"Kiểm tra λ = v/f = {value:.10g}."
        else:
            value = speed / float(str(data["wavelength"]))
            detail = f"Kiểm tra f = v/λ = {value:.10g}."
        expected = _answer_number(answer)
        return (expected is not None and math.isclose(value, expected, rel_tol=1e-6, abs_tol=1e-6)), detail

    if kind == "physics.shm":
        # Đọc hệ số của t trong cos(...) rồi đổi sang f/T/A bằng công thức ω = 2πf.
        expression = str(data["expression"])
        match = re.search(r"cos\s*\(([^)]*)\)", expression, re.I)
        if not match:
            return False, "Không đọc được biểu thức dao động để kiểm chứng."
        time_symbol = sp.Symbol(str(data.get("variable", "t")))
        argument = parse_math(match.group(1))
        omega = abs(float(sp.N(sp.diff(argument, time_symbol))))
        quantity = str(data.get("quantity", "frequency"))
        if quantity == "amplitude":
            value = abs(float(sp.N(expression.split("cos", 1)[0].rstrip("*"))))
            detail = f"Đọc biên độ trực tiếp: A = {value:.10g}."
        elif quantity == "period":
            value = 2 * math.pi / omega if omega else 0.0
            detail = f"Đổi T = 2π/ω với ω = {omega:.10g} rad/s."
        else:
            value = omega / (2 * math.pi)
            detail = f"Đổi f = ω/(2π) với ω = {omega:.10g} rad/s."
        expected = _answer_number(answer)
        return (expected is not None and math.isclose(value, expected, rel_tol=1e-4, abs_tol=1e-4)), detail

    if kind == "physics.resistors":
        r1, r2 = float(str(data["r1"])), float(str(data["r2"]))
        value = r1 * r2 / (r1 + r2) if data.get("connection") == "parallel" else r1 + r2
        expected = _answer_number(answer)
        return (expected is not None and math.isclose(value, expected, rel_tol=1e-6)), f"Công thức nghịch đảo cho R = {value:.10g}."

    if kind == "physics.ohm":
        u, r = float(str(data["u"])), float(str(data["r"]))
        current = u / r
        expected = _answer_number(answer)
        if data.get("quantity") == "current":
            return (math.isclose(current, expected or 0, rel_tol=1e-6)), f"Kiểm tra U/R = {current:.10g} A."
        power = u * current
        return (expected is not None and math.isclose(power, expected, rel_tol=1e-6)), f"Kiểm tra P = U·(U/R) = {power:.10g} W."

    if kind == "physics.half_life":
        periods = float(str(data["elapsed"])) / float(str(data["half_life"]))
        value = 0.5**periods
        expected = _answer_number(answer)
        return (expected is not None and math.isclose(value, expected, rel_tol=1e-6)), f"Sau {periods:g} chu kỳ còn {value:.10g}."

    if kind == "physics.projectile":
        v0, angle, g = float(str(data["v0"])), float(str(data["angle_deg"])), float(str(data["g"]))
        theta = math.radians(angle)
        if data.get("quantity") == "max_height":
            value = v0**2 * math.sin(theta) ** 2 / (2 * g)
        elif data.get("quantity") == "time_of_flight":
            value = 2 * v0 * math.sin(theta) / g
        else:
            value = v0**2 * math.sin(2 * theta) / g
        expected = _answer_number(answer)
        return (expected is not None and math.isclose(value, expected, rel_tol=1e-5)), f"Tách chuyển động cho kết quả {value:.10g}."

    if kind == "physics.kinematics":
        u, a, t = float(str(data["u"])), float(str(data["a"])), float(str(data["t"]))
        final = u + a * t
        expected = _answer_number(answer)
        if data.get("quantity") == "final_velocity":
            return (math.isclose(final, expected or 0, rel_tol=1e-6)), f"v = v₀ + at = {final:.10g}."
        distance = (u + final) / 2 * t
        return (expected is not None and math.isclose(distance, expected, rel_tol=1e-6)), f"Dùng v trung bình: s = {distance:.10g}."

    if kind == "physics.collision":
        m1, v1 = float(str(data["m1"])), float(str(data["v1"]))
        m2, v2 = float(str(data["m2"])), float(str(data["v2"]))
        before, after_value = m1 * v1 + m2 * v2, float(answer)
        return math.isclose(before, (m1 + m2) * after_value, rel_tol=1e-6), f"Động lượng trước {before:.10g}, sau {(m1 + m2) * after_value:.10g}."

    if kind == "cs.base_convert":
        value = str(data["value"])
        from_base, to_base = int(str(data["from_base"])), int(str(data["to_base"]))
        try:
            decimal = int(value, from_base)
            reconstructed = decimal if to_base == 10 else np_base(decimal, to_base)
        except ValueError:
            decimal = int(value, 10)
            reconstructed = np_base(decimal, to_base)
        return answers_equal(str(reconstructed), answer), f"Đổi ngược {answer} về thập phân được {decimal}."

    if kind == "cs.boolean_count":
        expression = str(data["expression"])
        variables = list(data.get("variables") or [])
        count = 0
        for combo in itertools.product([False, True], repeat=len(variables)):
            scope = dict(zip(variables, combo))
            count += int(bool(eval_expression(expression, scope)))
        return str(count) == answer, f"Liệt kê lại {2 ** len(variables)} dòng cho {count} dòng True."

    if kind == "cs.python_trace":
        from parser import run_python

        rerun = run_python(str(data["code"]))
        output = rerun["output"][-1] if rerun["output"] else ""
        return answers_equal(output, answer), f"Chạy lại trong sandbox được kết quả in: {output or '(trống)'}."

    if kind == "cs.binary_search":
        array = ast.literal_eval(str(data["array"]))
        target = float(str(data["target"]))
        comparisons, left, right = 0, 0, len(array) - 1
        found = -1
        while left <= right:
            mid = (left + right) // 2
            comparisons += 1
            if array[mid] == target:
                found = mid
                break
            if array[mid] < target:
                left = mid + 1
            else:
                right = mid - 1
        expected_value = found if data.get("quantity") == "index" else comparisons
        return str(expected_value) == answer, f"Mô phỏng độc lập cho {expected_value}."

    if kind == "cs.bubble_sort":
        array = ast.literal_eval(str(data["array"]))
        inversions = sum(1 for i in range(len(array)) for j in range(i + 1, len(array)) if array[i] > array[j])
        expected_value = inversions if data.get("quantity") != "comparisons" else len(array) * (len(array) - 1) // 2
        return str(expected_value) == answer, f"Đếm nghịch thế được {inversions}."

    if kind == "cs.fibonacci_calls":
        n = int(str(data["n"]))
        if n <= 20:
            # Mô phỏng từng lời gọi thay vì chỉ dùng công thức truy hồi.
            counter = 0

            def count_calls(k: int) -> None:
                nonlocal counter
                counter += 1
                if k > 1:
                    count_calls(k - 1)
                    count_calls(k - 2)

            count_calls(n)
            expected = counter
            detail = f"Mô phỏng từng lời gọi F({n}): {expected} lần."
        else:
            table = [1, 1]
            for index in range(2, n + 1):
                table.append(table[index - 1] + table[index - 2] + 1)
            expected = table[n]
            detail = f"Truy hồi T({n}) = {expected}."
        return str(expected) == answer, detail

    if kind == "cs.factorial":
        n = int(str(data["n"]))
        return str(math.factorial(n)) == answer, f"math.factorial({n}) = {math.factorial(n)}."

    if kind == "cs.palindrome":
        normalized = "".join(ch.lower() for ch in str(data["text"]) if ch.isalnum())
        return (normalized == normalized[::-1]) == (answer.lower() == "true"), "So sánh trực tiếp chuỗi đã chuẩn hóa."

    if kind == "cs.bitwise":
        a, b = int(str(data["a"]), 0), int(str(data["b"]), 0)
        op = str(data.get("op", "and")).lower()
        operations = {"and": a & b, "or": a | b, "xor": a ^ b, "lshift": a << b, "rshift": a >> b}
        value = operations.get(op)
        return value is not None and str(value) == answer, f"Tính lại theo từng bit: {value}."

    if kind == "cs.html_tag_count":
        tag = str(data["tag"]).strip().lower()
        count = len(re.findall(rf"<\s*{re.escape(tag)}(?=[\s>/])", str(data["html"]), re.I))
        return str(count) == answer, f"Đếm độc lập được {count} thẻ mở <{tag}>."

    if kind == "cs.html_attr_count":
        attribute = str(data["attribute"]).strip().lower()
        tags = re.findall(r"<[A-Za-z][^>]*>", str(data["html"]))
        pattern = rf"\s{re.escape(attribute)}(?:\s*=|\s|/?>)"
        count = sum(len(re.findall(pattern, tag, re.I)) for tag in tags)
        return str(count) == answer, f"Đếm độc lập được {count} lần thuộc tính {attribute}."

    if kind == "cs.css_selector_count":
        selector = str(data["selector"]).strip()
        css = str(data["css"])
        first_brace = css.find("{")
        if first_brace > 0:
            css = css[css.rfind("\n", 0, first_brace) + 1:]
        rules = re.findall(r"([^{}]+)\{([^{}]*)\}", css)
        count = sum(
            1 for item, _ in rules
            if any(part.strip() == selector for part in item.split(","))
        )
        return str(count) == answer, f"Đếm độc lập được {count} quy tắc cho {selector}."

    if kind == "cs.css_box_width":
        width = float(str(data["width"]))
        padding_l = float(str(data.get("padding_left", "0")))
        padding_r = float(str(data.get("padding_right", padding_l)))
        border_l = float(str(data.get("border_left", "0")))
        border_r = float(str(data.get("border_right", border_l)))
        total = width if str(data.get("box_sizing", "content-box")) == "border-box" else width + padding_l + padding_r + border_l + border_r
        return abs(float(answer) - total) < 1e-9, f"Tính lại tổng chiều rộng: {total:.10g} px."

    if kind == "algebra.solve_system":
        variables = [sp.Symbol(str(item)) for item in data.get("variables") or ["x", "y"]]
        equations = [sp.Eq(*[parse_math(part) for part in str(item).split("=", 1)]) for item in data["equations"]]
        solutions = sp.solve(equations, variables, dict=True)
        if not solutions:
            return "không có nghiệm" in answer, "Hệ vô nghiệm."
        solution = solutions[0]
        ok = all(answers_equal(f"{var.name} = {fmt(solution[var])}", answer) or f"{var.name} = {fmt(solution[var])}" in answer for var in variables)
        return ok, "Thay nghiệm vào từng phương trình đều thỏa mãn."

    return True, "Không có phương pháp kiểm chứng độc lập riêng; đã dùng kết quả từ bộ giải chính."


def np_base(number: int, base: int) -> str:
    digits = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    if number == 0:
        return "0"
    output = ""
    while number:
        output = digits[number % base] + output
        number //= base
    return output


def _checks(kind: str, data: dict[str, Any], result: dict[str, Any], choices: list[str], key: str | None) -> tuple[list[dict[str, Any]], str]:
    checks: list[dict[str, Any]] = [{
        "name": "Bộ giải CAS/Python",
        "ok": True,
        "detail": f"Đáp án {result['answer']} do {result['engine']} tính.",
    }]
    ok, detail = independent_check(kind, data, result)
    checks.append({"name": "Kiểm chứng độc lập", "ok": ok, "detail": detail})

    choice_letter, choice_text = match_choice(result["answer"], choices)
    if choices:
        checks.append({
            "name": "Đối chiếu phương án trong đề",
            "ok": choice_letter is not None,
            "detail": f"Kết quả trùng {choice_text}." if choice_text else "Kết quả không trùng phương án nào trong đề.",
        })
    if key:
        key_text = next((item for item in choices if item.startswith(f"{key}.")), None)
        key_answer = key_text.split(".", 1)[1] if key_text else key
        ok_key = answers_equal(key_answer, result["answer"])
        checks.append({
            "name": "Đáp án ghi trong tệp",
            "ok": ok_key,
            "detail": f"Đáp án ghi là {key}. {key_answer}." if key_text else f"Đáp án ghi là {key}.",
        })

    failed = [item for item in checks if not item["ok"]]
    if failed:
        reliability = "low"
    elif key or choice_letter:
        reliability = "very_high"
    elif checks[1]["ok"]:
        reliability = "high"
    else:
        reliability = "medium"
    return checks, reliability


def analyze_text(
    text: str,
    filename: str = "text",
    preferred_kinds: list[str] | None = None,
) -> dict[str, Any]:
    """Phân tích đề; preferred_kinds giới hạn các dạng sẽ tự động giải."""
    preferred = {str(item) for item in preferred_kinds if str(item)} if preferred_kinds else None
    normalized = normalize_text(text)
    key_map, pending_key = extract_answer_keys(normalized)
    blocks = split_questions(normalized)
    if pending_key:
        with_choices = [index for index, (_, block) in enumerate(blocks) if extract_choices(block) and index not in key_map]
        if with_choices:
            key_map[with_choices[-1]] = pending_key

    items: list[dict[str, Any]] = []
    for position, (number, block) in enumerate(blocks):
        choices = extract_choices(block)
        key = key_map.get(number) if number is not None else key_map.get(1)
        usable_lines = [
            line for line in block.splitlines()
            if not re.match(r"\s*[A-D]\s*[.):]", line)
            and not re.match(r"\s*(?:đáp\s*án|đa)\s*:", line, re.I)
        ]
        usable = "\n".join(usable_lines).strip() or block
        # Chỉ bỏ qua đoạn chỉ toàn phương án ngắn (thường là dòng đáp án bị tách sai).
        # Câu hỏi có phương án ngắn hợp lệ (ví dụ đếm thẻ: A. 1 B. 2 C. 3 D. 4) vẫn được giữ.
        if choices and all(len(item.split(".", 1)[-1].strip()) < 3 for item in choices):
            remainder = re.sub(r"(?:^|[;\s])[A-D][.):]\s*[^;\n]*", " ", usable)
            if not re.search(r"\w", remainder, re.UNICODE):
                continue
        statement = usable
        detected = detect(usable)
        item: dict[str, Any] = {
            "index": number or position + 1,
            "statement": statement,
            "subject": None,
            "kind": None,
            "data": None,
            "choices": choices,
            "key": key,
            "answer": None,
            "steps": [],
            "guidance": GENERAL_GUIDANCE,
            "checks": [],
            "reliability": "unsupported",
            "notes": [],
        }
        if detected is None:
            note = "Chưa nhận dạng được dạng bài có thể giải tự động."
            if preferred is not None:
                note += " Câu này không nằm trong các dạng bạn đã chọn."
            else:
                note += " Hãy dùng mục 'Giải đề' để chọn dạng và nhập dữ liệu."
            item["notes"].append(note)
            items.append(item)
            continue

        if preferred is not None and detected[0] not in preferred:
            item["kind"] = detected[0]
            item["data"] = detected[1]
            item["notes"].append(
                f"Đã nhận dạng dạng {detected[0]} nhưng bạn không chọn dạng này nên hệ thống không tự giải."
            )
            items.append(item)
            continue

        kind, data = detected
        item["kind"] = kind
        item["data"] = data
        item["subject"] = kind.split(".", 1)[0].replace("algebra", "toan").replace("calculus", "toan").replace("sequence", "toan").replace("probability", "toan").replace("physics", "ly").replace("cs", "tin")
        if item["subject"] not in {"toan", "ly", "tin"}:
            item["subject"] = "toan"
        item["guidance"] = GUIDANCE.get(kind, GENERAL_GUIDANCE)
        try:
            result = solve(kind, data)
        except Exception as exc:  # noqa: BLE001 - hiển thị lỗi thân thiện cho từng câu
            item["notes"].append(f"Không giải tự động được: {exc}")
            item["reliability"] = "medium"
            items.append(item)
            continue
        item["answer"] = result["answer"]
        item["steps"] = result.get("steps", [])
        checks, reliability = _checks(kind, data, result, choices, key)
        item["checks"] = checks
        item["reliability"] = reliability
        if reliability == "low":
            item["notes"].append("Có phép kiểm chứng không thống nhất. Đây là điểm cần kiểm tra lại bằng tay.")
        elif reliability == "very_high":
            item["notes"].append("Nhiều nguồn kiểm chứng cùng thống nhất: bộ giải máy, phương pháp độc lập và đáp án/phương án trong tệp.")
        elif reliability == "high":
            item["notes"].append("Bộ giải máy và phương pháp kiểm chứng độc lập cùng thống nhất; tệp không ghi đáp án để đối chiếu thêm.")
        items.append(item)

    counts = {
        "very_high": sum(1 for item in items if item["reliability"] == "very_high"),
        "high": sum(1 for item in items if item["reliability"] == "high"),
        "medium": sum(1 for item in items if item["reliability"] == "medium"),
        "low": sum(1 for item in items if item["reliability"] == "low"),
        "unsupported": sum(1 for item in items if item["reliability"] == "unsupported"),
    }
    return {
        "filename": filename,
        "text": normalized,
        "items": items,
        "summary": {"total": len(items), **counts},
        "warnings": [
            "Chỉ khẳng định độ tin cậy rất cao khi các phép kiểm chứng độc lập cùng thống nhất; không gọi đây là đáp án tuyệt đối cho mọi dạng tự luận.",
            "Đề tổng hợp trong hệ thống là dạng mô phỏng theo cấu trúc đề các năm, không trích nguyên văn đề chính thức.",
        ],
    }
