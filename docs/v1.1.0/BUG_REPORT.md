# Lỗi và giới hạn

Đường dẫn cũ topik-audio/1-listening-1.mp3 trả HTML với HTTP 200. Đã thay ánh xạ ở trình phát. Kiểm tra hồi quy bằng tools/check-fast-study.mjs và phát thật trên Chromium cục bộ.

Đã sửa xung đột tốc độ và âm thanh tiếp tục khi chuyển câu. Còn cần xác minh nội dung từng đoạn, các thiết bị thật và số chưa đọc qua hai phiên đăng nhập độc lập.

### Đợt 08 · Ảnh nền Fresh và Future

Trên trang luyện TOPIK, hai biến CSS nền được trình duyệt phân giải theo thư mục của stylesheet. Hai đường dẫn sai bắt đầu bằng /assets/mrlee-dual-ui/assets/. Đã chuyển sang tính URL từ thư mục dự án của script giao diện. Không đổi ảnh gốc.

Đã kiểm tra riêng logic chọn ảnh cho 64 đường dẫn HTML trong Chromium. 62 đường dẫn tạo đủ 124 URL trỏ đến tệp có trong bản dựng. ADMIN và hoc-theo-bai chủ động bỏ qua lớp nền theo mã hiện có. Trên bản dựng TOPIK, Fresh và Future đạt 13 độ rộng mỗi chế độ, hai ảnh trả HTTP 200, không còn 404 trong lượt thử. Đây chưa phải kiểm thử tương tác của toàn bộ 64 trang.

Nền 01a0264. Theo dõi Preview và production trong PR feature/v110-scene-paths.
