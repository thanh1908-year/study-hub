"""Kiểm tra nhanh các dạng giải: python solver/selftest.py"""

import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from analyzer import analyze_text
from solvers import solve

CASES = [
    ("algebra.solve_equation", {"equation": "log(x, 2) + log(x - 2, 2) = 3", "variable": "x", "constraints": ["x > 2"]}, "x = 4"),
    ("calculus.extremum", {"expression": "x**3 - 3*x**2 + 2", "variable": "x", "mode": "min"}, "x = 2"),
    ("calculus.definite_integral", {"expression": "3*x**2 + 2*x", "variable": "x", "lower": "0", "upper": "1"}, "2"),
    ("calculus.limit", {"expression": "(1 + 1/n)**n", "variable": "n", "point": "oo"}, "E"),
    ("algebra.solve_inequality", {"expression": "x**2 - 5*x + 6", "operator": ">", "variable": "x"}, "x < 2 hoặc x > 3"),
    ("probability.binomial", {"n": "3", "k": "2", "p": "1/2"}, "3/8"),
    ("physics.shm", {"expression": "5*cos(2*pi*t)", "variable": "t", "quantity": "frequency"}, "1"),
    ("physics.wave", {"speed": "340", "frequency": "50", "quantity": "wavelength"}, "6.8"),
    ("physics.resistors", {"r1": "6", "r2": "3", "connection": "parallel", "quantity": "equivalent"}, "2"),
    ("physics.ohm", {"u": "12", "r": "10", "quantity": "power"}, "14.4"),
    ("physics.half_life", {"half_life": "10", "elapsed": "30", "quantity": "fraction"}, "1/8"),
    ("physics.projectile", {"v0": "20", "angle_deg": "45", "g": "10", "quantity": "range"}, "40"),
    ("cs.base_convert", {"value": "25", "from_base": "10", "to_base": "2"}, "11001"),
    ("cs.boolean_count", {"expression": "(A and B) or not C", "variables": ["A", "B", "C"]}, "5"),
    ("cs.python_trace", {"code": "s = 0\nfor i in range(1, 5):\n    s = s + i\nprint(s)"}, "10"),
    ("cs.binary_search", {"array": "[1, 3, 5, 7, 9, 11, 13]", "target": "9", "quantity": "comparisons"}, "3"),
    ("cs.bubble_sort", {"array": "[5, 1, 4, 2, 8]", "quantity": "swaps"}, "4"),
    ("cs.fibonacci_calls", {"n": "6", "base": "1"}, "25"),
    ("algebra.solve_system", {"equations": ["x + y = 3", "x - y = 1"], "variables": ["x", "y"]}, "x = 2, y = 1"),
    ("calculus.derivative_at", {"expression": "x**4 - 3*x**2 + 2*x", "variable": "x", "point": "2"}, "22"),
    ("sequence.geometric_sum", {"a1": "1", "ratio": "2", "n": "6"}, "63"),
    ("physics.kinematics", {"u": "4", "a": "3", "t": "5", "quantity": "distance"}, "57.5"),
    ("physics.collision", {"m1": "2", "v1": "3", "m2": "1", "v2": "0"}, "2"),
    ("cs.factorial", {"n": "5"}, "120"),
    ("cs.palindrome", {"text": "A man, a plan, a canal: Panama"}, "True"),
    ("cs.bitwise", {"a": "12", "b": "10", "op": "and"}, "8"),
    ("cs.html_tag_count", {"html": "<div><p>A</p><p>B</p></div>", "tag": "p"}, "2"),
    ("cs.html_attr_count", {"html": "<div class=\"a\"><p class=\"b\">x</p></div>", "attribute": "class"}, "2"),
    ("cs.css_selector_count", {"css": ".box { color: red; }\n.box { padding: 4px; }", "selector": ".box"}, "2"),
    ("cs.css_box_width", {"width": "180", "padding_left": "10", "padding_right": "10", "border_left": "2", "border_right": "2", "box_sizing": "content-box"}, "204"),
]

ANALYZER_CASES = [
    (
        "Câu 2. Giải phương trình log₂x + log₂(x−2) = 3.\nA. x = 4 B. x = -2 C. x = 2 D. x = 8\nĐáp án: 2A",
        "x = 4",
        "very_high",
    ),
    ("Câu 1. Tính ∫₀¹(3x² + 2x)dx.", "2", "high"),
    (
        "Câu 3. Viết số 25 ở hệ thập phân sang hệ nhị phân.\nA. 10011 B. 11001 C. 10101 D. 11101\nĐáp án: 3B",
        "11001",
        "very_high",
    ),
    ("Câu 1. Tung một đồng xu cân đối 3 lần. Tính xác suất được đúng 2 mặt ngửa.", "3/8", "high"),
    (
        "Câu 1. Giải bất phương trình x² − 5x + 6 > 0.\nA. 2 < x < 3 B. x < 2 hoặc x > 3 C. x > 3 D. x < 2\nĐáp án: 1B",
        "x < 2 hoặc x > 3",
        "very_high",
    ),
    (
        "Câu 1. Trong đoạn HTML sau có bao nhiêu thẻ p?\n<div><p>A</p><p>B</p><p>C</p></div>\nA. 1 B. 2 C. 3 D. 4\nĐáp án: 3C",
        "3",
        "very_high",
    ),
    (
        "Câu 2. Thuộc tính class xuất hiện bao nhiêu lần trong đoạn HTML sau?\n<div class=\"a\"><p class=\"b\">x</p></div>\nA. 1 B. 2 C. 3 D. 4\nĐáp án: 2B",
        "2",
        "very_high",
    ),
    (
        "Câu 3. Tính tổng chiều rộng của phần tử .hop theo CSS sau (đơn vị px).\n.hop { width: 180px; padding: 10px; border: 2px solid; box-sizing: content-box; }\nA. 180 B. 200 C. 204 D. 224\nĐáp án: 3C",
        "204",
        "very_high",
    ),
    (
        "Câu 4. Trong đoạn CSS sau, bộ chọn .box xuất hiện trong bao nhiêu quy tắc?\n.box { color: red; }\n.box { padding: 4px; }\nA. 1 B. 2 C. 3 D. 4\nĐáp án: 2B",
        "2",
        "very_high",
    ),
]


def main() -> int:
    failures = 0
    for kind, data, expected in CASES:
        try:
            result = solve(kind, data)
            actual = result["answer"]
            ok = actual == expected
            print(f"{'OK  ' if ok else 'FAIL'} {kind:32} expected={expected!r} actual={actual!r}")
            if not ok:
                failures += 1
                print("      steps:", result["steps"])
        except Exception as exc:  # noqa: BLE001
            failures += 1
            print(f"FAIL {kind:32} error={exc}")

    for text, expected_answer, expected_reliability in ANALYZER_CASES:
        label = "analyzer." + expected_answer[:18]
        try:
            result = analyze_text(text, "selftest.txt")
            item = result["items"][0]
            ok = item["answer"] == expected_answer and item["reliability"] == expected_reliability
            print(f"{'OK  ' if ok else 'FAIL'} {label:32} answer={item['answer']!r} reliability={item['reliability']}")
            if not ok:
                failures += 1
                print("      checks:", item["checks"])
        except Exception as exc:  # noqa: BLE001
            failures += 1
            print(f"FAIL {label:32} error={exc}")

    total = len(CASES) + len(ANALYZER_CASES)
    print(f"\nTổng: {total} ca, {failures} lỗi.")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
