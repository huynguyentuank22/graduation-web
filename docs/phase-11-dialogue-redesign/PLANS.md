# Phase 11 — Thiết kế lại khung hội thoại

Ngày khởi tạo: 14/11/2026. Nền tảng dialogue đã triển khai; điều chỉnh neo cụm trả lời ngày 16/11/2026 được chủ thiệp giao kiểm tra và push sau khi đạt. Kết quả đợt này xem RESULTS-ANSWER-ANCHOR.md.
Nguồn: SPEC.md, SPEC-v2.md, ảnh tham chiếu người dùng gửi. Mốc trước thay đổi lớn: commit `6425e54`.

## 1. Mục tiêu và phạm vi

Tạo cảm giác hộp thoại RPG theo bố cục tham chiếu: văn bản bên trái, chân dung trong ô riêng bên phải, tên ở dưới chân dung; khung gỗ/parchment và các dòng lựa chọn đơn giản. Dùng ảnh và UI riêng đang có, không lấy UI/portrait từ game.

Áp dụng chung Huy/Lina qua code hiện tại. Giữ nguyên nội dung, 41 node, ID, tám tổ hợp cố định, ba bank, Jev và fallback, ngày giờ và thiệp cuối. Không gộp triển khai xưng hô theo người nhận: JSON/Excel xưng hô vẫn là bản chuẩn bị.

## 2. Chẩn đoán trước khi thiết kế lại

- Portrait bên trái nằm trong vùng tự co theo nội dung; nameplate ở trên câu nói thay vì nằm cùng chân dung.
- Hai option là nút có viền riêng; ô nhập và chú thích làm panel cao và giống biểu mẫu web.
- CSS dialogue hiện có nhiều lớp override flex/grid/mobile, dễ xung đột khi thêm override mới.
- Kích thước asset AI lớn và khoảng trong suốt không đồng nhất; chỉ tăng width không đảm bảo khuôn mặt có cùng kích thước nhìn thấy.
- Ảnh tham chiếu là màn ngang, không thể giữ nguyên tỷ lệ khi chuyển sang điện thoại dọc.

## 3. Bố cục đề xuất

### Desktop từ 900px

- Panel neo gần đáy, căn giữa; chiều rộng dự kiến min(1120px, viewport trừ lề 24–32px), không tràn ngang.
- Grid hai cột: text linh hoạt, nhân vật clamp(220px,25vw,280px); thu gọn portrait để không làm bên trái dư khoảng trống. Nền nhân vật và vách ngăn stretch bằng chiều cao cột chữ, không ép toàn cột thành 1:1. Chỉ ô portrait giữ vuông; portrait và tên căn giữa theo chiều dọc để không lộ vùng nền thừa dưới vách ngăn.
- Cột trái: nội dung trên, vùng trả lời ngay dưới; không dùng space-between để đẩy hai vùng cách xa.
- Cột phải: ô chân dung vuông, viền và nền parchment riêng; nameplate ngay bên dưới. Portrait contain, không méo, không cắt mũ/tua.
- Chữ 22–26px, line-height 1.45. Portrait nằm trong ô vuông, chiếm hàng chính của vùng nhân vật; hàng bảng tên có tỷ lệ 5:1, padding ngoài 10px và gap 8px. Không cắt mũ/tua để phóng mặt.
- Khung dùng chung một chiều cao theo viewport, đo từ node dialogue/choice cao nhất của profile trước khi hiển thị node đầu tiên. Khung không co lại sau khi người dùng chọn; input tự nhập đã nằm trong phép đo của choice.

### Tablet 600–899px và điện thoại ngang

- Giữ text trái / portrait phải; cột phải 200px, nền nhân vật cao bằng cột chữ, portrait vuông. Màn ngang thấp <=500px dùng cột phải 190px để giảm chiều cao.
- Ưu tiên chiều cao thực tế của viewport, không chỉ breakpoint chiều rộng; lề nhỏ, option tối thiểu 44px.

### Mobile dưới 600px

- Không giữ cột chân dung chiếm 1/4 chiều ngang: vùng chữ sẽ quá hẹp.
- Header gọn: portrait 88–112px và tên bên cạnh; nội dung, option, ô nhập toàn chiều rộng ở dưới.
- Dùng chung mood/portrait với desktop; không đổi về portrait lớn nằm trên tạo khoảng trống dài.
- Font dự kiến 18–20px, không giảm dưới 18px chỉ để nhét hết vào màn hình.
- Khi bàn phím mở, panel cho phép cuộn trong trường hợp cần, ô đang nhập và nút Gửi phải tiếp cận được. Không áp dụng quy tắc thiệp cuối không cuộn sang form hội thoại.

## 4. Tương tác

### Khi nhân vật nói

