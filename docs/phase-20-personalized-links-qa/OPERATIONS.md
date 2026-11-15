# Cập nhật hội thoại và bảng link

> Hướng dẫn dưới áp dụng runtime registry file/environment hiện tại. [Phase 21–25](../SUPABASE-ADMIN-IMPLEMENTATION.md) mới là kế hoạch Supabase/admin, chưa triển khai. Sau cutover DB, registry environment không còn là nguồn chính và import recipients phải qua preview/diff; không dùng quy trình cũ để ghi đè chỉnh sửa admin.

## Local

```powershell
npm run import:dialogue
npm test
npm run test:personalization
npm run build
node scripts/verify-recipient-data.mjs
npm run links:recipients -- --huy-base https://grad.huynguyentuan.id.vn --lina-base https://grad.myvanvotran.id.vn
```

Importer tạo template public ở `profiles/<profile>/dialogues/`, friend default ở `conversation.vi.json`, báo cáo nguồn ẩn danh và registry `private/recipients.json`. Thư mục `private/` bị gitignore; bảng link CSV/JSON trong đó là bàn giao riêng, không được force-add vào Git. Workbook không cần có trên production.

## Production — bước tiếp theo, chưa thực hiện

Mỗi project Vercel giữ `INVITATION_PROFILE` tương ứng `huy`/`lina`. Cấu hình server-only `INVITATION_RECIPIENTS_JSON` bằng nội dung registry JSON, tốt nhất chỉ chứa profile của project:

```json
{"schemaVersion":"1.0","profiles":{"huy":{"anonymous-example":{"name":"Guest","self":"tui","address":"bạn","recipientSelf":"tui","recipientAddress":"bạn","dialogueType":"friend"}}}}
```

Ví dụ trên chỉ mô tả schema, không phải dữ liệu gửi thật. Không dùng prefix public, không đưa registry vào `src`, `public`, `dist`, README hoặc log. Thiếu registry, API chủ động trả friend mặc định; không báo đã cá nhân hóa thành công. Cần redeploy sau khi cập nhật environment và kiểm tra một mã của từng nhóm trên đúng domain.

API GET `/api/invitation-context?to=...` chỉ trả context của mã được yêu cầu, với `private, no-store`. Mã là khóa chọn nội dung, không phải chứng thực danh tính hay xác nhận RSVP. Dịch vụ intent chỉ nhận scene/input/message theo hợp đồng cũ, không nhận danh bạ.

Push, cấu hình production, deploy và gửi link là các thao tác riêng chưa thực hiện trong đợt này.
