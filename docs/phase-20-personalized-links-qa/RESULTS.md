# Kết quả cá nhân hóa — 15/11/2026

## Cập nhật lời chào và workbook sau bàn giao

Rà soát tiếp theo phát hiện `invite_intro_2` có trên runtime nhưng I22 mới chỉ có ID: lịch được sinh từ event.json nên lần sync trước chưa đầy đủ. Đã bổ sung lịch cụ thể riêng Huy/Lina và đường đi `invite_intro_2 → invite_question` trong I22 cả ba sheet. Đã làm mới `Tat ca node` và `Duong noi` thành bảng review sáu biến thể, có filter/freeze header, wrap text và nội dung lịch đã resolve ngày; vẫn giữ token xưng hô để không gắn với một người nhận tùy ý. `Cay hoi thoai` tiếp tục là sheet cũ không dùng làm nguồn.

`python -B -X utf8 scripts/verify-dialogue-workbook.py`: đối chiếu 312 node, option và fixed edges của sáu graph với workbook, kiểm tra lịch đứng trước câu hỏi mời. `npm test`: 35/35 pass, bổ sung assertion thứ tự schedule → invite_question và Huy hai lễ/Lina một lễ. Sửa bốn sheet nguồn, hai sheet reference và thêm style wrap trong styles.xml; các phần XLSM khác giữ nguyên. Chưa kiểm tra hiển thị bằng Excel desktop.

Theo yêu cầu tiếp theo, lời chào dùng `recipient.name` từ cột C; friend/junior “Hello {tên}!”, senior “Em chào {tên}.”. Đại từ sau lời chào giữ vai quan hệ. Default vẫn “Hello bạn!”. Workbook được sửa có chủ đích ở bốn sheet nguồn: placeholder tên, junior D36–D37/D54–D56, ID E22, cặp công thức F/G bị đảo và ghi chú/ví dụ người nhận. Các phần XLSM ngoài bốn worksheet giữ byte-for-byte, không chạy VBA. Báo cáo import có checksum mới; checksum trong phần kiểm kê cũ bên dưới là bằng chứng lịch sử trước lần sửa này.

Đã triển khai local phase 18–20 theo lệnh bắt đầu triển khai của chủ thiệp. Chưa push/deploy hoặc gửi link cho khách.

## Dữ liệu và quyết định

- Import chỉ đọc workbook, không chạy VBA hoặc ghi Excel. Checksum lần import: `423b5ccd59b62654ebb9a7a4f2b1aa27d2f5b58985dfacd037f36986d7f24aa9`. Khác checksum lần khảo sát docs trước; kết quả hiện tại theo bản workbook mới này.
- Sáu template: hai profile × friend/senior/junior. Default dùng friend mới; mã sai/rỗng/lặp/khác profile dùng friend với tui/bạn.
- Registry có 122 dòng: Huy 58, Lina 64. Công thức tham chiếu được tính từ ô nguồn, không dùng cache cũ. Trim khoảng trắng; không tự phân nhóm lại.
- Sửa alias ID nguồn `rad_congrats` thành `grad_congrats`. Junior D54–D56 dùng vai khách tự xưng; D8 vẫn gọi người mời. Senior End bỏ annotation/ngoặc kép và resolve đại từ người mời. End gộp được tách theo dấu mũi tên thành các node hướng dẫn.
- Mood `warm → neutral`, `excited → happy`; giữ các mood đã có ảnh. Không tạo ảnh mới.
- Chi tiết nguồn ô/node và sai khác: [import-report.json](../phase-18-recipient-dialogue-data/import-report.json).

## Bằng chứng

- `npm test`: 34/34 pass. Có test công thức direct/shared với cache sai, sáu graph, từng bank reply/fallback/override, ba nhánh RSVP, token theo vai, API và cách ly progress.
- `npm run test:personalization`: sáu tổ hợp pass qua server thật và browser với registry ẩn danh: chọn context, lời thoại, đi hết graph, khung cố định, reload, Home và quickView. Query không hợp lệ fallback; đường dẫn registry trả 404.
- `npm run test:ui`: Huy và Lina pass sáu viewport 1440×900, 1366×768, 390×844, 320×568, 844×390, 390×1000; gồm khung thoại, chevron, toolbar, contacts, nền phủ viewport, keyboard, reduced motion, animation và hủy request.
- Build riêng Huy và Lina thành công. `node scripts/verify-recipient-data.mjs` kiểm tra đủ 122 context thật và static output của cả hai profile; registry nằm ngoài static output.
- Xuất 122 URL vào `private/recipient-links-huy.csv` và `private/recipient-links-lina.csv` cùng bản JSON. Domain do chủ thiệp xác nhận: `https://grad.huynguyentuan.id.vn`, `https://grad.myvanvotran.id.vn`. Đây là bảng chuẩn bị gửi, không phải danh sách đã gửi hay xác nhận RSVP.

## Giới hạn còn lại

### Sửa lỗi xưng hô sau rà soát

Đã sửa cặp friend đối ứng bị đảo hoàn toàn trong F/G (tui/tao/tôi/mình/tớ với bạn/ông/bà/mày/cậu), giữ nguyên vai con/mẹ và senior/junior. Junior D36–D37 trước thiệp cũng dùng `recipient.self`, tương tự D54–D56. Token đại từ đầu câu được viết hoa ở runtime và friend default xuất sẵn; giữa câu giữ nguyên. Ví dụ khách xưng tao: “Chốt kèo luôn, tao sẽ đến!” và “Để tao xem thiệp trước nha!”. Revision importer tăng để checkpoint cũ không phục hồi copy sai.

`npm test`: 35/35 pass, thêm regression cho cặp đảo, vai theo nhóm, viết hoa đầu câu/sau dấu câu, giữ chữ thường giữa câu và cả hai option trước thiệp. Workbook không bị ghi lại.

Chưa kiểm tra điện thoại thật/screen reader. Chưa kiểm tra provider JEV live; regression dùng adapter/fallback và bank IDs. Production cần cấu hình registry server trước khi các link cá nhân hóa có hiệu lực. Chưa deploy, không khẳng định các URL production đang cá nhân hóa.

Khung được đo theo lời dài nhất trong biến thể đang chọn, ở đúng chiều rộng thực tế; giữ chiều cao khi đổi node. Khi đổi kích thước màn hình sẽ đo lại. Không cắt copy hoặc giảm font riêng cho Lina.

Xem [OPERATIONS.md](OPERATIONS.md) để cập nhật dữ liệu và cấu hình production.