- Giữ scene nền, toolbar, khung hội thoại, portrait và nameplate trong DOM khi đổi node; chỉ cập nhật nội dung cột thoại để tránh nhấp toàn màn hình.
- Giữ typewriter theo grapheme để không tách dấu tiếng Việt.
- Bấm vùng văn bản hoặc Enter/Space: đang gõ thì hiện hết câu; đã hiện hết thì đi next đối với dialogue thường.
- Chevron neo cố định ở góc dưới bên phải vùng chữ giữa các bước, thay nút Tiếp tục lớn. Chỉ một điều khiển tiếp tục chính, có accessible name, hit target >=44px dù icon nhỏ.
- Không cho click vùng portrait, link, option hoặc input nổi bọt thành advance.
- Với choice, chỉ cho chọn sau khi câu hỏi chạy chữ xong; khi hoàn tất thì hiện tất cả option cùng lúc. Vẫn giữ chỗ cho menu trong lúc chờ để khung không nhảy. Nhấn Enter/Space hoặc bấm vào câu hỏi sẽ hoàn tất dòng và hiện menu ngay; bật reduced motion cũng hiện ngay. Click nền không tự bỏ qua câu hỏi.

### Khi đến lựa chọn

- Giữ đúng hai lựa chọn soạn sẵn và một ô tự nhập + Gửi ngay tại chỗ.
- Hai lựa chọn là dòng menu có nền gỗ và viền nổi vuông bằng CSS theo bổ sung ngày 14/11; sáng trên/trái, bóng tối dưới/phải, nhấn lún 2px; cursor vàng ở trái, nền sáng hơn khi hover/focus. Focus bàn phím và trạng thái chạm phải rõ.
- Không hover cũng nhìn ra vùng có thể chọn; padding và khoảng cách đủ phân biệt các dòng.
- Ô nhập dùng cùng bảng màu và đường viền nhẹ, Gửi gọn; không đổi thành mục mở modal hoặc màn khác.
- Bỏ câu chú thích dưới input theo yêu cầu mới. Giữ label accessible, validation và trạng thái đang gửi.
- Giữ Enter gửi, chống double-submit, pending disable, skip/replay abort và bỏ kết quả muộn. Arrow key chỉ di chuyển giữa option; không chặn thao tác chỉnh con trỏ trong input.

## 5. Art, màu và font

- Dùng lại campus, các portrait và UI hiện có trước; **không cần gen ảnh mới cho bản đầu**.
- Parchment ấm hơn hiện tại vừa phải, viền gỗ rõ sáng/tối; giữ plum làm mực/outline. Không ép bão hòa cam như ảnh nếu lệch campus/portrait.
- Giữ DeArPix ở vòng đầu để đánh giá layout độc lập; chỉ xét đổi font sau nếu tiếng Việt hoặc độ đọc không đạt.
- Prototype vẫn dùng khung portrait CSS và nameplate cũ. Đợt art hiện tại chỉ bổ sung nền khung nhân vật 1:1, viền portrait 1:1 và nameplate 5:1; đo slice sau khi nhận ảnh, không kéo méo.
- Dùng image-rendering pixelated cho ảnh; không phóng toàn panel bằng transform vì chữ sẽ khó đọc. Không hứa font trình duyệt có pixel nguyên tuyệt đối ở mọi DPR.
- Nếu khoảng trong suốt làm nhân vật quá nhỏ, cho phép dữ liệu presentation riêng theo profile (scale/offset được giới hạn), không hardcode tên Huy/Lina trong CSS. Chỉ thêm khi đo ảnh cho thấy cần.

## 6. Trình tự triển khai

### A — Prototype và duyệt bố cục

1. Tạo nhánh từ mốc đã lưu, kiểm tra working tree; không ghi đè chỉnh sửa đang có.
2. Mock bằng dữ liệu thật: dialogue ngắn, câu lịch dài, choice, input pending/error; cả Huy và Lina.
3. Preview desktop 1440×900, laptop 1366×768 và mobile 390×844; so sánh với ảnh tham chiếu.
4. Chốt vị trí portrait, tỷ lệ cột, màu và menu trước khi thay renderer chính. Chưa phát hành production ở bước này.

### B — Renderer và skin

1. Tách vùng text/actions và vùng portrait/nameplate trong src/main.js; vẫn dùng node.speakerId và data profile.
2. Gom CSS dialogue hiện tại thành một cụm có token kích thước, xóa override dialogue cũ bị thay thế; không viết thêm lớp override chồng tiếp.
3. Tạo nameplate/portrait frame, menu và continue indicator mới; giữ semantic button/input và focus.
4. Tách trạng thái typing/choice/pending/error, không sửa engine hoặc ngân hàng phản hồi để phục vụ layout.

### C — Responsive và tương tác

1. Triển khai desktop, tablet, mobile dọc/ngang, safe area và bàn phím ảo; app và scene dùng cùng chiều cao viewport động để tránh lộ nền trống dưới khung mobile.
2. Kiểm tra câu dài: panel tăng hợp lý trong vùng còn lại; nếu không đủ thì cho cuộn nội dung. Không thêm node/chia câu ở dữ liệu chỉ vì màn nhỏ.
3. Kiểm tra font load chậm, ảnh thiếu/mood fallback, reduced motion, zoom 200%.

### D — Xác minh và bàn giao

