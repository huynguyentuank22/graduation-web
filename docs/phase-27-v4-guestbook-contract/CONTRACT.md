# V4 — Hợp đồng triển khai

Trạng thái 17/11: đã giao triển khai. Chủ thiệp điều chỉnh moderation trong lúc làm: **công khai ngay sau gửi hợp lệ, admin gỡ bằng thao tác Ẩn**. Private owner-read và compatibility theo revision được dùng theo baseline. Không triển khai hard-delete API, Realtime hay bắt khách đăng nhập.

## 1. Validation và tên ký

Yêu cầu bổ sung 18/11: POST create có thể gửi sender gồm code và, với default, name/relation đã tự khai. Link cá nhân được server resolve đúng profile, không tin tên client. Snapshot sender_context chỉ đọc trong admin DTO senderContext, không xuất public hoặc capability-owner DTO, kể cả bài gửi ẩn danh. Snapshot lưu cùng transaction tạo bài và không đổi khi retry/edit; bài cũ để thiếu thông tin, không suy đoán. Không dùng metadata làm bằng chứng xác thực hay quyền sửa. Pending envelope có metadata để retry nguyên trạng, xóa khi ack như hiện tại.

- Body: chuẩn hóa NFC, CRLF về LF, trim, 2–500 Unicode code points, tối đa 8 dòng. Plain text, URL chỉ là chữ; không Markdown/HTML renderer hay lọc ngữ nghĩa làm mất câu “Chúc mừng!”.
- Ký tên: NFC; mỗi control U+0000–001F và U+007F–009F thay bằng một dấu cách, rồi trim; 1–80 code points. Body CRLF/CR→LF, cấm control ngoài tab/newline; không cắt tên/emoji tự động. Client/server dùng src/guestbook-contract.js.
- Ẩn danh: anonymous=true và displayName=null; DB display_name NULL. Không nhận profile/status/timestamps/recipient_id/version tùy ý khi create.
- Prefill chỉ từ context đã resolve; recipientKey default/lookup lỗi hoặc tên chung/rỗng không điền. Tên dài vẫn để khách chỉnh, không truncate. Chuyển anonymous giữ draft trong UI nhưng không gửi tên.
- Message/tên hiển thị bằng textContent/white-space phù hợp, không chạy formatter đại từ trên nội dung khách.

## 2. Endpoint/DTO

| Method/action | Đầu vào chính | Kết quả | Quyền |
| --- | --- | --- | --- |
| GET /api/wishes | limit mặc định 12, tối đa 30; cursor | items + nextCursor, chỉ published | Public, profile server |
| POST /api/wishes | message, anonymous, displayName, UUID-v4 clientNonce, editToken, honeypot trống | id/status/version/createdAt/updatedAt và trường bài của chính request | Origin hợp lệ, validation, limiter chung |
| PATCH /api/wishes | id, editToken, version, message/anonymous/displayName, honeypot | Bản của chính mình sau sửa, version mới | Capability + profile; atomic version guard |
| POST /api/wishes?action=mine | id, editToken | Bản riêng của bài + version/status để mở editor | Capability; sameOrigin; không public cache |
| GET /api/admin?action=wishes | profile qua guard admin, status/cursor/limit | Trang bài và trường moderation được phép | Viewer+ đúng profile |
| POST /api/admin?action=wish-moderate | id, version, status đích, reason | Status/version mới | Owner/editor, membership hiện hành + audit atomic |

**Owner read đã chọn:** POST read-only để capability không nằm trong URL; public list không đủ mở editor sau reload. Không tạo thêm trang admin.

- Public item whitelist: id, author (từ display_name hoặc nhãn Ẩn danh), anonymous, message, createdAt, updatedAt. Không token/hash/nonce/recipient/moderation reason hay dữ liệu Auth. Public list không cấp quyền sửa.
- Private owner response có version/status/body/tên hiện tại để sửa, không token/hash/nonce/reason admin. Đây không phải list pending công khai; tải khi người gửi chọn sửa, không fan-out mọi bài khi khởi tạo trang.
- Admin response whitelist và phân trang; không chọn hash/token/nonce vào DTO/audit. Mọi lookup đều scope profile trước khi trả kết quả.
- Tất cả đường private no-store; public GET vòng đầu cũng no-store để không public nhầm pending hoặc giữ bài ẩn trong CDN. Bài đang hiển thị trên thiết bị khác chỉ cập nhật khi refresh/tải lại, không hứa realtime.

## 3. Ownership, retry và đồng thời

