# Phase 29 — Quy tắc

- Form Thêm lời chúc admin thu gọn: padding16px dọc/20px ngang, header cách form12px, gap các phần10px; counter/ghi chú giờ Việt Nam bỏ margin mặc định, status rỗng không chiếm hàng dưới nút Ghim.

- Bảng lời chúc admin: khoảng cách bộ lọc/hàng nút/danh sách 12px; hàng nút dùng flex gap hiện hành, status rỗng không chiếm chỗ và card đầu không thêm margin-top.

- Form Thêm lời chúc trong admin: chọn Gửi ẩn danh khóa ô Tên hiển thị và làm mờ; chọn Ký tên mở khóa và bắt buộc tên. Giá trị public anonymous vẫn NULL dù tên ký được giữ trong draft khi đổi chế độ.

- Giữ toolbar hiện có và thứ tự Home → Thiệp → Bãi xe → Lời chúc. Tooltip/aria-label Lời chúc tốt nghiệp; không thêm text caption dưới icon.
- Guestbook là utility overlay. Không gọi engine.advance/replay, không ghi RSVP/completion, không thêm log mở/đóng utility trái quyết định đã chốt. Hủy input đang xử lý dùng cơ chế hiện có, không tắt tracking đang cần ghi cancellation.
- Gợi ý tên riêng nằm trong composer private, chỉ public sau khi khách chọn ký và gửi thành công. Không render nhãn chung “bạn” thành tên ký, không tự truncate tên dài, không lấy tên từ text lời chào đã render hoặc mã URL.
- Anonymous POST displayName NULL dù UI giữ draft. Metadata sender theo link/form được gửi riêng khi tạo để admin xem, không hiện trên bảng public. Các chuỗi từ khách/admin đều textContent, không HTML/Markdown/autolink, không qua formatter xưng hô.
- Tên/giấy/pin mới lấy từ per-profile data/assets; không hardcode graduate name. Không dùng icon ba nút cũ làm ảnh thay thế sản phẩm cuối.
- Thời gian UTC hiển thị theo Asia/Ho_Chi_Minh. Theo yêu cầu mới17/11, bỏ dòng notice công khai/tên tự khai/retention/liên hệ khỏi composer; không thay bằng popup. Đặt Ghim và Sửa lời chúc cạnh nhau trong cùng nhóm thao tác; màn nhỏ cho chữ trong nút xuống dòng.
- Source AI không mặc nhiên là pixel production/9-slice; art chưa đạt phải có nhãn và không được báo nghiệm thu final. Mất ảnh vẫn dùng UI fallback để đọc/gửi được.
- Sau review17/11: không kéo nền portrait gỗ100%×300% thành modal. Dùng gỗ CSS dịu, header parchment riêng, composer giấy ghim max620px và hành động gọn; test geometry desktop/mobile để không quay lại form rộng toàn bảng.
- Header thu gọn theo yêu cầu tiếp theo: padding12px dọc desktop/10px mobile, tiêu đề27/23px, mô tả cách3px; nút đóng vẫn có vùng chạm tối thiểu44px.
- Chỉ một nút Sửa lời chúc cạnh Ghim. Có một bài thì mở editor trực tiếp; nhiều bài thì mở danh sách riêng gồm preview nội dung/tên/thời gian/trạng thái, chọn đúng bài mới nạp editor. Owner-read lazy tối đa10 bài mỗi trang, không tải mọi capability khi khởi tạo; không thay quyền sửa bằng tên hoặc ?to.
- Có thể scroll giấy dài, không cắt chữ; danh sách hai/một cột theo breakpoint có kiểm tra. Không giảm vùng chạm dưới44px để nhét bốn icon.
- Lỗi không mất draft hoặc giả success; pending không chèn vào published list. Refresh/đổi profile không để response cũ cập nhật sai bảng hoặc gửi draft sang profile khác.
- Edit token/envelope chỉ storage riêng theo profile; không URL, DOM public, analytics hoặc shared state với registry. Storage bị chặn phải báo giới hạn khôi phục quyền.
- Không tự thay thoại, Excel hoặc revision ở phase UI; copy và compatibility thuộc phase30 sau khi đã chuẩn bị kế hoạch.


Guestbook update 17/11: composer precedes the pinned wishes list; refresh label is Refresh. Guests choose blue, red, purple, yellow or pink paper, persisted as color in create/edit/public/private DTOs. Existing notes default to yellow. DB migration 20261117113205 preserves old RPC signatures and capability/version/status checks.

Guestbook masonry 17/11: each note spans its own measured height plus 16px spacing; two desktop columns and one mobile column. ResizeObserver recalculates after text/font/viewport changes. Local API must restart after server validation/RPC changes to accept color. Yellow swatch resets inherited tint.

Guestbook spacing: header bottom margin 8px, composer top margin 12px, board top margin/padding 12px on desktop and mobile.
