# Tối ưu admin — 17/11/2026

## Phân trang tùy chọn19/11

Sửa tiếp lỗi416: supabase-js không đọc count từ Content-Range ở phản hồi lỗi, nên điều kiện dựa trên response.count không xử lý được thực tế. Khi gặp đúng416/PGRST103, API query lại range đầu với cùng bộ lọc để lấy exact count, xác nhận offset đã vượt tổng rồi tiếp tục recipient. Test admin-combined-list nay mô phỏng HTTP416 thật thay vì200 với mảng rỗng; đã tái hiện thất bại trước sửa và qua sau sửa ở cả5pageSize. Đây là kết quả regression mới, thay ghi chú chưa chạy416 bên dưới.

Bàn giao GitHub theo yêu cầu chủ thiệp sau khi bổ sung nhãn “Hiển thị 1–25 / tổng 68 · Trang 1”. Test API và browser đã chạy lại và qua; nhãn phân biệt khoảng đang hiển thị/tổng, gồm đổi size và chuyển trang. Ghi chú chưa push ở đoạn dưới là trạng thái trước lượt bàn giao này.

Bảng mặc định25 dòng, chọn25/50/100/125/150 tại pager. Query và cache key gồm pageSize; đổi size về trang1/giữ bộ lọc, không refetch summary. API dùng cùng size cho range default và offset recipients, sort recipients theo created_at/id. Offset qua cuối nguồn default có thể khiến PostgREST trả HTTP416 dù trang của bảng gộp còn recipient; endpoint coi trường hợp có count xác nhận được này là trang nguồn rỗng. Regression ban đầu kiểm tra cả5size với68fixture/27default và41recipient, không thiếu/trùng khi qua ranh giới; giá trị ngoài allowlist về25. Browser `verify-admin-performance` kiểm tra chuyển trang, thay size, giữ search và không tăng request summary. Build Huy/Lina qua. Regression riêng cho HTTP416 chưa chạy.

V5 đã triển khai local tại [phase32–35](../V5-IMPLEMENTATION.md): giữ one-RPC/guard/abort và legacy count, bổ sung hai tập RSVP lọc mới rồi thay layout card bằng biểu đồ. Migration V5 đã apply hosted ngày19/11, aggregate hai profile khớp kiểm tra độc lập. Xem [kết quả V5](../phase-35-v5-dashboard-qa/RESULTS.md). Các số đo bên dưới thuộc baseline trước V5, không phải latency V5 production.

## Đã triển khai để thử

- `summary`: 16 lượt gọi PostgREST count → một RPC `invitation_admin_summary`, aggregate một lần trên mỗi bảng recipients/progress/anonymous. Mọi số đếm vẫn exact; giữ bộ lọc profile và cửa sổ anonymous 90 ngày.
- Bảng người nhận không chờ summary. Lỗi list/stats độc lập; nút retry stats không gọi lại list. Filter/page chỉ tải list; manual refresh/ghi dữ liệu/chuyển profile tải cả hai song song.
- Abort danh sách cũ khi lọc liên tục; abort cả hai phần khi chuyển profile/đăng xuất. Response phải khớp generation/profile hiện tại mới được render.
- Login trả sẵn email/memberships/trackingEnabled để không gọi me ngay lần nữa. Chuyển profile dùng thông tin tài khoản đang mở trong bộ nhớ trang; API vẫn xác thực getUser và membership thật cho mọi request. Logout xóa thông tin và hủy request.
- Endpoint summary thêm Server-Timing cho thời gian gọi DB. Không đổi region, Auth, retention, RLS hoặc dữ liệu người nhận; chưa thêm index khi chưa có bằng chứng cần.

## Database và thứ tự phát hành

- Migration tạo bằng Supabase CLI: `20261116170556_admin_summary.sql` (timestamp UTC; ngày làm việc Việt Nam là 17/11).
- Đã áp dụng vào grad-web trước khi dùng API mới. Đây chỉ là hàm đọc additive; site production cũ vẫn dùng count như trước cho đến khi được deploy code mới.
- Hàm SECURITY INVOKER, search_path rỗng, actor/profile membership guard; EXECUTE bị thu hồi khỏi PUBLIC/anon/authenticated và chỉ cấp service_role. Không thêm schema/table public hoặc cấp quyền mới.
- Triển khai sau này phải áp dụng migration trước code API. Không có fallback quay lại 16 truy vấn nếu RPC thiếu/lỗi: hiển thị lỗi stats rõ, list vẫn dùng được.
- Rollback ứng dụng về commit trước vẫn hoạt động khi giữ hàm additive. Chỉ drop hàm sau khi tất cả môi trường đã rollback và không còn caller.

## Kiểm tra và số đo

- Kết quả cuối đợt: 57 test Node đạt, `test:admin-performance` và `test:admin-sent` đạt; build Huy/Lina đạt. Bộ test performance đã thêm vào CI, chưa chạy CI remote vì chưa push.

- DB local dựng từ migrations: hơn 1.200 recipients, exact sent/unsent/attendance/milestones, empty profile, anonymous cutoff; viewer được xem đúng profile, actor không có quyền và anon/authenticated bị từ chối.
- API test: xác thực trước khi gọi đúng một RPC, actor lấy từ Auth, profile lấy từ request được guard; 401/403 không gọi RPC và lỗi DB không trả dữ liệu cũ.
- Browser test `npm run test:admin-performance`: chủ động giữ request để kiểm tra list hiện trước stats, filter không gọi stats, retry riêng, lỗi list không cản stats, response cũ không ghi đè và logout/login/profile isolation. CI chạy test này cùng `test:admin-sent` cho owner/editor/viewer.
- Trên kết nối máy hiện tại tới DB thật: luồng cũ 4 mẫu = 2360/2172/2216/1755ms; RPC mới 6 mẫu = 305/125/127/205/129/127ms. Đây là thời gian phần summary qua mạng, chưa gồm Auth, tải trang hoặc cold start Vercel; không coi là cam kết độ trễ production.
- RPC trên cả hai profile khớp 16 phép count độc lập trong cùng SQL snapshot. So sánh ảnh chụp cũ cách vài phút có thể lệch do tương tác mới, nên không dùng làm oracle.
- EXPLAIN ANALYZE gọi RPC Lina trên DB thật: execution khoảng 2,43ms trong một mẫu. Chưa có bằng chứng cần nâng gói DB hoặc thêm index cho đợt này.
- Browser regression không dùng tài khoản/key hay recipient thật; benchmark lưu trong private/qa-previews, không commit.

## Giới hạn

Code mới ở local, chưa push/deploy hai website. Trang admin production chỉ nhanh hơn sau khi phát hành ứng dụng. Mỗi API vẫn xác thực thật; chưa đo hoặc thay region Vercel. Sau phát hành cần đo Network/Server-Timing của phiên admin thực tế để đánh giá tổng thời gian khởi tạo.


Admin filters 18/11: selects apply immediately; name search waits 300 ms after typing, Enter/submit applies immediately. Keep at most 20 list responses in page memory for 30 seconds. Refresh and mutations clear cached lists; profile/account changes clear lists and pending search timers. No persistent or shared cache; API authorization remains unchanged. Other sessions may update data during this 30-second window; manual refresh fetches current data.
