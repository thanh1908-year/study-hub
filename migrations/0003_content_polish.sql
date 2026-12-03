-- 0003: Sửa lỗi ký hiệu toán/Lý còn tồn đọng trong nội dung.
-- Chạy sau 0002; các lệnh đều idempotent (replace chỉ đổi khi chuỗi còn tồn tại).

-- 1) KaTeX: "\n" bị hiểu là lệnh \n trong công thức giới hạn dãy số.
UPDATE theories
SET body = replace(body, '\exists N,\n>N', '\exists N,\ n>N')
WHERE slug = 'toan-day-so-gioi-han';

-- 2) Dấu nháy lạc trong ký hiệu khoảng "(-∞; ...)" của bất phương trình.
UPDATE theories
SET body = replace(body, '(-''\infty', '(-\infty')
WHERE slug = 'toan-ham-so-mu-logarit';

-- 3) TOAN-506: U+2032 (prime Unicode) trong công thức vectơ → LaTeX chuẩn.
UPDATE problems
SET choices = replace(choices, '′', char(39)),
    official_answer = replace(official_answer, '′', char(39)),
    solution = replace(solution, '′', char(39))
WHERE id = 'problem-TOAN-506';

-- 4) TOAN-509: bỏ câu dẫn "như bảng biến thiên cho trước" vì đề không kèm bảng.
UPDATE problems
SET statement = replace(statement, ' (như bảng biến thiên cho trước)', '')
WHERE id = 'problem-TOAN-509';
