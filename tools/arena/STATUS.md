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

## Checkpoint 02 · lời mời và kiểm thử

- PR 159, bản a3e0984 đã lên Preview 756eacdb. Sáu quy trình cùng vướng kiểm tra sai đường dẫn từ gốc trang. Sửa bộ kiểm tra, giữ kiểm tra tệp tồn tại và ngăn đường dẫn vượt thư mục. Chạy lại đạt 18/18 bộ kiểm tra tĩnh.
- Trong phòng chờ của bốn game trực tuyến, có thể chọn bạn đã xác nhận và gửi mã qua dịch vụ chat hiện có. Liên kết nhận chỉ trỏ tới bốn đường dẫn cùng website. Có phản hồi khi sao chép mã hoặc liên kết thất bại.
- Bài thử Chromium trên phòng Tiến lên tách biệt, 390 và 1440, Fresh và Future. Đã kiểm tra bỏ qua người bị chặn, gửi lại cùng mã tin khi mất phản hồi, xác định đường dẫn từ nội dung và từ chối mã sai. Chưa gửi tin hoặc mời người dùng thật.
- 18 bộ thử logic ngoại tuyến đã đạt. Bản dựng có 17.920 tệp. Các bước còn thiếu ở checkpoint 01 vẫn cần kiểm chứng riêng, nhất là quyền và kết quả trong hai phiên Firebase độc lập.

## Checkpoint 03 · phiên bản đã phát hành

PR #159, main b73c9e7. Đối chiếu thành công 10 trang và 8 tài nguyên công khai, kiểm tra chuyển hướng đăng nhập. Xem bảng kiểm kê và giới hạn thử nghiệm trong mô tả PR #159.

## Checkpoint 04 · khôi phục trận và tìm phòng

Nhánh feature/arena-resume-3 từ b73c9e7, bản dự phòng backup/arena-b73c9e7.

| Trò chơi | Thử nghiệm tách biệt | Cần xác minh thêm |
|---|---|---|
| Cờ vua | Hai phiên Chromium, tải lại, mất mạng và nối lại, hủy thoát, chiếu hết, phòng hết hạn | Hai tài khoản Firebase, số dư G và thiết bị thật |
| Cờ tướng / Cờ úp | Phòng chờ Cờ tướng, mã sai, đầy, khóa, tải lại và thoát | Cờ úp và diễn biến nhiều người |
| Bài màu | Mã sai, đầy, khóa, vào lại phòng chờ và thoát | Khôi phục bài riêng giữa ván |
| Tiến lên | Mã sai, đầy, khóa, vào lại phòng chờ, thao tác nhanh và thoát | Trận 3–4 người và chuyển chủ |
| Cá ngựa, Địa ốc | Kiểm tra lại giao diện đấu máy và trở về sảnh | Chưa có PvP |
| Game Zone và Goose | Không thay đổi bộ luật trong đợt này | Xem checkpoint 03 |

Khôi phục dùng mã bàn theo mục lịch sử trình duyệt, chỉ đọc trạng thái được máy chủ xác thực. Không lưu token, bài riêng hoặc số dư trong lịch sử. Khi mất mạng, chặn thao tác trên bàn và không tự gửi lại nước đi. Còn phải thử khóa màn hình thật, xác thực chéo tài khoản, lỗi dịch vụ và đồng bộ G. Tìm kiếm chỉ áp dụng trên danh sách máy chủ trả về, tối đa 60 phòng công khai. Không hiển thị danh sách phòng riêng.

Kiểm tra cục bộ bằng tools/browser-arena-recovery.mjs trên dist, browser-arena-social, browser-arena-rooms, browser-game-rooms, browser-arena-focus, 18 bộ logic ngoại tuyến và 18 bộ kiểm tra trang. Không thay đổi Supabase, Firebase, ADMIN hoặc tạo dữ liệu thật.

### Kiểm tra bổ sung trước phát hành

