# Prompt triển khai Tiếng Hàn Mr Lee

Xây lại điều hướng toàn website và ADMIN trên cùng dữ liệu hiện hành. Kiểm kê tuyến trang và quyền trước khi thay đổi. Bảo toàn tài khoản, lịch sử, liên kết cũ, bài nộp, ví vàng và kết quả học tập. Chỉ dùng dữ liệu giả trong kiểm thử.

## Điều hướng bằng chữ

- Trang chủ Fresh và Future cùng dùng các nhóm Học tập, Học nhanh, Tiện ích. Đặt Nhiệm vụ, Tài khoản và đường về trang chủ ở vị trí dễ thấy. Giữ đầy đủ các lối vào trong ảnh tham chiếu. Bảng chữ cái đứng trước Sơ cấp 1.
- Tất cả nút điều hướng trang chủ và trang con chỉ hiện chữ. Bỏ ảnh bìa, hình nền trang trí, biểu tượng và mô tả dài trên nút. Giữ hình cần để làm bài, bản đồ, bài nộp, âm thanh, flashcard hai mặt, chuyển trang 3D, chúc mừng và vòng quay 5 giây.
- Không bắt người học cuộn dọc để tìm chức năng. Tính số nút theo chiều cao khả dụng. Chia nhóm hoặc phân trang Trước/Sau với số trang. Bảo đảm bàn phím, phóng to và màn hình ngang đều đến được nút cuối. Không che nội dung bằng cách cắt phần tràn. Cho bài đọc, đề thi và hồ sơ dài có trang hoặc vùng đọc riêng.
- Kiểm tra 320×568, 360×640, 390×844, 844×390, 768×1024, 1366×768. Bấm thử từng lối vào. Khi thay đổi kích thước, giữ chủ đề, tiến độ và trạng thái đăng nhập.

## ADMIN

Đặt Quản lý học sinh và Bảng xếp hạng tuần liền nhau. Từ cả hai nơi, bấm tên để xem đúng hồ sơ bằng mã học sinh và UID đã xác minh. Không ghép bằng tên hoặc email. Có tìm kiếm, bộ lọc, phân trang và quay lại danh sách cũ.

Hồ sơ gồm thông tin và ghi chú riêng, tiến độ từng giáo trình và bài, lịch sử hoạt động, kiểm tra đầu vào, kết quả thi, TOPIK, phỏng vấn, điểm danh, nhiệm vụ, cộng trừ điểm và Game Zone. Phân biệt mở bài với hoàn thành. Hiện rõ thiếu dữ liệu. Giữ các chức năng sửa, nhập xuất, chấm bài, tư vấn, thông báo, duyệt thưởng, quản lý tài khoản và nhật ký.

Tổng quan hiển thị học sinh, số hoạt động, học sinh vắng từ 3 ngày, cảnh báo, báo cáo 7/30/90 ngày. Nhấn chỉ số để mở danh sách đã lọc. Chỉ báo trực tuyến nếu có tín hiệu hiện diện đáng tin cậy.

## Tự động hóa

Tự động tạo và đồng bộ hồ sơ, ghi tiến độ, điểm danh, nhiệm vụ, điểm tuần, chuỗi ngày, huy hiệu và thông báo. Mỗi bài hợp lệ +1 một lần trong tuần. Giữ chu kỳ 5/5/5/10/5/5/10 và quy tắc trừ, hoàn điểm. Chốt tuần 00:00 thứ Hai giờ Việt Nam. Giữ lịch sử và streak, bắt đầu điểm tuần mới từ 0. Đề xuất xét thưởng khi đạt ít nhất 101 điểm, 30 hoạt động và 5 ngày học hợp lệ, không gian lận. ADMIN phê duyệt. Tách vàng khỏi điểm học tập. Không cho trình duyệt tự chọn thưởng. Tác vụ định kỳ phải chạy khi ADMIN ngoại tuyến, có chống lặp, thử lại và cảnh báo lỗi.

## Bảo vệ dữ liệu

Mặc định từ chối. Khách chỉ xem nội dung công khai. Học sinh chỉ xem hồ sơ riêng. Bảng công khai chỉ hiện hạng, điểm và tên được đồng ý công khai. Kiểm tra danh tính và quyền ở từng API, RPC, tệp và chính sách RLS. Khóa bí mật chỉ ở máy chủ. Không ghi dữ liệu cá nhân vào log công khai hoặc cache chung.

Chỉ ADMIN được quản lý. Yêu cầu xác thực hai lớp với luồng đăng ký và khôi phục an toàn trước khi bắt buộc. Khóa sau 15 phút không hoạt động, xác thực lại thao tác nhạy cảm, hỗ trợ thu hồi phiên và khóa tài khoản. Nhật ký thay đổi phải có thời gian, người thực hiện, đối tượng và lý do. Không xóa lịch sử.

## Nghiệm thu

Sao lưu và lập phương án hoàn tác. Kiểm tra bằng khách, hai tài khoản học viên tách biệt và ADMIN. Kiểm tra cả truy cập sai quyền, phiên hết hạn và trạng thái khi mất kết nối. Chạy kiểm thử GitHub, build Cloudflare, kiểm tra giao diện sau triển khai và báo cáo rõ những phần chưa xác minh. Không dùng lượt quay, sửa điểm hay tạo bài nộp của người thật để thử.
