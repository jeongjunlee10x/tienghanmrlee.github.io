# Kiểm thử trước PR

- node tools/check-site.mjs đạt 18/18. Sau node tools/build-cloudflare-pages.mjs, chạy node tools/check-cloudflare-pages-build.mjs và node tools/check-fast-study.mjs đều đạt.
- ffprobe đọc thời lượng 124/124. Chromium cục bộ bắt đầu phát 124 câu, thử tốc độ 0,8 và chuyển câu trong bài thi.
- Kiểm tra bố cục 12 trang × 12 độ rộng và nhấn 5 đích ở 320 và 1366 px. Đã kiểm tra ẩn/hiện thanh khi vào/thoát bài, bộ đếm riêng và kiểm tra cập nhật thủ công.
- Môi trường tách biệt giả lập xác thực, đề thi và sự kiện bộ đếm. Không sử dụng tài khoản học viên. Chưa kiểm tra tính điểm thật.
