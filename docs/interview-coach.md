# Phỏng vấn thử và đánh giá giọng nói

Trang /on-luyen-phong-van hoạt động khi chưa cấu hình dịch vụ. Hai lộ trình D-4 và D-2 dùng câu hỏi do giáo viên soạn. Trình duyệt chọn câu tiếp theo theo lộ trình và cụm từ trong câu trả lời. Nhận diện giọng nói của trình duyệt có thể dùng mạng. Thời lượng và khoảng lặng được ước tính tại thiết bị.

## Bật từng dịch vụ trong Cloudflare Pages

1. Trong dự án mrlee, tạo hoặc chọn một cơ sở dữ liệu D1 dành riêng cho hạn mức. Trong Settings → Bindings, liên kết D1 với tên MRLEE_USAGE ở môi trường cần triển khai. Bảng interview_usage tự tạo khi nhận yêu cầu hợp lệ đầu tiên.
2. Trong Variables and Secrets thêm OPENAI_API_KEY dạng Secret nếu bật nhận xét văn bản. Đặt giới hạn chi phí với nhà cung cấp trước khi bật. Mô hình dùng Responses API với store=false.
3. Thêm AZURE_SPEECH_KEY dạng Secret và AZURE_SPEECH_REGION là mã vùng của tài nguyên Speech nếu bật chấm phát âm tiếng Hàn. Không đưa khóa vào tệp JS phía trình duyệt, kho mã hay tin nhắn.
4. Triển khai lại Pages có thư mục functions ở gốc. Kiểm tra GET /api/interview-coach. Hai cờ coach và speech chỉ thông báo có cấu hình. Phải thử bằng tài khoản đã xác minh để kiểm tra quyền sử dụng thật. Nếu nhận HTML hãy kiểm tra định tuyến Pages Functions.
5. Dùng câu thử không chứa thông tin cá nhân. Chọn D-4, nhập câu tiếng Hàn, gửi OpenAI, kiểm tra nhận xét và câu sửa. Với Azure, thu dưới 30 giây rồi chọn gửi bản ghi. Kiểm tra điểm chính xác, lưu loát và đầy đủ. Nếu kết nối lỗi vẫn có thể luyện với gợi ý soạn sẵn.

## Dữ liệu

Chỉ gửi dữ liệu sau khi học viên bấm nút dịch vụ tương ứng. OpenAI nhận lộ trình, câu hỏi, phần trả lời dạng chữ và các câu kế tiếp có thể chọn. Azure nhận âm thanh PCM mono 16 kHz và câu mẫu. Ứng dụng không lưu các nội dung này trên máy chủ. Xem chính sách của từng nhà cung cấp trước khi dùng với học viên.

Hạn mức mỗi tài khoản xác minh là 10 lượt gọi mỗi dịch vụ mỗi ngày UTC. Lượt tính khi gửi yêu cầu hợp lệ kể cả khi nhà cung cấp gặp lỗi. D1 chỉ lưu ngày, mã băm theo ngày, loại dịch vụ và số lượt. Dữ liệu ngày trước được dọn ở yêu cầu tiếp theo. Gỡ khóa và triển khai lại để tắt dịch vụ.
