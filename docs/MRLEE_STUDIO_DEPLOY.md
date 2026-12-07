# Tiếng Hàn MR LEE – phát hành Studio

## Nguồn và phương án hoàn tác

Production tại thời điểm bắt đầu là e087fdbf5e7507de243c1daa6fa47eb5d0e6b07a, deployment Cloudflare có tên miền ab664565.mrlee-b6a.pages.dev. PR #94 kế thừa bản danh mục #93 (3aac878). Các nhánh thử nghiệm khác vẫn tách riêng. Rules đang phát hành tại thời điểm đối chiếu có 32.250 ký tự, nội dung trùng bản firestore.rules ở commit production. Lịch sử Firebase Console đánh dấu bản ngày 28/10/2026.

Nếu cần khôi phục frontend, chọn bản production trước đó trong Cloudflare Pages → mrlee → Deployments. Revert commit merge trên main để lần build kế tiếp khớp với bản đã khôi phục. Để khôi phục Firestore, dùng tệp firestore.rules tại commit e087fdb hoặc chọn đúng bản ở Rules History. SQL hoàn tác của migration nằm trong docs/rollback/20261206_access_policies.sql. Thực thi SQL hoàn tác trong một transaction và xác nhận lại các grant. Phục hồi giao diện, quyền và lịch sử phiên bản độc lập; tránh khôi phục dữ liệu học viên từ snapshot cũ khi chỉ cần quay lại rules.

## Chạy trên Windows

Dùng PowerShell tại G:\Tiếng Hàn Mr Lee. Với gói mã nguồn đã giải nén, chạy từ thư mục chứa index.html.

```powershell
Set-Location 'G:\Tiếng Hàn Mr Lee'
node tools/test-score-policy.cjs
node tools/test-learning-tracker-auth.cjs
node tools/build-cloudflare-pages.mjs
node tools/check-cloudflare-pages-build.mjs
py -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Mở http://127.0.0.1:8080/. Dùng Node 22+ và Java 21 để chạy bộ kiểm thử Firestore như trong .github/workflows/mrlee-firestore-rules-release.yml. Lệnh build của Cloudflare là node tools/build-cloudflare-pages.mjs && node tools/check-cloudflare-pages-build.mjs, thư mục xuất dist.

## Dữ liệu và vai trò

| Chức năng | Nơi lưu | Đọc và ghi |
|---|---|---|
| Trang chủ, danh mục, bài học, văn hóa, luyện phỏng vấn, trường và audio | HTML, JS, JSON, MP3, hình ảnh trên Pages | Học liệu công khai hoặc qua luồng đăng nhập hiện có. Xuất bản qua Git. |
| Học tiếp, lịch sử, Workbook | Firestore users/{uid}/learningEvents và practiceAttempts | Học viên đã xác minh truy cập lịch sử của mình. Bài luyện do trình duyệt chấm có nhãn client_practice. |
| Ghi âm và luyện nói | Trình duyệt và speakingAttempts của từng học viên | Quyền micro thuộc trình duyệt. Kết quả luyện nói gắn với tài khoản. |
| Xếp hạng Spark và điểm thi | Queue, ledger, weekly, all-time, examResults | Trình duyệt gửi yêu cầu chấm. Máy chủ kiểm tra đầu vào, chấm và ghi điểm. Bảng công khai chỉ dùng dữ liệu dành cho xếp hạng. Ví luyện tập cũ có cơ chế riêng. |
| Đầu vào, đăng ký tư vấn | Supabase Edge Functions và bảng riêng | Người dùng gửi biểu mẫu; tài khoản quản trị đã được gán vai trò xử lý. |
| Bảng điểm học viên và hồ sơ quản trị | Supabase Auth, mrlee_admins và các bảng đồng bộ | RLS kiểm tra UUID Supabase. Email vận hành không cấp quyền quản trị. |
| Trò chơi, thưởng, lịch sử ví | Edge Functions và RPC | Các hàm dùng Firebase JWT phải xác minh chữ ký, issuer, audience và UID trước thao tác qua service role. Các RPC mrlee đã kiểm kê không mở EXECUTE cho anon/authenticated. |
| Thông báo quản trị | mrlee_admin_notifications | Vai trò admin đọc thông báo và cập nhật read_at. Máy chủ tạo nội dung. |

Firebase Storage rules trong Git dành cho tài nguyên riêng, firebase.json hiện chỉ triển khai Firestore rules. Chưa có cơ sở kích hoạt Storage hoặc Realtime Database trên production. Supabase Storage không có bucket trong lần kiểm kê. Không bật dịch vụ trả phí trong đợt này.

