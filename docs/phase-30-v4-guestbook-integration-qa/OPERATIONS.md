# V4 — Vận hành lưu bút

## Chính sách hiện hành

- Gửi hợp lệ công khai ngay, không bắt chờ duyệt. Admin → Lời chúc → mặc định Đã công khai → Ẩn để gỡ khỏi bảng; chọn Đã ẩn → Công khai để khôi phục. Owner/editor thao tác; viewer chỉ đọc. Giữ riêng/pending là lựa chọn quản trị bổ sung, không là bước gửi mặc định.
- Guest sửa giữ nguyên status và created_at, tăng version/updated_at. Bài bị ẩn không tự hiện lại. Conflict409: tải lại trước khi thao tác, không overwrite im lặng. Bảng ở thiết bị khác cần Làm mới, không Realtime.
- Tên tự khai; ?to chỉ gợi ý trong composer. Không tuyên bố xác minh danh tính. Không tự đổi RSVP/completion khi gửi lời chúc.
- Wishes không theo retention90 ngày của logs. Gỡ khỏi bảng dùng Ẩn. Xóa thật: owner xác minh yêu cầu ngoài web, xác định đúng profile/UUID, ẩn trước, sau đó thực hiện DELETE có điều kiện đúng UUID/profile qua công cụ server; lưu audit chỉ ID/lý do/thời gian, không token/body. Không dùng tên hoặc ?to làm bằng chứng quyền xóa. Không có hard-delete endpoint công khai.

## Cấu hình

Dùng SUPABASE_URL/SUPABASE_SECRET_KEY hiện có, auth admin dùng publishable key hiện có. Không đưa secret vào assets/build. WISH_RATE_SECRET tùy chọn để tách key limiter; nếu thiếu, dùng secret server với domain separation. Đổi key chỉ reset cửa sổ quota, không mất quyền sửa (capability hashSHA256 độc lập).

INVITATION_WISHES_ENABLED=false tắt API, trả503 và giữ draft; mặc định bật. Rollback giao diện dùng build/commit trước V4, giữ bảng/audit/migrations. Không DROP dữ liệu, không đổi flow_revision/completion lịch sử. Chưa thay production env hoặc deploy trong lần triển khai này.

Quota DB theo HMAC nguồn/profile: create3/10m và cooldown30s; edit20/mine60/read120 mỗi phút. HMAC đổi ngày UTC; rows hết hạn sau24h không dùng, cron guestbook-rate-cleanup chạy hourly, cleanup thêm khi có traffic. Không lưu IP thô. Nếu backend/limiter lỗi:503, không ghi fallback. Pending không dùng để lách quota. Nguồn mạng shared như Wi-Fi có thể chung quota; theo dõi trước khi điều chỉnh. Vercel x-forwarded-for được nền tảng ghi đè theo [request headers](https://vercel.com/docs/headers/request-headers); local chỉ tin socket.

## Quyền sửa và retry

Browser lưu capability32bytes và nonce/envelope trước gửi; ack thành công chỉ giữ ID/token. Profile có storage riêng. Khi storage bị chặn, cảnh báo quyền sửa có thể mất sau đóng trang; không khôi phục qua tên/IP/?to. Không gửi token qua URL hay public DTO. Lỗi mạng/503 giữ immutable envelope để retry; lỗi xác định400/403/404/409/413/429 giữ nội dung nhập, cho khách sửa hoặc tải lại bản server. Hai tab cùng sửa: version guard409.

## Compatibility và importer

- Revision hiện tại personalized-41e2d4e0d955-4, suffix friend/senior/junior đúng profile; mapping full workbook SHA tại scripts/data/dialogue-revisions.json. Thêm duy nhất node post_toolbar_wishes sau parking, trước completion. Ba legacy base/-v4/-v4-copy2 dùng graph cũ (bỏ wishes, parking→completion) khi start; snapshot đang tồn tại không bị rewrite. Fingerprint legacy được tests/fixtures/v4-graph-baseline.json xác minh. Revision trung gian8d83803d61ff-4 đã có node mới nên tương thích graph hiện tại.
- Progress giữ milestone/choice/routing history; flowRevision chuyển sang mới khi checkpoint. Không mở gate cho fresh user hoặc revision lạ.
- Tracking drain queue đã cấp token theo session/snapshot cũ; queue chưa start dùng allowlist server và lưu revision gốc. Không đổi provenance first completion.
- Workbook ver4.0 đã được chủ thiệp giao sửa: senior/junior/friend!A70 có5 đoạn (intro +4 nút), chia bằng ↓; importer chuyển đoạn cuối thành post_toolbar_wishes. Chỉnh trực tiếp đoạn đó để sửa copy, giữ delimiter/marker mood và IDs. Macro/ZIP members khác giữ nguyên; chiều cao hàng72 tăng72pt để không cắt lời. Khi source thay đổi, không tự allowlist revision mới; review graph rồi cập nhật mapping.

## Kiểm tra sau lần deploy được giao

Hai domain phải dùng đúng INVITATION_PROFILE. Xem toolbar gate/đăng/ẩn/refresh/sửa cả hai site. Dùng fixtures định danh riêng và dọn UUID/nonce/audit/quota đúng run; không để bài test công khai. npm run test:guestbook là mock API, node scripts/verify-guestbook.mjs --hosted là kiểm tra DB thật có tạo user/bài tạm và finally cleanup. Không chạy hosted script như CI public không có secrets.
