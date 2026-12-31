# GAME ARENA 2.0 · checkpoint 01

Bản gốc 453f09f, nhánh backup/arena-453f09f. Phạm vi lần này gồm chế độ tập trung, lượt, sảnh gọn, kiểm soát yêu cầu đồng bộ. Không thay đổi số dư, SQL hoặc phân quyền.

T = thử tương tác cục bộ, M = môi trường mô phỏng riêng, E = có kiểm thử logic, C = chưa xác minh đầy đủ, — = không áp dụng cho chế độ hiện tại. Một lần thử không đại diện cho toàn bộ luật hoặc một trận hoàn chỉnh.

|Tên game|Giao diện|Luật chơi|Lượt chơi|Máy|Bạn|Tạo phòng|Tìm phòng|Vào phòng|Đồng bộ|Thưởng|Kiểm thử|Còn lại|
|---|---|---|---|---|---|---|---|---|---|---|---|---|
|Bài màu|T|E|T|T|C|C|C|C|C|C|12 độ rộng|Hai tài khoản, mất mạng, đấu lại|
|Cờ vua|T|E|T|T|C|C|C|C|C|C|12 độ rộng|Hai tài khoản, mất mạng, đấu lại|
|Tiến lên|T|E|T|T|C|M|M|M|M|C|12 độ rộng|Hai tài khoản, mất mạng, đấu lại|
|Cá ngựa|T|E|T|T|—|—|—|—|—|C|12 độ rộng|Chưa hỗ trợ PvP|
|Cờ tướng và biến thể úp|T|E|T|T|C|C|C|C|C|C|12 độ rộng|Hai tài khoản, mất mạng, đấu lại|
|Địa ốc|T|E|T|T|—|—|—|—|—|C|12 độ rộng|Chưa hỗ trợ PvP|
|Goose Mystery|T|T|—|T|—|—|—|—|—|C|Nhiệm vụ, phiếu, vai trò|Chơi lại đủ hai phe|
|Goose PvP|M|E|—|—|C|C|C|C|M|C|Camera, bản đồ, phiếu|Đồng bộ nhiều phiên|
|word-match|T|C|—|—|—|—|—|—|—|C|Fresh/Future 390 và 1440|Rà soát câu hỏi, kết quả và chơi lại|
|sentence-builder|T|C|—|—|—|—|—|—|—|C|Fresh/Future 390 và 1440|Rà soát câu hỏi, kết quả và chơi lại|
|listening|T|C|—|—|—|—|—|—|—|C|Fresh/Future 390 và 1440|Rà soát câu hỏi, kết quả và chơi lại|
|memory|T|C|—|—|—|—|—|—|—|C|Fresh/Future 390 và 1440|Rà soát câu hỏi, kết quả và chơi lại|
|hangul-bubbles|T|C|—|—|—|—|—|—|—|C|Fresh/Future 390 và 1440|Rà soát câu hỏi, kết quả và chơi lại|
|grammar-detective|T|C|—|—|—|—|—|—|—|C|Fresh/Future 390 và 1440|Rà soát câu hỏi, kết quả và chơi lại|
|typing-king|T|C|—|—|—|—|—|—|—|C|Fresh/Future 390 và 1440|Rà soát câu hỏi, kết quả và chơi lại|
|korean-mart|T|C|—|—|—|—|—|—|—|C|Fresh/Future 390 và 1440|Rà soát câu hỏi, kết quả và chơi lại|
|topik-battle|T|C|—|—|—|—|—|—|—|C|Fresh/Future 390 và 1440|Rà soát câu hỏi, kết quả và chơi lại|
|korean-travel|T|C|—|—|—|—|—|—|—|C|Fresh/Future 390 và 1440|Rà soát câu hỏi, kết quả và chơi lại|

Đã chạy 15 bộ kiểm thử Node ngoại tuyến và 16 bộ trình duyệt sau khi cập nhật các kỳ vọng về HUD, chiều cao sảnh và ảnh thẻ. Chạy bổ sung tools/browser-arena-focus.mjs sau khi dựng dist để kiểm tra sáu bàn và khôi phục giao diện. Kiểm tra lại với thông báo thật trên thiết bị, khóa màn hình và nhiều phiên độc lập trước khi xác nhận P0 toàn diện.

Cần tiếp tục kiểm tra phòng riêng, mật khẩu, lời mời bạn bè, chat phòng, rời bàn, khôi phục kết nối, toàn bộ chu trình từng game, quản trị, chống thưởng trùng, xếp hạng bạn bè, nhiệm vụ và chia sẻ. Chưa kiểm chứng phát hành ở checkpoint này.
