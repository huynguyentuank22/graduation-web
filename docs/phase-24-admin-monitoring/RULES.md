# Phase 24 — Quy tắc

- Nhãn phân trang ghi rõ khoảng đang hiển thị và tổng, ví dụ “Hiển thị 1–25 / tổng 68 · Trang 1”; trang rỗng hiện0–0, không dùng tổng68 làm số dòng của trang.

- Bảng người nhận mặc định25/trang, có chọn25/50/100/125/150 tại pager. Đổi pageSize reset trang1, giữ filter và không refetch summary. API áp cùng size cho nguồn default/cá nhân, offset khi chuyển nguồn không trùng/bỏ sót; nếu offset nguồn default vượt tổng nguồn này thì coi là trang rỗng để tiếp tục nguồn recipient. Sort ổn định theo created_at/id. Cache key gồm pageSize, không lưu lựa chọn vào localStorage.

- Nhật ký admin diễn giải tiếng Việt, gồm thời gian, tài khoản thao tác và thay đổi trước/sau; tên người nhận/lời chúc hiện tại được bổ sung theo cùng profile, tên trong audit snapshot được ưu tiên. Không render JSON/HTML từ dữ liệu; tải thêm 100 thao tác mỗi lần.

- Bảng admin gộp lượt link mặc định có tên tự khai với link cá nhân, các lượt mặc định đứng trước. Từng lượt mặc định là một dòng và mở lịch sử phiên; không cung cấp thao tác sửa/gửi/link cá nhân. Lọc trạng thái và gửi chỉ có ý nghĩa với link cá nhân; Không còn nút CSV/Câu tự nhập trong UI. Phân trang/count áp dụng trên cả hai nguồn được lọc và giữ profile/membership.

- Summary dùng invitation_admin_summary(actor,profile), count chính xác từ ba bảng trong cùng snapshot, giữ ngữ nghĩa mốc chồng nhau và anonymous 90 ngày. SECURITY INVOKER, chỉ service_role gọi; membership actor/profile được kiểm tra cả API và RPC. Không thêm quyền đọc public.
- Danh sách/statistics tải và báo lỗi riêng; một phần chậm/lỗi không ngăn phần kia hiển thị. Filter/page không tải lại summary toàn profile. Ghi dữ liệu, manual refresh và chuyển profile refresh summary. Có retry riêng cho thống kê.
- Abort request danh sách cũ khi filter/page; abort cả hai khi đổi profile/đăng xuất. Kiểm tra generation và profile trước render; không để response chậm của profile/tài khoản trước xuất hiện ở màn mới.
- Thông tin login/me chỉ dùng trong bộ nhớ trang để chọn profile/vẽ controls. Không cache quyền ở server; mọi API vẫn getUser và đọc membership hiện hành. Không đưa dữ liệu admin vào localStorage, CDN hoặc cache chung nhiều người.

- Đã gửi là marker thủ công sent_at, không phải delivery receipt và không tự bật khi copy/mở link. Owner/editor bật/tắt có audit/version, viewer chỉ xem. Chỉ số sent/unsent toàn profile, filter sent tách khỏi stage/attendance, áp dụng cả export. Import/edit không overwrite marker. Không tự backfill từ lịch sử tương tác.

- Ẩn nút không thay thế phân quyền API/DB. Không tin profile chọn trong UI hoặc role tự khai.
- Tài khoản mới không mặc định có quyền; bootstrap và thay quyền phải có actor được phép và audit.
- Profile mở đầu lấy từ app_metadata.admin_default_profile do server quản lý, chỉ sắp thứ tự các membership đã có quyền; không dùng user_metadata hoặc tự thêm quyền từ preference. Mỗi lần mở trang/đổi tài khoản chọn mặc định của tài khoản, sau đó giữ lựa chọn chuyển profile trong phiên trang đó, không dùng profile localStorage của tài khoản trước làm mặc định.
- Dùng nhãn “hoạt động trên link”; chưa có event không đồng nghĩa người đó chưa nhận/đọc tin nhắn.
- Completion, opened và attendance là chỉ số riêng; không cộng các tập chồng nhau thành tổng khách.
- Vô hiệu hóa trước, không xóa thật/cascade lịch sử ở bản đầu; code không tái cấp cho người khác.
- Giữ lịch sử theo revision hiện có hoặc archive trích từ Git; thiếu bản copy thì ghi rõ không khôi phục được, không thay bằng copy mới. Không hiển thị mã kỹ thuật theo yêu cầu chủ thiệp.
- Không đưa secret/registry vào bundle, URL error hoặc fixture public. Export CSV chống formula injection.
- Không thêm thiết kế asset/gen ảnh, gửi tin, Realtime hoặc CMS ngoài phạm vi.


> 17/11: Lưu câu tự nhập ngay khi Gửi, giữ 90 ngày; admin xem theo profile. Quy định này thay thế giới hạn không lưu raw input trước đây. Chi tiết: docs/phase-24-admin-monitoring/CUSTOM-INPUT.md.

- [x] 17/11: input_result + node_view, correlation UUID, outcome/variant trong admin và lịch sử phiên default; giữ nguyên RSVP/completion. Contract và regression: phase-24-admin-monitoring/CUSTOM-INPUT.md.


Admin filters 18/11: selects apply immediately; name search waits 300 ms after typing, Enter/submit applies immediately. Keep at most 20 list responses in page memory for 30 seconds. Refresh and mutations clear cached lists; profile/account changes clear lists and pending search timers. No persistent or shared cache; API authorization remains unchanged. Other sessions may update data during this 30-second window; manual refresh fetches current data.
