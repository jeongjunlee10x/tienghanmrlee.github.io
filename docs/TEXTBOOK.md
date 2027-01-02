# Giáo trình tương tác · Đợt 1 · 02/01/2027

Nhánh feature/textbook-roleplay, mốc khôi phục backup/textbook-e21151f. Không thay đổi cơ sở dữ liệu, quyền, flashcard hoặc quy tắc cộng điểm.

## Nguồn và phạm vi

Sáu thư mục trên bo-sach.html chứa 6 giáo trình và 6 sách bài tập. Tổng 3.238 trang PDF. Đã chạy OCR cục bộ trang PDF 1–69 quyển 1 và 1–18 của 11 tài liệu còn lại. Bản OCR có lỗi, không dùng tự động làm đáp án. Chưa kiểm tra từng trang. Không đưa PDF và OCR lên website.

| Quyển | Số trang PDF chính | Số trang PDF bài tập | Tệp nghe nhìn thấy tối thiểu |
|---|---:|---:|---:|
|1|378|154|50 MP3|
|2|362|162|50 MP3|
|3|338|186|50 WMA|
|4|338|194|68 WMA|
|5|354|206|63 WMA|
|6|336|230|62 WMA|

Danh sách Drive có phân trang. Cần kiểm tra tiếp số track và ghép theo số in trên đề. Chưa ghép file tiếng gốc. Phần luyện dùng giọng Hàn có trên thiết bị, không coi là audio sách.

## Bản đồ bài

assets/textbook/index.json lưu lần lượt tên Hàn, tên Việt, trang đầu theo mục lục sách chính và bài tập. Vị trí bắt đầu từ 0 bằng (quyển − 1) × 15 + số bài − 1. Đối chiếu mục lục ở trang PDF 13–14 và trang PDF 5 của sách bài tập. Trang trong giao diện là số trang in. Quyển 5 bài 10 theo mục lục ghi 178, cần kiểm tra thân bài.

assets/textbook/{quyển}-{bài}.json là học liệu bổ sung do MR LEE biên soạn, không phải phiên bản số hóa toàn văn. Mỗi tệp có một từ, một cấu trúc gợi ý và hội thoại ngắn. Không coi số thứ tự bài thuộc tài khoản MR LEE là tương đương giáo trình ở cấp 3–6. Bản nháp lưu cục bộ theo UID. Không cộng thưởng.

Bài 1 quyển 1 có thêm tranh, đọc hiểu, nối âm, văn hóa, mẫu tự giới thiệu. Tiếp tục đối chiếu chi tiết trang in 31–50, bài tập bắt đầu trang 13. Cần bổ sung hoạt động còn thiếu, ánh xạ từng bài tập và track, kiểm chứng đáp án, kiểm tra lời nói thật, AI có đăng nhập, khả năng học ngoại tuyến và thiết bị thật. Chưa đánh dấu bài nào hoàn chỉnh.

Chạy node tools/check-textbook.mjs, kiểm tra bản dựng Pages, sau đó kiểm thử trình duyệt có và không có quyền micro.

## Đợt 2 · Sơ cấp 1, bài 1 và trình phát · 02/01/2027

Mốc khôi phục backup/sc1-8ee5975. Đối chiếu trang in 39–41, 48, lời nghe trang 332 và đáp án trang 346. Sách bài tập trang 13–20 tương ứng PDF 14–21. Đã xem các dạng chọn từ, điền tiểu từ, đáp lời, đọc hồ sơ. Bộ 29 câu bổ sung do MR LEE biên soạn có lời giải và trạng thái cục bộ tách theo UID, không cấp thưởng.

| Trang in | Track | Dạng |
|---|---|---|
|39|005, 006|Nghề nghiệp, nhận biết tranh|
|40|007, 008|Đúng sai, ghép tên với nghề|
|41|009, 010|Điền thông tin, nghe hiểu|
|48|011, 012, 013|Nối âm, nhắc lại, đọc đoạn|

Đối chiếu số và tên tệp Drive. Chín MP3 tải và giải mã được tại lúc thử, chưa nghe kiểm từng câu. Người học chủ động mở Drive hoặc trình phát nhúng. Không sao chép audio sách vào kho mã nguồn. Điều khiển A–B dùng cho 84 clip MR LEE ở 30 bài sơ cấp và tệp do người học chọn trên máy, không điều khiển khung Drive. Kiểm tra tĩnh bằng node tools/check-textbook.mjs. Tiếp tục kiểm chứng từng lời thoại, nguồn ảnh, bài tập và âm thanh của các bài còn lại. Cần thử lại trên thiết bị thật và kiểm tra đồng bộ trước khi mở rộng chấm điểm.
