# Kiểm kê ban đầu theo tệp HTML

Các tệp sau là điểm vào tìm thấy trong bản dựng, chưa phải số trò chơi. Cần đối chiếu cả trò chơi nhúng, sảnh, Game Zone và đường dẫn cũ. Chưa đánh dấu trò chơi nào đạt toàn bộ chu trình trong đợt 04.

- game-bai-mau.html
- game-chon-ban.html
- game-co-ca-ngua.html
- game-co-tuong.html
- game-co-vua.html
- game-dia-oc.html
- game-goose-mystery.html
- game-goose-pvp.html
- game-tien-len.html
- mrlee-game-arena.html

## Thử nghiệm bố cục · feature/v130-game-layout · 01/01/2027

Nhánh riêng từ bd2b09b. Chờ đến giai đoạn trò chơi mới hợp nhất sau hồi quy. Quy cách bổ sung ở docs/GAME_RESPONSIVE.md.

- Tiến Lên và Bài Màu. Chromium chạm ảo ở 12 độ rộng và 2 khung ngang. Kiểm tra tâm từng lá khi chia, các nút chính và khả năng bấm. Thử chọn và bỏ chọn lá đầu, giữa, cuối qua xoay màn hình. Cả hai trò đã đấu máy, kết thúc, chơi lại và thoát trong môi trường tách biệt có tăng tốc đồng hồ máy. Không ghi điểm thật.
- Hai bàn trực tuyến mô phỏng, mỗi bàn 4 phiên trình duyệt độc lập. So sánh bài riêng từng phiên, thực hiện bốn nước và tải lại. Một lần Bài Màu chưa thấy hai lá mới tại mốc 750 ms. Cơ chế phòng hiện kiểm tra định kỳ 2.400 ms. Lần chạy lại chờ trạng thái thực tế tối đa 6 giây đã đạt, chưa kết luận lỗi độ trễ đã hết. Cần thử riêng lượt rút phạt trên hai mạng thật.
- Sáu phòng gồm hai game bài, Cờ Vua, Cờ Tướng, Cờ Cá Ngựa và Địa Ốc đã thử mở bàn, chỉ báo lượt, kiểm tra nút nổi, chiều rộng và thoát. Goose Mystery đã thử cửa sổ nhiệm vụ và biểu quyết, Goose PvP đạt 13 kiểm tra logic. Chưa nghiệm thu mọi ván, Game Zone, các thiết bị thật hoặc tất cả chế độ.
