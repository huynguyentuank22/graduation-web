# Phase 03 — Plan

Prompt độc lập cho từng asset bắt buộc nằm trong [`prompts/`](prompts/). Tạo FX-01 trước FX-02 và dùng FX-01 làm ảnh tham chiếu. Dùng UI-01 đã duyệt làm tham chiếu phong cách cho khung thiệp và icon.

1. Dùng reference phase 01 và UI phase 02 để giữ phong cách.
2. Làm cặp phong bì đóng/mở với cùng vị trí.
3. Làm frame thiệp 9-slice và icon.
4. Kiểm tra ở kích thước desktop/phone và ghi metadata slicing.

Bổ sung 15/11/2026: chuẩn bị INV-06 (đồng hồ) và INV-07 (điện thoại) theo [CONTACT-AND-TIME.md](CONTACT-AND-TIME.md). Nhận ảnh và số liên hệ trước khi tích hợp; kiểm tra lại fit thiệp cho cả hai profile.

### Nền thiệp trên viewport động (bổ sung 15/11)

Trang thiệp cuối dùng chiều cao `100dvh` (có fallback `100vh`) thay vì phụ thuộc riêng vào `inset: 0`; khi browser chrome trên điện thoại thay đổi chiều cao vùng nhìn thấy, card được đo lại và fit theo page mới. Trong trạng thái thiệp, `#app` và nền root ngoài lớp fixed dùng cùng BG-01 và lớp phủ tối để phần mép dưới không hiện màu nền xanh phẳng. UI test kiểm tra page bounds, nền gốc khi vào thiệp và việc khôi phục nền thường khi quay lại hội thoại.
