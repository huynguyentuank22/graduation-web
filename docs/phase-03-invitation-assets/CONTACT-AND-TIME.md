# Bổ sung giờ và liên hệ trên thiệp

## Phạm vi đã giao

Đã nhận cả hai icon và khai báo `INV-06-SOURCE`/`INV-07-SOURCE` cho Huy/Lina. Renderer có dòng giờ và danh sách liên hệ gọi `tel:`. Huy cung cấp Huy và Minh (Trợ lý); Lina cung cấp Vân và Quang Huy. Icon dùng ô canh lề 36×36 CSS px trước khi scale toàn thiệp; tỷ lệ render từng PNG được cân theo diện tích nét nhìn thấy để lịch, ghim, đồng hồ và điện thoại trông đồng đều mà không làm xê dịch chữ. Ảnh nguồn chưa nghiệm thu native 24×24; chưa push/deploy.

## Dữ liệu và cách hiển thị

- Mỗi profile có mảng `contacts` riêng trong `event.json`, mỗi phần tử gồm `name` và `phone`. Số lưu dạng chuỗi để giữ số 0 đầu hoặc tiền tố quốc tế. Không suy ra số từ tên, URL hay profile khác.
- Tên hội trường và địa chỉ ở cùng khối địa điểm; ngắt dòng ngay trước địa chỉ bên trong phần tử đó, không tạo dòng chi tiết hay khung riêng. Tâm icon ghim căn giữa theo dòng đầu “Địa điểm”, không căn theo toàn bộ khối chữ nhiều dòng. Tên hội trường mở ảnh `INV-08-MAP` trong hộp thoại; địa chỉ mở `googleMapsUrl` trong tab mới. Cả hai link dùng chung icon mở liên kết; không hiển thị link “Bản đồ Cơ sở 1” thành dòng riêng.
- Với profile chỉ có một buổi, dòng địa điểm và liên hệ nằm trong khung buổi đó, canh trái cùng các dòng icon phía trên.
- Với nhiều buổi có cùng địa điểm, địa chỉ và URL bản đồ, chỉ giữ ngày/giờ trong từng khung buổi; đưa địa điểm và liên hệ chung ra một khu vực ngay dưới các khung, canh trái. Nếu thông tin địa điểm khác nhau giữa các buổi, vẫn hiển thị riêng trong từng khung; danh sách liên hệ chung chỉ xuất hiện một lần dưới khung cuối.
- Mẫu liên hệ: `Liên hệ khi tới: {tên}: {số} · {tên}: {số}`. Mỗi số hiển thị bằng HTML và là liên kết `tel:` từ chính số đã cung cấp; chỉ loại khoảng trắng/dấu phân cách hợp lệ khi tạo URI, không tự đổi mã quốc gia.
- Không có số hợp lệ thì bỏ cả dòng điện thoại, không để icon hoặc nhãn rỗng. `contactUrl` hiện có là trường riêng cho liên kết liên hệ khác, không đổi nghĩa thành số điện thoại.
- Nhãn giao diện nằm trong `ui.vi.json` của từng profile; renderer không chứa tên hay số cụ thể.
- Đồng hồ đặt trước dòng `Thời gian`, dùng cùng `.detail-line` và `.detail-icon` như lịch/địa điểm. Giữ nguyên giờ bắt đầu/kết thúc từ dữ liệu; không khôi phục dòng giờ đón khách đã bỏ.
- Điện thoại đặt trước dòng liên hệ. Icon là trang trí (`alt=""`), liên kết có tên truy cập rõ và vùng bấm phù hợp trên mobile.
- Mũ tốt nghiệp ở đầu thiệp hiển thị 50×50 CSS px trước khi toàn card tự scale theo viewport. Icon mở liên kết dùng chung cho tên hội trường và địa chỉ, cỡ 1.1em với nét 1.75px để nhận ra được khi card thu nhỏ.

## Asset và tích hợp

1. Hai PNG đã được nhận và lưu theo đường dẫn trong prompts/README.md; còn chờ kiểm tra nét ở kích thước native.
2. Ảnh bản đồ nội bộ `hcmut-map.jpg` nằm tại `public/assets/invitation/hcmut-map.jpg`; `INV-08-MAP` trong manifest của cả hai profile trỏ tới ảnh này.
3. Thêm `INV-06-SOURCE` và `INV-07-SOURCE` vào `assets.json` của cả hai profile, trỏ tới bộ icon chung. Không khai báo đường dẫn ảnh trong renderer.
4. Đã nhận số liên hệ và cập nhật mảng contacts cùng renderer chung. Profile chưa có số vẫn chạy bình thường.
5. Kiểm tra cả Huy và Lina: dòng giờ đúng, liên hệ xuất hiện một lần, link gọi đúng số, không lỗi khi thiếu số/ảnh, không tràn dòng. Kiểm tra lại fit toàn bộ thiệp trên mobile vì thêm liên hệ có thể làm chữ nhỏ hơn khi card tự scale.
6. Chạy test/build hai profile và kiểm tra giao diện trước khi đề nghị phát hành.

## Checklist

- [x] Chuẩn bị prompt đồng hồ và điện thoại.
- [x] Nhận PNG đồng hồ, xác minh alpha và tích hợp dòng giờ cho hai profile.
- [x] Nhận PNG điện thoại, kiểm tra alpha ngoài và lưu `public/assets/invitation/phone_icon_source.png`.
- [x] Nhận và thêm hai số liên hệ vào từng profile, giữ số dưới dạng chuỗi.
- [x] Tích hợp mảng contacts, manifest và renderer; từng số là link gọi riêng.
- [ ] Kiểm tra liên kết gọi và fit thiệp trên desktop/mobile cho hai profile.
# Dòng liên hệ trong thiệp một lễ

Icon điện thoại căn tâm theo line-height dòng đầu, dùng margin-top = (1lh - 36px) / 2. Không căn giữa toàn khối nhiều dòng; áp dụng cả Huy/Lina và PNG.

Khoảng cách địa điểm → liên hệ cộng max(0px, 36px - 1lh) vào margin chuẩn của hàng, bù phần chiều cao chữ thấp hơn ô icon. Giữ khoảng cách giữa hai số như cũ.

Nhãn ở cột trái, danh sách liên hệ ở cột phải; không dùng chiều rộng tối thiểu 220px làm cả danh sách xuống dưới nhãn. Số đầu ngang nhãn; số tiếp theo xuống dòng sát bên dưới, thẳng lề số đầu. Giữ mỗi cặp tên/số liền nhau và không thay nội dung liên hệ.
