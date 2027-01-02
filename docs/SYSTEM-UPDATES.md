# Trung tâm cập nhật MR LEE

## Quản trị

Vào /admin → Tổng quan → Cập nhật toàn bộ hệ thống. Đăng nhập bằng ADMIN Supabase của dự án chính. Bản xem trước chỉ kiểm tra. Bảng so sánh bản đã công bố với bản dựng trên Cloudflare. Dấu gạch ngang nghĩa là chưa có mốc. Nhấn nút để kiểm tra SHA-256 của từng tệp trong danh mục rồi công bố những nhóm có thay đổi. Mỗi nhóm có lịch sử riêng. Nếu hai người chạy cùng lúc, chỉ một lần ghi trên cùng mốc được chấp nhận. Khi lỗi mạng, đọc lại lịch sử trước khi chạy lại.

Các trang đang mở có live.js kiểm tra khi trực tuyến và hiển thị thay đổi ở chuông. Lần đầu chỉ ghi nhận mốc. Lưu bài trước khi mở phiên bản mới. Cloudflare phát hành mã từ main độc lập với nhật ký. Nút quản trị không thay đổi Git, cài đặt hệ điều hành hay phát hành lên kho ứng dụng. Bản 1.0.2 vẫn dùng liên kết GitHub Releases trên /tai-ung-dung. Không thay khóa Android. EXE chưa ký. Chưa có bằng chứng cài bản mới trên thiết bị hoặc có gói iOS.

## Triển khai và kiểm tra

1. Áp dụng supabase/migrations/20270102090000_release_log.sql một lần trên dự án có mrlee_admins. Kiểm tra /api/mrlee-releases. Danh sách trống hợp lệ khi chưa công bố. Nhật ký chỉ chứa mã nhóm, mã băm, số phiên bản và thời gian.
2. Chạy node tools/build-cloudflare-pages.mjs rồi node tools/check-system-release.mjs, node tools/check-textbook.mjs, node tools/check-fast-study.mjs và node tools/check-site.mjs. /mr-updates.json liệt kê tệp được kiểm tra. SHA-256 chỉ chứng minh khớp bản dựng. Cần rà nội dung, kiểm tra AI, chữ ký và thiết bị riêng.
3. Thử nghiệm đã thực hiện trong trình duyệt cô lập với dịch vụ giả lập. Kiểm tra 8 nhóm, 196 tệp, sai một tệp, ấn liên tiếp, chạy lại, xem trước, 3 tệp ôn ngoại tuyến, phân tách UID. SQL được thử trong giao dịch hoàn tác. Chưa kiểm tra công bố bằng tài khoản ADMIN thật.
4. Khi có sự cố, chọn bản Pages ổn định trước đó rồi hoàn tác PR trên GitHub. Mốc backup/update-4df163e giữ bản #183. Không xóa lịch sử SQL, các tệp ôn cũ hay tiến độ. Khi dùng phiên bản có bộ cập nhật, chạy lại để công bố mã băm đã khôi phục.

## Phạm vi giáo trình

Mở /giao-trinh, chọn bài → Tải bài ôn ngoại tuyến. Lưu tệp HTML theo bài rồi mở bằng trình duyệt hỗ trợ JavaScript. 30 bài đầu có thêm lựa chọn MP3 MR LEE. Khi cần cập nhật, tải lại riêng bài đó. Kết quả trong tệp tùy thuộc lưu trữ của trình duyệt, không gửi lên máy chủ và không gắn tài khoản. Tránh mở trên máy dùng chung. Website dùng workbookBest với phạm vi textbookV1 riêng cho điểm luyện tốt nhất của 6 nhóm câu hỏi bài 1 quyển 1. Không thay đổi điểm tuần. Chưa đồng bộ bản nháp hoặc kết quả trong tệp.