- Browser tạo token ngẫu nhiên ≥32 bytes và nonce trước POST; lưu envelope gửi đang chờ và capability theo profile/wish ID để retry có cùng bí mật kể cả mất ack. Không đưa vào URL, markup công khai, logs hay analytics. Nếu storage bị chặn, báo quyền sửa chỉ còn trong phiên nhớ, không hứa khôi phục sau đóng tab.
- Server hash token và kiểm tra an toàn. Unique(profile_id,client_nonce); cùng nonce/hash trả lại bản gốc, không chạy lại moderation/quota và không áp payload thay đổi như một PATCH. Khác hash →409, không trả bản ghi.
- PATCH WHERE profile/id/version và token hợp lệ trong transaction; updated_at/version server tăng, created_at giữ nguyên. Nếu mất ack rồi retry gặp409, owner read để reconcile bản server; không tự overwrite thay đổi từ tab/admin khác.
- Token sai403; bài không tồn tại/khác profile404; không lộ chi tiết profile khác. Mất token không khôi phục từ ?to/tên/IP. Chỉ lưu ID/token của bài thuộc browser, không toàn registry.
- Cursor encode(created_at UTC,id UUID), validate cả định dạng/giới hạn; SQL tuple keyset nhỏ hơn cursor, order DESC cả hai cột. Không dùng timestamp đơn độc, OFFSET dài hoặc nối SQL từ cursor chưa kiểm tra.

## 4. Moderation và chống spam

| Tình huống | Baseline đề xuất |
| --- | --- |
| Create hợp lệ | Published ngay theo yêu cầu chủ thiệp; vẫn phải qua validation/honeypot/quota chung |
| Guest sửa pending | Vẫn pending |
| Guest sửa published | Giữ published, cập nhật nội dung và version; không đổi created_at |
| Guest sửa hidden | Giữ hidden; không tự khôi phục bằng token |
| Admin duyệt/ẩn/khôi phục | Kiểm tra version + role/profile, audit cùng transaction, không tăng thứ tự created_at |

- Quota chung bằng DB transaction/advisory lock: create 3/10 phút/nguồn/profile và cooldown 30 giây; edit 20/phút; mine 60/phút; list 120/phút. Đọc không trừ suất đăng. Retry nonce/hash đã nhận không trừ suất; body đổi trong retry không trở thành PATCH.
- Idempotency và limiter phải atomic; các request đồng thời không vượt budget, retry đã nhận không trừ thêm suất. Limiter lỗi →503, không âm thầm public hoặc chỉ dùng Map. Pending cũng không là lý do bỏ limiter/ràng buộc chống làm đầy DB.
- Mạng chỉ tạo HMAC SHA-256 domain-separated và đổi khóa theo ngày UTC; dữ liệu limiter hết hạn sau 24 giờ không dùng, cron hourly và cleanup khi có traffic. WISH_RATE_SECRET tùy chọn, mặc định derive từ secret server. Vercel dùng x-forwarded-for do nền tảng ghi đè; local chỉ tin socket. Không raw IP/fingerprint trong wishes. Đổi ngày có thể tạo cửa sổ quota mới.
- Honeypot trống, JSON/body byte limit, strict fields; khách không đặt status. Captcha/Turnstile là phương án khi có abuse, không tự cài/kích hoạt trong MVP docs.
- Lỗi: 400 validation, 403 quyền/Origin, 404 scope/not found, 409 conflict, 413 body lớn, 429 rate, 503 backend. Không xóa draft hoặc báo đã ghim khi server chưa thành công.

## 5. Lưu trữ và hỗ trợ

Wishes không áp TTL tracking 90 ngày. Dòng notice dưới composer đã bỏ theo yêu cầu chủ thiệp17/11; chính sách backend giữ nguyên. Mất capability không khôi phục qua ?to/tên/IP. Browser giữ token và envelope chưa ack theo profile; không lưu bài đã ack trong draft storage. Yêu cầu xóa thật do owner xác minh và xử lý server-side theo OPERATIONS; Ẩn không đồng nghĩa xóa dữ liệu. Ba ảnh chủ thiệp cung cấp là nguồn reference hiện tại, xem ASSETS.md.


Guestbook update 17/11: composer precedes the pinned wishes list; refresh label is Refresh. Guests choose blue, red, purple, yellow or pink paper, persisted as color in create/edit/public/private DTOs. Existing notes default to yellow. DB migration 20261117113205 preserves old RPC signatures and capability/version/status checks.
