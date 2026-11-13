# Phase 08 — V2 Curated JEV routing (Phase B) — Rules

> Trạng thái: đã triển khai prototype local; xem [bằng chứng và phần còn mở](../V2-IMPLEMENTATION.md). Nguồn: [SPEC-v2.md](../SPEC-v2.md). Checklist là kế hoạch, không phải lệnh thực hiện toàn bộ.

- JEV chỉ chọn responseNodeId trong ngân hàng biên tập; không sinh lời Huy, thay graph hay thông tin sự kiện.
- Server tự lấy candidate từ dữ liệu; client không được cung cấp allowlist tùy ý. Kiểm tra sceneId/inputNodeId khớp và kiểm lại ID ở engine.
- Response phải là dialogue của speaker của input trong profile hiện hành, có mood và next quay về bridge đúng cảnh hoặc responseNextOverrides được khai báo và kiểm tra; fallbackNext khớp fallbackNodeId.
- API key chỉ nằm server-side; JEV_API_URL/KEY/MODEL trong SPEC là tên gợi ý, không phải API contract đã xác minh.
- Trim, normalize NFC, giới hạn khoảng 200 ký tự Unicode; chốt cách đếm nhất quán client/server và kiểm tra tiếng Việt/emoji.
- Giới hạn body và rate limit phù hợp serverless; bộ đếm RAM đơn lẻ không được coi là bảo vệ toàn hệ thống.
- Timeout mục tiêu 4 giây; lỗi HTTP/JSON/ID/confidence, thiếu key hoặc offline đều phải tới fallback hợp lệ.
- Không lưu raw message vào logs/analytics/history/URL. Không dùng innerHTML cho input; không trả raw provider response, prompt hay secret.
- Uncertainty trong attendance không ép sang yes; lựa chọn không phải RSVP.
- Hủy request khi skip/replay/chuyển node, bỏ kết quả đến muộn; Enter trong input không kích hoạt Continue toàn trang.
- Option cố định không gọi API; API chưa sẵn sàng không chặn thiệp. Không đổi secrets hoặc deploy production khi chưa được giao.

> Điều chỉnh UX mới của Huy: Tự nhập là ô nhập và nút Gửi ngay trong danh sách choice. Không chuyển sang màn/form input riêng; input node vẫn là trạng thái engine nội bộ khi gửi. Giữ validation, pending/abort, allowlist và fallback.

- Cấu hình prototype hiện hành: chỉ TYPESAFE_API_KEY là đủ bật Jev. Redis tùy chọn; không có Redis dùng quota RAM best-effort 10/phút/IP. Không coi quota này là giới hạn phân tán chặt; không chặn Jev chỉ vì thiếu Redis.
