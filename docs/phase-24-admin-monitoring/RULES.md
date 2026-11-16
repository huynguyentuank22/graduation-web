# Phase 24 — Quy tắc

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
- Giữ lịch sử theo revision; thiếu bản copy cũ thì hiển thị ID/revision, không diễn giải bằng copy mới như thể nội dung cũ.
- Không đưa secret/registry vào bundle, URL error hoặc fixture public. Export CSV chống formula injection.
- Không thêm thiết kế asset/gen ảnh, gửi tin, Realtime hoặc CMS ngoài phạm vi.
