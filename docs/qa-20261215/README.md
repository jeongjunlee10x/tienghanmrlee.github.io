# Tiếng Hàn Mr Lee · Kiểm tra ngày 15/12/2026

## Danh sách Sơ cấp 1

Trước khi sửa, 15 bài đều thiếu hình và mỗi nhóm ba bài chỉ chiếm ba trong năm cột.

![Trước khi sửa](before.webp)

Sau khi sửa, 15 bài có hình theo bài. Mỗi nhóm ba bài chiếm trọn hàng trên máy tính. Mốc ôn tập 1–5 nằm ngay dưới nhóm bài. Đề gốc vẫn do giáo viên phát.

![Sau khi sửa](after.webp)

## Phạm vi kiểm tra cục bộ

- Quét 97 HTML, 373 JS, 3.413 tham chiếu. Cả 7 neo động trên trang bài học văn hóa đều tìm thấy khi trình duyệt dựng trang mặc định.
- Đo 96 trang trong Chromium với hai thiết lập Fresh và Future, mỗi trang 10 kích thước từ 360 đến 2.256 px. Không phát hiện trang cuộn ngang quá 3 px. Đây là phép đo bố cục, chưa đánh giá thủ công từng trạng thái. Trang cần đăng nhập dùng phiên mô phỏng.
- Thử bài 1 trên khung 390 × 844. Lật qua lại, kiểm tra khóa chủ đề tiếp theo, học sang từ tiếp, mở mẫu ngữ pháp thứ ba có 5 ví dụ, 10 mục nghe nói, 15 bộ Workbook và quay lại đúng từ.
- Bỏ qua 6 câu của một bộ rồi thử lại. Lượt trống không tính điểm. Kiểm tra cửa sổ quay lại bài và dữ liệu lịch sử giả lập bằng `node tools/check-lesson-continuity.mjs`.
- Kiểm tra cấu trúc 90 bài, 335 mục ngữ pháp, 1.300 cặp ví dụ, 900 liên kết nghe, 9.450 câu hỏi, 22 chủ đề văn hóa và 5 mốc. Ngân hàng Workbook v2 được kiểm tra riêng. Chạy `node tools/check-academic-content.mjs` và `node tools/check-workbook-bank-v2.mjs`.
- Sửa nhóm lỗi từ vựng ở cả thẻ học và dữ liệu bài tập. Ví dụ 복용 전, 규칙적이다 và 배탈이 나다. Thử bộ chấm nội dung với văn bản giả lập để loại câu hỏi đọc lại và chuỗi lặp nguyên cụm.

## Cần kiểm tra tiếp

- Đánh giá thủ công 31 mẫu câu hỏi TOPIK V9 bị lặp, các câu Workbook tương tự, hình trùng và 40 hình dung lượng lớn. Không tự xóa đề, ảnh hay lịch sử học.
- Chưa kiểm thử tài khoản thật, micro, lưu điểm từ đầu đến cuối hoặc xác nhận phát âm. Kiểm tra cấu trúc chưa thay thế việc giáo viên duyệt từng câu và đối chiếu từng trang sách.
