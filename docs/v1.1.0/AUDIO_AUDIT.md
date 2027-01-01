# Âm thanh

Theo kiểm tra đợt 01–02, 14.508 MP3 giải mã được cục bộ. 124 MP3 TOPIK khớp bản dựng khi tải từ production. Các phép thử này không xác nhận độ chính xác của lời đọc. Còn phải đối chiếu lời thoại, giọng, khoảng lặng, thứ tự, đáp án và đo độ trễ trên thiết bị thật.

### Đợt 07 · Bài nghe TOPIK hằng ngày

- Bản dựng cục bộ có 14.508 MP3 đọc được bằng libsndfile, đều có tín hiệu trên ngưỡng RMS −50 dBFS trong ít nhất một cửa sổ 10 ms. 1.800 đường dẫn giáo trình khớp danh mục 1.800 MP3. Chưa đối chiếu bằng tai từng lời đọc.
- Trung vị đoạn đầu trước khi đạt ngưỡng là 230 ms ở nhóm TOPIK theo ngày. Không cắt âm đầu hoặc thay tệp.
- Chromium trên máy thử, máy chủ cục bộ thêm 100 ms chờ cho mỗi yêu cầu MP3, bấm 12 câu đầu TOPIK I ngày 1, đo 11 lần tiếp theo sau câu đầu. Từ click tới sự kiện playing, trước thay đổi P50/P75/P95 là 113,9/114,6/115,15 ms. Sau thay đổi là 6,8/7,65/8,7 ms. Chỉ phản ánh độ trễ trình phát, chưa đo tiếng phát ra trên máy thật.
- Đã kiểm tra dừng, tiếp tục, phát lại, đổi ngày, chuyển phần, không tải trước khi saveData bật và nút tạm dừng ở 320 px. Không tải trước âm thanh thi thử.
- Nền 563cb07. Theo dõi phát hành tại PR feature/v110-daily-audio. Tiếp theo cần kiểm tra Safari, Android và thiết bị thật.