1. Chạy test Node hiện có; bổ sung UI test cho click-to-complete, chevron advance một lần, choice không tự advance, menu focus và input Enter.
2. Chạy hai profile ở 320×568, 390×844, 768×1024, 844×390, 1366×768, 1440×900; không bắt mọi viewport có bố cục desktop.
3. Kiểm tra đi đủ các nhánh cố định, custom allowlist/fallback, timeout và skip lúc pending; không cần gọi Jev thật lặp lại cho từng viewport.
4. Kiểm tra reveal và thiệp cuối còn giữ nền campus tối, fit viewport và đúng thông tin mỗi profile.
5. Cập nhật trực tiếp SPEC-v2 mục UI, phase rules, hướng dẫn và bằng chứng; xóa ảnh kiểm tra tạm sau khi dùng.
6. Tạo preview Vercel để duyệt; production chỉ phát hành khi được giao. Không tự push main vì cả hai website sẽ deploy.

## 7. Tiêu chí hoàn thành

- Desktop nhận ra bố cục tham chiếu: chữ trái, portrait khung phải, tên ở dưới.
- Không còn nút Continue lớn chiếm diện tích; chevron dễ tìm và hoạt động bằng chuột/bàn phím.
- Choice có hai dòng cố định + ô tự nhập ngay trong panel, không hiện Continue thay cho chọn câu trả lời.
- Cụm option/input neo đáy vùng chữ, giữ padding đáy; khoảng trống dư nằm giữa câu và lựa chọn theo yêu cầu mới. Panel không nhảy khi câu ngắn/dài, ảnh hoặc font vừa tải; câu và lựa chọn không chồng nhau.
- Không cắt mũ/tua/portrait, không méo mặt, không vỡ chữ tiếng Việt.
- Mobile không tràn ngang; bàn phím không làm mất đường gửi/skip; focus rõ và vùng chạm >=44px.
- Huy/Lina dùng chung renderer; dữ liệu và domain độc lập; graph, Jev, lịch, thiệp cuối không hồi quy.

## 8. Hướng đã chọn cho prototype

Đề xuất mặc định: portrait **bên phải trên desktop**, mobile dùng header nhỏ; menu nằm **trong cùng panel**; giữ DeArPix và art hiện có; giữ input trực tiếp; chỉ thêm khung portrait bằng CSS ở vòng đầu. Đây là phương án ít phụ thuộc art mới và giữ các quyết định UX đã chốt. Nếu muốn tách lựa chọn thành popup như một số màn trong game, cần duyệt lại vì khác yêu cầu nhập ngay tại chỗ hiện tại.

## 9. Đợt art bổ sung hiện tại

Chỉ giữ prompts/DLG-01-CHARACTER-PANEL.txt, DLG-02-PORTRAIT-FRAME.txt, DLG-03-NAMEPLATE.txt và README. Đã bỏ prompt khung thoại ngoài cùng normal/hover/pressed option vì không cần gen lại. Mục tiêu hình tự nhiên đồng bộ, không giống game 100%; giữ tỷ lệ thiết kế 1:1 / 1:1 / 5:1, không ép AI xuất native 64x64. Đích hậu kỳ lần lượt 96x96, 80x80, 100x20. Nền panel là gỗ đặc, lòng portrait và nameplate đặc; alpha chỉ bên ngoài. Chưa có asset mới được duyệt hoặc gắn vào code.

### Chiều cao khung hội thoại ổn định (bổ sung 15/11)

Trước lần render đầu tiên, đo các node dialogue và choice đang hiển thị bằng CSS thật của profile; đặt min-height chung theo node cao nhất và đo lại khi viewport đổi. Input node chỉ dùng định tuyến; form tự nhập nằm inline trong choice. Nhờ vậy khung không co sau khi chọn option; nếu nội dung runtime cao hơn, khung vẫn được phép nở để không cắt chữ. Ở layout hai cột, cột nhân vật không ép chiều cao; portrait tự co theo chiều cao còn lại (container height trừ bảng tên 36px và gap 8px), giữ vuông và contain toàn ảnh. Bảng tên không kéo cao theo chiều rộng. Mobile bỏ containment và giữ header 96px; nameplate dành chỗ theo kích thước portrait mới và gap 14px. Khi chuyển node, giữ nguyên scene/nền, thanh bỏ qua, khung thoại và panel portrait; chỉ thay nội dung dialogue. Scene chỉ đổi khi chuyển sang thiệp cuối hoặc quay lại hội thoại. Không dùng scale transform cho chữ hoặc giảm vùng chạm để nhét layout.

Skin Phase 11: desktop chỉ hiển thị phần vân gỗ giữa của DLG-01 (background 180%, không kéo nguyên viền vuông thành cột); bỏ lớp viền lồng thừa. Portrait padding cố định 12px (mobile 8px) để không thu nhỏ nhân vật theo phần trăm cột. Mobile dùng nền tan phẳng, không kéo panel gỗ vuông thành banner; bảng tên flex riêng tối đa 180px, không kế thừa flex-basis 36px của desktop.