- Tái hiện Tiến lên bị kẹt khi hết giờ chia bài dù đã có đủ bài. Đã sửa cách tính giờ từ bản trạng thái máy chủ, thêm trạng thái đang chia và phản hồi khi không có gợi ý hợp lệ.
- Sửa Bài màu khi rút một lá nhưng vẫn giữ lượt. Chạy lại thao tác rút và qua lượt. Hai ca hồi quy có trong tools/browser-arena-recovery.mjs.
- Thử 4 phiên Chromium trên từng trò Tiến lên và Bài màu với hàm chia bài, lọc dữ liệu theo ghế và kiểm tra nước đi của dự án trong môi trường bộ nhớ. Mỗi trò đã xác nhận 4 thao tác và tải lại giữa ván. Không dùng tài khoản học viên hoặc ghi số dư.
- Bài thử logic bổ sung gồm 30 ván Tiến lên (2, 3, 4 ghế), 10 ván Bài màu, 20 ca hòa theo thỏa thuận ở Cờ tướng và Cờ úp. Chưa xác minh dịch vụ trực tuyến thật, ghi sổ G hoặc khóa màn hình thiết bị thật.

## Checkpoint 05 · phát hành phòng trực tuyến và sửa Cá ngựa

- PR #160, main 94cfacc. Đạt 7/7 quy trình GitHub trên 5c9044d. Đã kiểm tra 6 trang, 6 tệp mã, chuyển hướng đăng nhập cho khách trên Preview ba1ab913 và tên miền chính thức.
- Cờ tướng và Cờ úp đã qua thao tác hai phiên độc lập gồm đi quân, tải lại và hòa theo thỏa thuận. Dữ liệu phòng thử nghiệm nằm trong bộ nhớ. Bài màu, Tiến lên và Địa ốc đấu máy đã thử đến kết quả, chơi lại và thoát.
- Từ bản dự phòng backup/arena-94cfacc, nhánh feature/arena-ludo-4. Sửa lỗi không chuyển sang máy sau khi tung xúc xắc mà không thể đi. Giữ vị trí quân có thể chọn ổn định khi phát sáng. Bổ sung kiểm thử lúc không có nước đi, lượt máy và ra quân bằng 6.
- Cá ngựa đã qua một ván 337 thao tác trên Chromium với thời gian chờ máy được rút ngắn trong bài thử, xem kết quả, chơi lại và thoát. Đã chạy kiểm thử bổ sung ở 390 và 1440 px, cả Fresh và Future. Không thay đổi thời gian chờ hoặc luật xúc xắc trên website.

## Checkpoint 06 · Cá ngựa, cờ đấu máy và Goose Mystery

- #161 đã hợp nhất vào 43ad69a sau 3/3 quy trình GitHub. Preview 179f0350 và website chính thức trả đúng 2 trang và 3 tài nguyên của bản dựng. Cả 2 trang chuyển khách đến đăng nhập đúng đường dẫn.
- Cờ vua, Cờ tướng và Cờ úp đấu máy đã qua kết quả, chơi lại và thoát trong Chromium tách biệt. Lần đầu Cờ tướng dừng ở giới hạn thử 160 lượt chưa có kết quả. Ván khác kết thúc sau 37 lượt. Chưa kiểm tra đầy đủ các thế cờ lặp.
- Dự phòng backup/arena-43ad69a, nhánh feature/arena-goose-5. Đã tái hiện nhãn kết thúc sai khi đang làm nhiệm vụ hoặc vừa bỏ phiếu mà ván còn tiếp tục. Đã phân biệt các trạng thái, kiểm thử phiếu trắng, bị loại ở hai vai trò, chơi lại và đi về sảnh. Kiểm thử hồi quy điều khiển lựa chọn của máy khi bỏ phiếu trong trình duyệt thử. Lần chạy riêng trên bản dựng dùng phiếu ngẫu nhiên bình thường, kiểm thử ở 390 px với xác thực cục bộ.
- Chưa xác nhận điểm máy chủ, phòng có mật khẩu, chat phòng, quản trị và nhiều tài khoản trên thiết bị thật. Không ghi dữ liệu người học.
