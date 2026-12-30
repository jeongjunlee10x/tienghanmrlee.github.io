# MR LEE Community · 31/12/2026

Nhánh thử nghiệm feature/community-1230 dựa trên d9375fb, có bản sao lưu backup/community-073d00c. Trang cài ứng dụng web đã kiểm tra trên production sau PR #151. PR #150 dành riêng cho Windows, Android, iOS. Bản Windows chưa ký và APK debug chỉ dành cho kiểm thử. iOS cần máy macOS, kiểm thử và ký.

## Phạm vi

- Cổng thử nghiệm dùng UID từ Firebase đã xác minh, giới hạn bằng MRLEE_SOCIAL_TEST_UIDS phía máy chủ. Không thêm học viên vào danh sách. Không có nút cộng đồng trên website chính thức.
- Migration 20261230140000 đã áp dụng cho sáu bảng riêng có RLS. Chỉ service_role có quyền gọi RPC trong các vai trò ứng dụng. Edge mrlee-social phiên bản 1 chỉ phục vụ nhóm thử, không có UID được cấp từ tác vụ này.
- Migration 20261230142000 và mã Edge hỗ trợ cuộc gọi, thi đấu chỉ thử cục bộ, chưa đưa lên dịch vụ thật. Phiên trò chuyện đọc theo chu kỳ, chỉ hỗ trợ chữ. Trạng thái online được tính theo nhịp hoạt động, có độ trễ.
- Chạy node tools/community/check-social.mjs từ thư mục gốc với @electric-sql/pglite phiên bản 0.3.14 trong môi trường phát triển riêng. Bài kiểm tra tạo PostgreSQL trong bộ nhớ, không dùng dữ liệu học sinh.
- Đã thử hai phiên Chromium tách biệt trên PostgreSQL cục bộ. Kết bạn, hiển thị hoạt động, tin nhắn, bài đăng, cảm xúc, báo cáo, chặn và bài luyện 5 câu đều đạt. Chưa cộng điểm thưởng. Không có đường truyền ICE trong môi trường chỉ có loopback. Khi lỗi đã kiểm tra đóng micro và camera mô phỏng.
- Trước khi mở cho học sinh cần xác minh tài khoản thử hợp lệ, lọc nội dung, xử lý báo cáo, hạn chế theo tuổi, thu hồi phiên, dọn dữ liệu, chặn spam, chống lạm dụng, kiểm thử thiết bị và mạng thật. Còn thiếu gọi khác mạng và nhóm, tin đa phương tiện, thông báo, thi đấu mở rộng, AI, quản trị, đồng bộ ngoại tuyến, ký và kiểm tra cập nhật native.
- Nếu cần dừng thử, giữ danh sách UID trống. Không xóa dữ liệu hoặc phục hồi bảng cũ từ nhánh này. Chỉ tiếp tục khi có yêu cầu thủ công.
