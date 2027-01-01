# Phép đo đợt 01

Dung lượng chưa nén của trang chủ và dữ liệu trường là 644.674 byte. Chỉ mục thay thế trong lần kiểm tra phiên bản là 6.269 byte, giảm 99,03% cho phần này. Đây là so sánh tệp dựng, chưa tính cache hay mạng.

Trung vị khởi phát 124 câu khoảng 7,9 ms trên Chromium cục bộ. Phải đo riêng khi mạng chậm và trên thiết bị thật.

## Đợt 02 · bộ nhớ đệm giao diện

Chromium cục bộ dùng chính sách cache của bản dựng. Lần đầu mở Fresh tải 6 tệp JS/CSS, logo và ảnh nền. Chuyển sang Future không yêu cầu lại tệp nào trong nhóm 8 tệp trên. Đổi tham số phiên bản tạo đúng 1 yêu cầu mới. Không áp dụng quy tắc này cho HTML, API, dữ liệu tài khoản hoặc ADMIN.

Đã chuyển phép đọc vị trí cuộn ban đầu sang pageshow. Thử trên trang kéo dài tới 3.500 px, nút đổi trạng thái sau khi cuộn 1.500 px và về đầu trang. Đã chạy lại 18 bộ kiểm tra, kiểm tra Pages, cache, 124 MP3, điều hướng 12 trang, chuyển câu và ẩn thanh khi thi. Chưa đo tốc độ trên máy học viên.
