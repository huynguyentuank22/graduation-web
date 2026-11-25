# SPEC V3 — Graduation Web: Thiệp mời không còn là điểm kết thúc

> **Ngày đặc tả:** 15/11/2026  
> **Repository:** `huynguyentuank22/graduation-web` (nhánh `main`, đối chiếu trực tiếp ngày 15/11/2026)  
> **Trạng thái:** Đã được giao triển khai local ngày 15/11/2026; kết quả và giới hạn nghiệm thu tại [phase 17](phase-17-v3-integration-qa/RESULTS.md). Chưa push/deploy.  
> **Tính kế thừa:** Đọc `AGENTS.md`, `docs/AGENTS.md`, `docs/SPEC.md`, `docs/SPEC-v2.md` và các phase liên quan trước khi thực hiện. V3 thay thế các quy tắc V1/V2 mâu thuẫn về **skip, kết thúc sau khi mở thiệp, nút cuối thiệp, điều hướng và vòng đời người xem**. Những phần không mâu thuẫn (dữ liệu lễ, tạo thiệp, character/portrait, JEV, lựa chọn trước thiệp, responsive) được giữ nguyên.

## 0. Tóm tắt quyết định đã chốt

1. **Lần trải nghiệm đầu:** không hiển thị nút **Bỏ qua hội thoại**. Người xem đi theo graph hội thoại đầu, mở phong thư và xem thiệp; URL/hash hoặc thao tác điều hướng không được dùng để vượt qua ràng buộc UI này.
2. **Thiệp lần đầu:** loại bỏ nút **Xem lại hội thoại**; thay bằng **Tiếp tục**.
3. **Bấm Tiếp tục trên thiệp:** thiệp đóng/thu lại bằng hiệu ứng pixel ngắn vào icon Thiệp mời; chuyển đến khung cảnh hội thoại trên nền campus. Thanh công cụ góc **trên bên phải** có đúng ba icon theo thứ tự **Home, Thiệp mời, Bãi giữ xe**.
4. **Hội thoại sau thiệp:** người mời hỏi người xem có đến chụp ảnh kỷ niệm không. Hiện **3 lựa chọn cố định** `Có`, `Phân vân`, `Không`, **không có ô Tự nhập và không gọi JEV** ở điểm hỏi này.
5. **Phản hồi riêng cho mỗi lựa chọn**, sau đó hội tụ tại chuỗi node hướng dẫn chức năng của 3 icon và câu cảm ơn cuối.
6. Chỉ sau khi thực sự tới **node kết thúc của toàn bộ V3**, đánh dấu `experienceCompleted = true`. Home phát lại từ đầu, không có nút Bỏ qua. Icon Thiệp tại đoạn trước thiệp mở nút Tiếp tục để chuyển tới postInvitationStartNodeId; tại đoạn xác nhận/sau thiệp mở nút Đóng thiệp để về đúng node.
7. Từng lời thoại, option, mood, next ID, nhóm xưng hô và nội dung hướng dẫn đều ở **data**. Người chỉnh kịch bản được thêm, bớt, đổi thứ tự node mà không phải sửa `main.js` hay phụ thuộc số slide cố định.
8. Cùng một frontend áp dụng cho **Huy** và **Lina**. Dữ liệu profile, số buổi lễ, nội dung thiệp, nhân vật và xưng hô giữ riêng.
9. **Chưa ghi RSVP chính thức về backend.** Các lựa chọn hiện tại là câu trả lời tương tác trên máy người xem; nếu muốn ban tổ chức theo dõi ai đã xác nhận, đó là chức năng backend riêng cần thiết kế tiếp. Không hiển thị hay khẳng định “đã gửi xác nhận cho người mời” khi chưa có API ghi nhận.
10. Chủ thiệp đã cung cấp năm điểm giữ xe: hai bãi tại HCMUT Cổng 1, HCMUT Cổng 3, 332 Tô Hiến Thành và Khách sạn Athena. Dữ liệu profile ở `profiles/*/parking.vi.json`; panel bãi xe hiển thị sơ đồ campus ở đầu danh sách, bấm vào ảnh mở sơ đồ lớn để phóng to, và sắp các bãi theo khoảng cách tới Hội trường A5 từ gần đến xa; bãi chưa có khoảng cách ở cuối. Khoảng cách lấy từ `distanceToA5Meters` do chủ thiệp cung cấp; dưới 1.000 m hiển thị mét, từ 1.000 m hiển thị km. Giờ/giá hiển thị tham khảo, giá bãi 332 chưa có thông tin. Athena: 280 Tô Hiến Thành, Cư xá Bắc Hải, Hòa Hưng, Hồ Chí Minh, Vietnam; xe máy, 24/24, 5.000 đ, đi bộ xa hơn; giữ link Maps chủ thiệp cung cấp. Không tự bổ sung địa điểm hoặc khẳng định đã xác minh độc lập.

---

## 1. Các bằng chứng từ repo hiện tại và thay đổi bắt buộc

| Khu vực | Hiện trạng đã kiểm tra | Thay đổi V3 |
|---|---|---|
| `src/dialogue/engine.js` | Node `invitation` là terminal; `advance()` chỉ xử lý `dialogue` và `reveal`; `skip()` không kiểm tra quyền | Thêm lộ trình `invitation -> postInvitationStartNodeId -> ... -> completionNodeId`, đồng thời chặn skip qua application controller/state |
| `src/dialogue/validate.js` | Types: `dialogue`, `choice`, `reveal`, `invitation`, `input`; kiểm tra đường đến thiệp | Mở rộng validator cho **toàn hành trình đến completion** và phân biệt milestone invitation với điểm kết thúc |
| `src/main.js` | Luôn render nút bỏ qua; thiệp kết thúc với nút `ui.replay` | Ẩn skip lần đầu; thiệp có nút Continue; 3 icon toolbar; ghép tiếp hội thoại mới; panel parking |
| `src/main.js` | `#invitation` được dùng làm `initialNodeId` và `hashchange` có thể gọi `showInvitation()` | Không cho hash bypass lần đầu; chuẩn hóa router và trạng thái hợp lệ, tránh hash là nguồn cấp quyền |
| `src/main.js` | `renderInvitation()` xóa scene, hiển thị thiệp full-screen và có sơ đồ trường/Google Maps | Giữ renderer thiệp và các link; bổ sung mode `story` và `quickView`, animation đóng và quay lại đúng chỗ |
| `profiles/huy/conversation.vi.json` | 3 choice trước thiệp, reveal `envelope`, invitation `invitation`; file thuộc 41 node | Giữ node cũ; thêm nhánh sau thiệp và metadata milestone |
| `profiles/lina/conversation.vi.json` | Cùng cấu trúc, nhưng chỉ có một lễ cấp Khoa | Áp dụng nhánh V3 tương ứng **Lina**, không sao chép ngày/số lễ của Huy |
| `profiles/*/recipients.vi.json` | Có dữ liệu cách xưng hô mẫu nhưng **chưa nối vào ứng dụng** | Cho phép nội dung V3 dùng token xưng hô; kết nối dữ liệu có kiểm soát hoặc fallback theo profile |
| `scripts/build.mjs` | Copy `profile`, `event`, `characters`, `assets`, `ui`, `conversation`, `response-bank` | Nếu thêm `navigation.vi.json`, `parking.vi.json` hoặc runtime recipients thì phải copy vào `dist/src/data` cho cả hai profile |
| `public/assets/` | Đã có phong thư, khung UI, portrait và icon thiệp | Tận dụng; bổ sung **Home** và **Parking** (source draft), không bắt buộc tạo lại bộ UI |

**Phát hiện về nội dung:** V2 đã hỏi “Bạn ghé chung vui với tui được không nè?” trước khi mở thiệp. V3 lại hỏi xác nhận sau khi xem thiệp. Không xóa câu V2 một cách âm thầm. Đề nghị coi câu đầu là **ý định sơ bộ** và câu sau là **lựa chọn hiện tại có giá trị tham chiếu cao hơn**. Nội dung có thể chỉnh sau để bớt cảm giác hỏi lặp, mà không phải thay luồng.

---

## 2. User journey chuẩn

```mermaid
flowchart TD
  A[Truy cập lần đầu] --> B[Hội thoại V2 đầu]
  B --> C[Phong thư: Mở thiệp mời]
  C --> D[Thiệp mời hiển thị]
  D -->|Tiếp tục| E[Thu thiệp vào icon và hiện toolbar 3 icon]
  E --> F[Hỏi khả năng tham dự sau thiệp]
  F --> G{3 lựa chọn cố định}
  G -->|Có| H[Phản hồi vui mừng]
  G -->|Phân vân| I[Phản hồi kiên nhẫn]
  G -->|Không| J[Phản hồi cảm thông]
  H --> K[Giải thích Home / Thiệp / Giữ xe]
  I --> K
  J --> K
  K --> L[Lời cảm ơn và node hoàn tất]
  L --> M[Đánh dấu experienceCompleted]
  M -->|Home| N[Phát lại từ đầu]
  N -->|Icon Thiệp mời: xem nhanh| O
  E -->|Icon Thiệp mời| O[Xem nhanh thiệp]
  O -->|Đóng / Tiếp tục| E
  E -->|Icon Bãi xe| P[Panel danh sách bãi xe]
  P -->|Đóng| E
```

### 2.1. Các phase ứng dụng độc lập

- `pre_dialogue`: từ `startNodeId` đến trước reveal/thiệp.
- `envelope`: animation mở phong thư trước thiệp.
- `invitation_story`: thiệp xuất hiện như một phần *tiến trình cốt truyện*. Nút chính là `Tiếp tục`.
- `post_dialogue`: màn hình RPG và 3 icon; tiếp tục graph sau thiệp, bao gồm RSVP, hướng dẫn và kết.
- `completed`: node kết thúc đã được người xem đi tới. Toolbar vẫn hiển thị, người xem xem lại thiệp, bãi xe hoặc phát lại bằng Home.
- `invitation_quick_view`: **lớp xem lại thiệp** mở từ icon trong toolbar, trả về đúng phase/node đã mở, không tự chuyển graph.
- `parking_view`: lớp thông tin bãi xe, không làm mất node hội thoại hiện tại.

`invitation_story` và `invitation_quick_view` có thể cùng dùng một component render thiệp, nhưng **tuyệt đối không dùng cùng ý nghĩa nút Continue**:

| Nguồn mở thiệp | Nút trên thiệp | Sau khi bấm |
|---|---|---|
| Lần đầu qua phong thư | Tiếp tục | Đóng thiệp -> `postInvitationStartNodeId` |
| Replay đi lại graph tới phong thư/thiệp | Tiếp tục | Đóng thiệp -> `postInvitationStartNodeId` để có thể chọn lại RSVP |
| Icon Thiệp tại đoạn trước thiệp | Tiếp tục | Thu/bay thiệp -> invitation -> postInvitationStartNodeId, giữ lịch sử và cùng phiên; không tự trả lời RSVP |
| Icon Thiệp tại đoạn xác nhận/sau thiệp | Đóng thiệp | Về đúng node, mood và lựa chọn trước khi mở |
| Icon Thiệp tại màn hoàn tất | Đóng thiệp | Về màn hoàn tất, giữ toolbar |

### 2.2. Thanh công cụ sau khi thu thiệp

Vị trí: góc **trên cùng bên phải** (sử dụng `safe-area-inset-top/right` trên thiết bị hỗ trợ), theo thứ tự ngang:

| Thứ tự | Icon | Chức năng | Điều kiện |
|---|---|---|---|
| 1 | Home | Phát lại graph từ node mở đầu | Hiện sau khi người xem lần đầu bấm Continue trên thiệp |
| 2 | Thiệp mời | Mở nhanh thiệp hiện tại | Hiện sau khi bấm Continue trên thiệp; không điều hướng node |
| 3 | Bãi giữ xe | Mở bảng danh sách gợi ý bãi xe | Hiện sau khi bấm Continue trên thiệp; dữ liệu có thể đang trống |

Toolbar giữ nguyên vị trí, không xáo trộn thứ tự hay di chuyển theo chiều cao dialogue. Trên mobile không được chèn vào vùng chữ hoặc phủ portrait. Icon phải có `aria-label`, `title`, focus state và vùng chạm ít nhất 44×44 CSS px dù hình pixel nhỏ.

### 2.3. Điều hướng replay (cập nhật theo chủ thiệp 15/11/2026)

- Bỏ nút Bỏ qua ở mọi phase, kể cả replay sau completion.
- Home phát lại từ đầu, giữ toolbar đã mở sau story Continue đầu tiên.
- Icon Thiệp mời mở ngay trong replay; trước thiệp có Tiếp tục để tới phần xác nhận, từ phần xác nhận trở đi có Đóng thiệp để về đúng node. Escape đóng về node gốc ở cả hai trường hợp.
- Không dùng hash/query để nhảy qua graph lần đầu. Completion tiếp tục phục vụ lưu tiến trình và màn kết, không tạo nút Bỏ qua.
- Toolbar chỉ hiện icon; giữ aria-label/title, focus state và vùng chạm tối thiểu 44×44. Chữ dự phòng chỉ hiện khi ảnh không tải được.
- Ba nút là ô vuông 44×44px, hình nhìn thấy có cạnh dài 36px và canh giữa. Crop metadata trong ui.vi.json loại khoảng alpha dư bằng CSS, giữ tỷ lệ hình gốc để khung sát icon và ba hình cân kích thước.

---

## 3. Kịch bản hội thoại sau khi xem thiệp

### 3.1. Intro (1 hoặc 2 node cho dễ đọc)

Mood đề xuất: `neutral` hoặc `thoughtful`.

**Bạn bè, biến xưng hô theo từng người nhận:**

> Vậy là {{recipient.address}} đã ngó qua chiếc thiệp nhỏ của {{speaker.self}} rồi đó!
>
> Không biết hôm ấy {{speaker.self}} có cơ hội được gặp {{recipient.address}} ngoài đời để chụp vài chiếc ảnh kỷ niệm không ta?

Có thể tách thành `post_intro_1` và `post_rsvp_question`. Không ghép thành một đoạn quá dài nếu diện tích khung thoại nhỏ.

### 3.2. Điểm chọn RSVP sau thiệp

Node: `post_rsvp_question` (`type: choice`, `sceneId: post_invitation_rsvp`). **Chính xác 3 câu lựa chọn; không có input node, không có JEV**.

| option.id | Text người xem chọn (được cá nhân hóa) | next |
|---|---|---|
| `yes` | `Có nha, {{recipient.self}} sẽ đến!` | `post_rsvp_yes` |
| `maybe` | `{{recipient.self}} chưa chắc nữa, đang phân vân @@` | `post_rsvp_maybe` |
| `no` | `Tiếc quá, {{recipient.self}} không đến được rồi.` | `post_rsvp_no` |

Mood hiển thị khi đặt câu hỏi: `happy` hoặc `neutral` tùy profile.

### 3.3. Hồi đáp theo ba lựa chọn

**`post_rsvp_yes`** (mood `happy`):

> Quá tuyệt vời luôn! {{speaker.self}} sẽ mong chờ được gặp {{recipient.address}} hôm đó lắm luôn! Nhớ lưu lại lịch hẹn của tụi mình nha!

**`post_rsvp_maybe`** (mood `thoughtful`):

> Không sao đâu nha! {{recipient.address}} cứ xem lịch thật kỹ nhen. Khi nào chốt được thì báo {{speaker.self}} một tiếng, {{speaker.self}} rất vui nếu {{recipient.address}} đến được!

**`post_rsvp_no`** (mood `empathetic`):

> Hơi tiếc một xíu nhưng {{speaker.self}} hiểu mà! Cảm ơn {{recipient.address}} đã dành thời gian xem thiệp của {{speaker.self}} nha. Biết đâu mình có dịp gặp nhau và chụp bù một chiếc ảnh thật xinh! Nếu đổi ý thì báo {{speaker.self}} nhen.

**Tất cả ba node phải có cùng `next: post_toolbar_intro`.** Có thể chủ động tách reply dài thành nhiều node liên tiếp trong từng nhánh nếu sau này cần; validator chỉ yêu cầu mọi nhánh đều tới điểm hội tụ.

**Về ý nghĩa:** Nếu người xem đã chọn Có trước thiệp nhưng chọn Không sau thiệp, câu sau là trạng thái tham dự gần nhất. Không viết phản hồi trách móc hoặc dùng mood buồn đối với người không thể đến.

### 3.4. Chuỗi hội thoại hội tụ để giải thích 3 icon

Đừng nhét tất cả vào một node. Đề xuất 5 node nhỏ; người dùng có thể sửa nội dung / thêm node giữa chúng.

**`post_toolbar_intro`** (`neutral`):

> À mà nè, {{speaker.self}} đã để sẵn ba nút nhỏ ở góc trên bên phải rồi đó, để {{recipient.address}} tiện xem lại thông tin khi cần nha!

**`post_toolbar_home`** (`neutral`):

> Nút Home giúp {{recipient.address}} bắt đầu lại cuộc trò chuyện. Nếu muốn trả lời lại chuyện tham dự, {{recipient.address}} cứ vào đây nha!

**`post_toolbar_invitation`** (`happy`):

> Nút Thiệp mời để mở lại chiếc thiệp bất cứ lúc nào, không cần chơi lại từ đầu. Trong đó còn có link Google Maps và sơ đồ trường nữa nè!

**`post_toolbar_parking`** (`thoughtful`):

> Nút Bãi giữ xe sẽ có danh sách chỗ gửi xe tham khảo. Nếu trường có nhận giữ xe hôm đó thì {{recipient.address}} có thể ưu tiên theo hướng dẫn của trường nha. Đi chung nhóm để giảm số xe cũng tiện hơn, tại dịp tốt nghiệp thường đông lắm!

**`post_thanks`** (`happy` hoặc `empathetic` nhẹ):

> Vậy nhen! Cảm ơn {{recipient.address}} đã dành thời gian nghe {{speaker.self}} kể chuyện vui hôm nay. Mong là {{speaker.self}} cũng sớm được nghe tin vui từ {{recipient.address}} nữa chứ, hihi!

`post_thanks.next = "experience_complete"`.

**`experience_complete`** (`type: end`): state kết thúc, giữ lại đoạn cảm ơn trên màn hình hoặc chuyển sang trạng thái cuối cùng có cùng nội dung, có 3 icon thao tác; không hiển thị nút Next vô nghĩa.

### 3.5. Phân nhóm giọng nói và xưng hô

**Mở rộng đã triển khai local/hosted DB:** [Phase 21–25](SUPABASE-ADMIN-IMPLEMENTATION.md) dùng Supabase cho recipients, lịch sử tương tác/hoàn tất lần đầu và Auth admin. Local đọc DB/tracking có flag, notice và retention chi tiết 90 ngày; first completion bất biến, default không log thành người chung. Local-only bên dưới là baseline V3 trước tracking, không cấm phần mở rộng đã được giao. Chưa push/deploy hai site; [RESULTS](phase-25-supabase-launch-qa/RESULTS.md) ghi giới hạn. Hội thoại/assets vẫn trong repo.

**Đã triển khai local 15/11/2026:** nội dung lấy từ ba sheet `senior`, `junior`, `friend` trong `outputs/dialogue-tree-v2/cay-hoi-thoai-v2.xlsm`. Sheet `Xưng hô` chọn nhóm theo cột H và đại từ theo C–G qua mã ?to trong đúng profile. Không có hoặc sai ?to thì dùng sheet friend; không dùng `Cay hoi thoai` làm default hoặc fallback. Registry chỉ server, progress cách ly theo mã đã resolve và revision. Production cần cấu hình registry riêng; xem [kết quả](phase-20-personalized-links-qa/RESULTS.md).

Các đoạn mẫu §3.1–3.4 phía trên là baseline V3; nội dung mới phải theo từng sheet đã chỉ định. Không còn taxonomy friends/seniors/teachers trong contract mới; senior/junior/friend và vai token được kiểm tra riêng, không thay đại từ đồng loạt.

| Token trong SPEC V3 | Nguồn dữ liệu dự kiến `recipients.vi.json` | Ý nghĩa |
|---|---|---|
| `{{speaker.self}}` | `self` | Người mời tự xưng, ví dụ tui, tao, em, anh, chị |
| `{{recipient.address}}` | `address` | Người mời gọi khách, ví dụ ông, bà, mày, anh, chị, em, thầy, cô |
| `{{recipient.self}}` | `recipientSelf` | Khách tự xưng trong option, ví dụ tui, tao, anh, chị, em |
| `{{recipient.addressSender}}` | `recipientAddress` | Khách gọi người mời trong option, ví dụ ông, bà, em, anh, chị |
| `{{recipient.name}}` | `name` | Tên/cách gọi cá nhân đã được cấu hình |

**Hiện trạng kỹ thuật:** `recipients.vi.json` hiện vẫn là mẫu cũ; web chưa hỗ trợ ?to. Workbook mới có dữ liệu người nhận, chưa import runtime. Chỉ soạn phase 18–20; không đổi JSON/web trong đợt docs này. Default friend mới chỉ có hiệu lực sau khi được giao triển khai, không được công bố đã chạy.

Ba variant có copy và mood theo source riêng. Dùng bộ portrait sẵn có: warm → neutral, excited → happy, mood đã có giữ nguyên; mood lạ dùng mapping gần nhất được ghi rõ, neutral là fallback an toàn. Render bằng textContent; URL chỉ chứa mã lookup, không truyền tên/HTML hoặc chọn profile. Registry/public deployment và sai khác source được rà ở phase 18 trước code.

---

## 4. Hợp đồng graph V3 (data-driven)

### 4.1. Giữ hệ thống hiện hành, chỉ thêm metadata/node

Không hardcode số màn, số lựa chọn toàn hệ thống, danh sách ID trong `main.js` hoặc bất cứ thứ tự index nào. `src/dialogue/engine.js` tiếp tục nhận `flow.nodes`, Map ID, `next` và `options`.

Thêm các metadata đề xuất ở cấp `flow`:

```json
{
  "schemaVersion": "3.0",
  "flowId": "graduation-invitation-2026",
  "contentRevision": "2026-11-v3",
  "startNodeId": "greeting",
  "invitationNodeId": "invitation",
  "postInvitationStartNodeId": "post_intro_1",
  "completionNodeId": "experience_complete",
  "nodes": []
}
```

`nodes: []` **chỉ là ký hiệu trong ví dụ cấu trúc**. File thực tế phải giữ 41 node hiện có và thêm các node dưới đây; tuyệt đối không thay file thành mảng rỗng.

### 4.2. Mẫu node V3 để coding agent map vào profile

```json
{
  "id": "invitation",
  "type": "invitation",
  "eventId": "graduation-2026",
  "next": "post_intro_1"
}
```

Với Lina, `eventId` phải lấy từ `profiles/lina/event.json` (`lina-graduation-2026`); ví dụ trên chỉ minh họa profile Huy.

```json
[
  {
    "id": "post_intro_1",
    "type": "dialogue",
    "speakerId": "huy",
    "portraitMood": "neutral",
    "text": "Vậy là {{recipient.address}} đã ngó qua chiếc thiệp nhỏ của {{speaker.self}} rồi đó!",
    "next": "post_rsvp_question"
  },
  {
    "id": "post_rsvp_question",
    "type": "choice",
    "sceneId": "post_invitation_rsvp",
    "speakerId": "huy",
    "portraitMood": "happy",
    "text": "Không biết hôm ấy {{speaker.self}} có cơ hội gặp {{recipient.address}} để chụp vài chiếc ảnh kỷ niệm không ta?",
    "options": [
      { "id": "yes", "label": "Có nha, {{recipient.self}} sẽ đến!", "next": "post_rsvp_yes" },
      { "id": "maybe", "label": "{{recipient.self}} chưa chắc nữa, đang phân vân @@", "next": "post_rsvp_maybe" },
      { "id": "no", "label": "Tiếc quá, {{recipient.self}} không đến được rồi.", "next": "post_rsvp_no" }
    ]
  },
  {
    "id": "post_rsvp_yes",
    "type": "dialogue",
    "speakerId": "huy",
    "portraitMood": "happy",
    "text": "Quá tuyệt vời luôn! {{speaker.self}} sẽ mong chờ được gặp {{recipient.address}} hôm đó lắm luôn! Nhớ lưu lại lịch hẹn của tụi mình nha!",
    "next": "post_toolbar_intro"
  },
  {
    "id": "post_rsvp_maybe",
    "type": "dialogue",
    "speakerId": "huy",
    "portraitMood": "thoughtful",
    "text": "Không sao đâu nha! {{recipient.address}} cứ xem lịch thật kỹ nhen. Khi nào chốt được thì báo {{speaker.self}} một tiếng, {{speaker.self}} rất vui nếu {{recipient.address}} đến được!",
    "next": "post_toolbar_intro"
  },
  {
    "id": "post_rsvp_no",
    "type": "dialogue",
    "speakerId": "huy",
    "portraitMood": "empathetic",
    "text": "Hơi tiếc một xíu nhưng {{speaker.self}} hiểu mà! Cảm ơn {{recipient.address}} đã dành thời gian xem thiệp của {{speaker.self}} nha. Biết đâu mình có dịp gặp nhau và chụp bù một chiếc ảnh thật xinh! Nếu đổi ý thì báo {{speaker.self}} nhen.",
    "next": "post_toolbar_intro"
  },
  {
    "id": "post_toolbar_intro",
    "type": "dialogue",
    "speakerId": "huy",
    "portraitMood": "neutral",
    "text": "À mà nè, {{speaker.self}} đã để sẵn ba nút nhỏ ở góc trên bên phải rồi đó, để {{recipient.address}} tiện xem lại thông tin khi cần nha!",
    "next": "post_toolbar_home"
  },
  {
    "id": "post_toolbar_home",
    "type": "dialogue",
    "speakerId": "huy",
    "portraitMood": "neutral",
    "text": "Nút Home giúp {{recipient.address}} bắt đầu lại cuộc trò chuyện. Nếu muốn trả lời lại chuyện tham dự, {{recipient.address}} cứ vào đây nha!",
    "next": "post_toolbar_invitation"
  },
  {
    "id": "post_toolbar_invitation",
    "type": "dialogue",
    "speakerId": "huy",
    "portraitMood": "happy",
    "text": "Nút Thiệp mời để mở lại chiếc thiệp bất cứ lúc nào, không cần chơi lại từ đầu. Trong đó còn có link Google Maps và sơ đồ trường nữa nè!",
    "next": "post_toolbar_parking"
  },
  {
    "id": "post_toolbar_parking",
    "type": "dialogue",
    "speakerId": "huy",
    "portraitMood": "thoughtful",
    "text": "Nút Bãi giữ xe sẽ có danh sách chỗ gửi xe tham khảo. Nếu trường có nhận giữ xe hôm đó thì {{recipient.address}} có thể ưu tiên theo hướng dẫn của trường nha. Đi chung nhóm để giảm số xe cũng tiện hơn!",
    "next": "post_thanks"
  },
  {
    "id": "post_thanks",
    "type": "dialogue",
    "speakerId": "huy",
    "portraitMood": "happy",
    "text": "Vậy nhen! Cảm ơn {{recipient.address}} đã dành thời gian nghe {{speaker.self}} kể chuyện vui hôm nay. Mong là {{speaker.self}} cũng sớm được nghe tin vui từ {{recipient.address}} nữa chứ, hihi!",
    "next": "experience_complete"
  },
  {
    "id": "experience_complete",
    "type": "end"
  }
]
```

**Ghi chú về khả năng mở rộng:** Ở phiên bản đầu, dùng một `end` terminal đơn giản. Khi thêm node mới, chỉ sửa các trường `next` và `flow.completionNodeId`; renderer không được dựa vào tên `post_thanks` hoặc vào việc “đã qua 5 màn hướng dẫn” để quyết định hoàn tất. Các `id` trong mẫu chỉ là tên đề xuất; có thể thay đổi theo graph nếu metadata cập nhật tương ứng.

### 4.3. API engine đề xuất

```js
engine.current();
engine.advance();                  // dialogue, reveal; invitation ở story mode
engine.choose(optionId);          // với choice hiện tại
engine.resolveCustomResponse(id); // chỉ cho các input V2 có ngân hàng JEV
engine.replay();                   // quay về startNodeId, không reset cờ complete vĩnh viễn
engine.jumpToInvitation();         // có thể gọi, nhưng ApplicationController phải xác nhận quyền skip
engine.goToPostInvitation();       // hoặc advance() từ invitation -> next
engine.isAtCompletion();           // so sánh metadata completionNodeId, không so index
```

Không yêu cầu giữ nguyên tên hàm mẫu. Quan trọng là **quyền skip do controller quản lý**, không phải mỗi lần UI gọi `engine.skip()` là bỏ qua mọi kiểm tra. Có thể để engine chỉ điều hướng và controller làm guard, hoặc đưa predicate vào engine, nhưng phải test cả API lẫn UI.

### 4.4. Validator V3

Bổ sung vào `inspectDialogue()`:

- `postInvitationStartNodeId` tồn tại, `completionNodeId` tồn tại và có `type: end`.
- `invitationNodeId` đúng kiểu `invitation`, có `next` trỏ tới post-invitation start.
- Các node đầu vẫn dẫn được tới `invitation`, kể cả nhánh JEV fallback và bất kỳ overrides nào.
- Từ `postInvitationStartNodeId`, **mọi nhánh đều có đường dẫn hợp lệ đến `completionNodeId`**; cảnh báo graph cycle không chủ ý, node mồ côi, node thiếu next.
- Node `end` không có next, không thể advance tiếp và không tự render lựa chọn.
- Một choice tổng quát vẫn có thể có N option; riêng node được cấu hình `post_invitation_rsvp` thì yêu cầu ba option `yes/maybe/no`, không có `input` và không liên kết `response-bank`.
- Các mood thiếu ảnh có thể fallback `neutral` nhưng phải cảnh báo trong validation/log; không crash.
- Token được dùng trong text phải có nguồn hợp lệ hoặc fallback an toàn, không để `{{...}}` lộ ra màn hình.
- Không hardcode eventId Huy cho Lina; sự kiện được xác minh theo profile.

---

## 5. State, lần đầu và lần phát lại

### 5.1. State đề xuất

```ts
type ExperienceProgress = {
  version: 3;
  profileId: string;
  recipientKey: string;         // mã link hoặc "default"
  flowRevision: string;
  currentNodeId: string;
  phase: 'pre_dialogue' | 'envelope' | 'invitation_story' |
         'post_dialogue' | 'completed';
  invitationOpened: boolean;
  experienceCompleted: boolean;
  lastPostRsvpChoice: 'yes' | 'maybe' | 'no' | null;
};

type TransientUiState = {
  overlay: null | 'invitation_quick_view' | 'parking_view';
  returnNodeId?: string;
  returnPhase?: string;
  isClosingInvitation: boolean;
};
```

`lastPostRsvpChoice` là dữ liệu **chỉ trên trình duyệt** để điều chỉnh trải nghiệm, không được gọi là RSVP đã báo cho người mời.

**Không lưu** câu tự nhập tự do, số điện thoại, API key, response thô từ JEV hoặc lịch sử đầy đủ không cần thiết trong localStorage.

### 5.2. Khóa lưu trạng thái

Gợi ý: `graduation:v3:<profileId>:<recipientKey>`. Nếu người xem đi theo các mã link khác nhau, không lấy trạng thái của một mã gán cho mã khác. Nếu không có personalized link, dùng `default`. Profile Huy và Lina độc lập dù chạy trên cùng code. Tránh lấy `recipientKey` không được kiểm tra từ URL để làm HTML hoặc bypass quyền.

Dùng `localStorage` có `try/catch`; khi browser cấm storage, website vẫn hoạt động bằng in-memory state. `flowRevision` thay đổi thì kiểm tra `currentNodeId` còn tồn tại, nếu không khôi phục từ checkpoint hợp lệ: chưa mở thiệp về `startNodeId`, đã mở thiệp nhưng chưa complete thì có thể phục hồi về story invitation/post start; đã complete về completion node. Không hồi phục vào input pending; dùng node choice trước nó hoặc fallback hợp lệ.

### 5.3. Ma trận hiển thị theo trạng thái

| Trạng thái | Skip | 3 icon | Nút trên thiệp | Đích Home |
|---|---|---|---|---|
| Mới mở, pre-dialogue | **Ẩn** | Ẩn | Không có | Không có |
| Đang mở phong thư lần đầu | **Ẩn** | Ẩn | Không có | Không có |
| Thiệp lần đầu | **Ẩn** | Chưa cần hiện, thu vào icon khi Continue | **Tiếp tục** | Không có |
| Post-dialogue lần đầu | **Ẩn** | **Hiện** | Xem nhanh/đóng | Bắt đầu lại, nhưng vẫn không cho skip vì chưa hoàn tất |
| Đã tới end | Không cần | **Hiện** | Xem nhanh/đóng | Replay từ đầu |
| Đang replay sau khi hoàn tất | **Ẩn** | **Hiện** | Tiếp tục nếu đi qua thiệp theo story; icon mở quickView | Replay lại từ đầu |
| Thiệp mở từ icon | Ẩn | Có thể ẩn dưới overlay | **Tiếp tục** nếu ở trước thiệp -> hậu thiệp; **Đóng** nếu ở hậu thiệp -> đúng node | Không đổi |

### 5.4. Hành vi reload, back, chuyển tab

- Reload **trước khi mở thiệp**: quay lại node được checkpoint nếu hợp lệ; không hiện skip vì chưa hoàn tất.
- Reload **đang xem thiệp story**: tiếp tục hiển thị thiệp cùng nút Tiếp tục, không phải lặp animation phong thư vô hạn.
- Reload **đang hậu thiệp nhưng chưa end**: quay lại node hậu thiệp đã lưu; không đánh dấu hoàn tất, không cho skip.
- Reload **sau khi complete**: trở lại ending/hub với 3 icon, không buộc replay.
- Refresh khi đang nhập JEV: abort request; không lưu hay tự gửi lại câu nhập. Hiển thị lại choice an toàn.
- Chuyển tab giữa lúc thu thiệp: animation có thể dừng, nhưng state cuối phải đúng; `prefers-reduced-motion` hoàn tất tức thì.
- Back browser không được tạo lỗ hổng skip. Nếu hỗ trợ history cho modal/thiệp, mapping history phải đối chiếu state; không dùng `location.hash === '#invitation'` làm quyền truy cập không điều kiện.

### 5.5. Luồng thao tác quan trọng

**Đến thiệp lần đầu:** `reveal -> invitation_story -> Continue -> animateClose -> postInvitationStartNodeId`; set `invitationOpened=true` khi vào thiệp, nhưng **không** set `experienceCompleted`.

**Phát lại và mở thiệp:** `Home -> startNodeId -> icon Thiệp -> Tiếp tục -> postInvitationStartNodeId`. Nếu dùng Escape thì trở về startNodeId. Từ đoạn xác nhận hoặc sau đó, icon Thiệp chỉ có Đóng thiệp và không đổi node.

**Xem lại bằng icon:** lưu `returnNodeId`, mở `invitation_quick_view`; nút Tiếp tục khôi phục node cũ, không gọi `engine.advance()` và không xóa lựa chọn đã chọn.

**Đánh dấu complete:** chỉ khi engine thực sự tới `completionNodeId` (sau hội thoại cảm ơn); UI không tự suy luận bằng việc thiệp đã render hoặc sự tồn tại của icon Home.

---

## 6. UI và animation

### 6.1. Thiệp và đóng/thu về icon

- Giữ lại giao diện thiệp, icon calendar/clock/location/phone và các link Google Maps + hình sơ đồ trường như `renderInvitation()` hiện tại.
- Thay nút dưới thiệp từ `ui.replay` thành `ui.continue` tại story mode.
- Khi Continue: vô hiệu hóa nút tạm thời để tránh double-click; animation thu nhỏ/di chuyển hướng icon Thiệp mời, thời lượng gợi ý 300–500 ms tùy viewport. Kết thúc chuyển về scene campus + thoại hậu thiệp.
- Không cần ép đồ họa 9-slice phóng méo hay biến một PNG khung thành animation phức tạp. Có thể dùng clone/layer card để animate `transform/opacity`; panel card thật giữ logic responsive.
- Cho phép bỏ qua animation với `prefers-reduced-motion`, tab background, animation failure; luôn đảm bảo state và controls xuất hiện sau khi chuyển.
- Khi mở nhanh từ icon: thiệp hiển thị bằng overlay/modal hoặc layer tương tự, vẫn dùng cùng component thiệp. Nút đóng/Continue đưa về node cũ; không mất focus hoặc vị trí scroll của hội thoại.
- Trong thiệp mở từ icon, liên kết Google Maps và sơ đồ trường hoạt động như hiện tại. Modal sơ đồ trường không được xung đột với overlay thiệp.

### 6.2. Layout sau thiệp

- Nền campus và giao diện RPG hiện có, không chuyển thành một website nhiều trang khác hẳn.
- Toolbar neo phía trên bên phải, icon theo thứ tự Home / Thiệp mời / Bãi giữ xe. Có `z-index` hợp lý, tránh đè lên dialogue hoặc overlay.
- Hộp thoại sau thiệp dùng `renderDialogue()` hiện hành; portrait bên phải desktop / header gọn mobile tùy phase 11, mood theo node.
- 3 câu lựa chọn RSVP hiển thị theo giao diện choice pixel đã có, không bổ sung input, không có spinner JEV.
- Các node hướng dẫn dài cần phân đoạn hợp lý; giữ typewriter, click to complete, chevron, keyboard và accessibility; không giới hạn độ dài số node.
- Không có nút Bỏ qua. Toolbar chỉ hiển thị ba icon, không có caption bên dưới; aria-label/title và focus vẫn đầy đủ.

### 6.3. Trang bãi giữ xe

**Dữ liệu hiện hành:** Hai profile dùng năm điểm do chủ thiệp cung cấp, kèm link Maps nguyên bản: hai bãi tại HCMUT Cổng 1, HCMUT Cổng 3, 332 Tô Hiến Thành và Khách sạn Athena. Mỗi mục thêm `vehicleTypes`, `hours`, `priceVnd` (null nếu chưa biết), `source: owner-provided`, `verifiedAt: null`. Nhãn hiển thị nằm trong `parking.labels`. Giá 2.000 đ tại các bãi trong trường và giờ 06:00–21:00 là thông tin tham khảo; bãi 332 ghi 24/24, giá “Chưa có thông tin”; Athena xe máy 24/24, 5.000 đ, đi bộ xa hơn. Không suy diễn còn chỗ hay đơn vị tính phí. Ví dụ rỗng bên dưới mô tả fallback khi chưa có địa điểm.

Panel là modal overlay, **không** thay dialogue node. Sơ đồ campus ở đầu panel có thể bấm để mở ảnh phóng to. Danh sách được sắp gần trước theo `distanceToA5Meters`, nơi thiếu khoảng cách nằm cuối; mỗi mục có link Google Maps. Sau link Maps cuối cùng, kẻ đường phân cách rồi mới tới nút Đóng. Modal cuộn độc lập nếu có nhiều địa điểm và hỗ trợ Escape, focus trap/return focus.

`profiles/<profile>/parking.vi.json` minh họa:

```json
{
  "schemaVersion": "1.0",
  "intro": "Gợi ý các nơi giữ xe gần trường. Hãy xác minh trực tiếp trước ngày đến.",
  "emptyState": "Danh sách bãi giữ xe đang được cập nhật. Bạn hãy kiểm tra thông báo của trường trước khi di chuyển nha!",
  "locations": []
}
```

Khi có dữ liệu được xác minh sau này, mỗi mục có thể dùng:

```json
{
  "id": "unique-id",
  "name": "Tên bãi xe (sẽ nhập sau)",
  "address": "Địa chỉ (sẽ nhập sau)",
  "mapsUrl": null,
  "notes": null,
  "verifiedAt": null,
  "sourceUrl": null
}
```

Đây là **schema ví dụ, không phải địa điểm thật**. Trước khi nhập đầy đủ thông tin phải để `locations: []`; không hiển thị mục placeholder thành địa điểm có thật. Không tự khẳng định được gửi xe trong trường, mức phí, giờ hoạt động hay còn chỗ. Câu gợi ý đi chung nhóm là lời khuyên, không phải thông tin vận hành bãi xe.

---

## 7. Asset bổ sung

### 7.1. Hai icon cần tạo sau

| ID mới gợi ý | File nguồn | Vai trò | Trạng thái |
|---|---|---|---|
| `NAV-HOME-SOURCE` | `/public/assets/ui/nav_home_icon_source.png` | Icon ngôi nhà pixel art | **Chưa có, cần tạo** |
| `NAV-INVITATION-SOURCE` | Tái dùng `/public/assets/props/envelope_closed_source.png` nếu đọc rõ ở cỡ nhỏ | Icon thiệp mời | Có nguồn hình, cần kiểm tra crop/độ nét |
| `NAV-PARKING-SOURCE` | `/public/assets/ui/nav_parking_icon_source.png` | Icon bãi giữ xe / xe máy kèm biển P nhỏ nếu không phá tông | **Chưa có, cần tạo** |

**Art prompt, Home:**

> Create one original tiny pixel-art home icon for a cozy graduation invitation RPG UI. A simple readable rustic house silhouette, medium chestnut roof and warm tan walls, dark plum-brown outline, tiny highlights from upper left, limited solid palette. Center on square transparent canvas. No text, people, logo, scenery, glow, gradients, antialiasing or soft blur. Match existing graduation dialogue UI. Target cleanup 24×24 px, source draft at supported resolution. Export nav_home_icon_source.png.

**Art prompt, Parking:**

> Create one original tiny pixel-art parking-location icon for a cozy graduation invitation RPG UI. A compact motorcycle/scooter parking cue, recognizable at 24×24 px after cleanup: simple scooter silhouette and a small location-marker shape, medium chestnut brown, dark plum outlines, warm tan and muted rose accents, solid crisp pixel blocks. Center on transparent square canvas, no place names, numbers, text labels, logos, background, glow, gradients or blur. Match home icon and dialogue palette. Export nav_parking_icon_source.png.

**Đừng tự nhận những ảnh AI cỡ lớn là native 24×24.** Hậu kỳ pixel editor cần kiểm tra palette, alpha thật, crop, hình khi hiển thị trong nút 44×44 và so với icon phong thư.

### 7.2. Missing assets không được làm gãy luồng

Trong thời gian chờ icon mới: frontend dùng icon SVG/CSS đơn sắc tạm có nhãn truy cập rõ, hoặc ẩn phần ảnh giữ nút chức năng đầy đủ. Khi asset có rồi, thay mapping `assets.json`; không sửa logic điều hướng.

---

## 8. Kế hoạch thay đổi file theo repo

| File | Việc cần làm |
|---|---|
| `profiles/huy/conversation.vi.json` | Giữ phần đầu hiện tại; thêm `invitation.next`, `postInvitationStartNodeId`, `completionNodeId`, các node post-RSVP + 3 icon + lời cảm ơn + end |
| `profiles/lina/conversation.vi.json` | Cùng graph V3 nhưng `speakerId: lina`, nội dung/mood theo Lina, giữ một lễ cấp Khoa đúng `event.json` |
| `profiles/*/ui.vi.json` | Thêm nhãn toolbar `home`, `invitation`, `parking`, `close`, `continue`, emptyState; đổi ý nghĩa `replay` nút cũ trên thiệp |
| `profiles/*/assets.json` | Map hai icon mới và icon envelope hiện có |
| `profiles/*/parking.vi.json` | Tạo `locations: []` và nội dung giải thích; cập nhật địa điểm thật sau khi có nguồn |
| `profiles/*/recipients.vi.json` | Chỉ dùng nếu triển khai personal pronoun trong phase V3; giữ dạng dữ liệu `tone`/`self`/`address` như hiện có |
| `src/dialogue/engine.js` | Cho đường `invitation -> post`, `end` terminal; API điều hướng/restore checkpoint; không để skip bypass guard |
| `src/dialogue/validate.js` | Validate 2 milestone, reachability toàn graph, terminal end, token/mood/asset fallbacks |
| `src/main.js` | Tách app state/controller, định tuyến toolbar, render invitation story/quickView, parking modal, điều kiện skip, local persistence, animation |
| `src/styles.css` | Toolbar fixed theo safe area, card close animation, modal parking, responsive/keyboard/focus, reduced motion |
| `scripts/build.mjs`, `scripts/dev.mjs`, `server/profile.js` | Đảm bảo runtime đọc JSON mới với profile đúng, không đọc lẫn Huy/Lina |
| `tests/dialogue.test.js`, `tests/profiles.test.js` | Test luồng V3, bản first visit/replay, persona fallback, cross-profile, bảo toàn V2 |
| `scripts/verify-ui.mjs` | End-to-end browser cases mobile/desktop cho skip, toolbar, thiệp, RSVP, refresh |
| `README.md`, `docs/AGENTS.md`, các phase liên quan | Cập nhật trạng thái và quy tắc hiện hành; không để docs cũ nói invitation terminal hoặc skip luôn hiển thị |

Khuyến nghị tách `src/experience/state.js`, `src/experience/navigation.js`, `src/ui/parking.js` nếu `main.js` quá lớn. Tên file không bắt buộc; yêu cầu là **độc lập logic state khỏi render** và không hardcode nội dung người nói trong JavaScript.

## 9. Rủi ro và quyết định quan trọng

1. **Quy tắc lần đầu không đồng nghĩa chặn toàn bộ truy cập thiệp ở cấp server.** Có thể hạn chế chuyển UI và deep link trong SPA, nhưng localStorage không định danh người thật. Không dùng client flag để bảo vệ dữ liệu riêng tư.
2. **Không đánh dấu RSVP thực từ lựa chọn của người xem.** Local choice chỉ cho trải nghiệm cá nhân. Nếu sau này cần thống kê khách tham dự, xây hệ thống xác nhận có consent và API lưu riêng; khi đó phải nói rõ “Đã gửi xác nhận”.
3. **Hai lần hỏi khả năng đến** có thể hơi lặp. V3 ưu tiên giữ nguyên V2 theo yêu cầu; về sau có thể sửa câu đầu thành hỏi thăm khả năng/sự quan tâm, câu sau là lời xác nhận chính thức, mà không thay engine.
4. **Đừng tự cá nhân hóa bằng regex thay các từ “bà/ông/mày”.** Cần tone template và đại từ. `recipients` hiện mới là mẫu và chưa được build cho client.
5. **Không tự sửa thông tin lễ** khi thay flow. Huy có 2 ceremony trong `event.json`, Lina có 1 ceremony; ngày, giờ, địa chỉ và các trường tentative thuộc dữ liệu riêng.
6. **Thay đổi `flowRevision` phải xử lý checkpoint cũ.** Nếu user đang ở node bị xóa, không crash hoặc tự đánh dấu complete.
7. **Ảnh trong repo chưa chứng nhận native pixel-art 9-slice.** Dùng nguyên bản đang chạy; đây là yêu cầu chỉnh hành vi, không bắt buộc vẽ lại UI.

---

## 10. Acceptance tests (bắt buộc trước khi báo hoàn tất)

### Functional / first visit

- [ ] Trình duyệt hoàn toàn mới, vào URL thông thường -> start node, **không có Bỏ qua**.
- [ ] Trình duyệt mới, vào URL có `#invitation` -> không thể bypass lần đầu.
- [ ] Qua mọi option pre-dialogue, kể cả input JEV và fallback -> mở phong thư rồi tới thiệp.
- [ ] Thiệp lần đầu **không còn “Xem lại hội thoại”**, chỉ có **Tiếp tục** với nghĩa tiến cốt truyện.
- [ ] Tiếp tục thu thiệp vào icon; toolbar Home/Thiệp mời/Bãi xe xuất hiện đúng thứ tự góc trên phải.
- [ ] 3 option `yes/maybe/no` hiển thị **không có Tự nhập**, không gọi `/api/dialogue/route`.
- [ ] Ba lựa chọn cho ra đúng ba câu đáp/mood, đều hội tụ chuỗi hướng dẫn và lời cảm ơn.
- [ ] Chỉ hoàn tất sau node `experience_complete`; chưa end thì skip vẫn ẩn, kể cả refresh.

### Navigation / replay

- [ ] Icon Thiệp mở đúng thiệp, Google Maps và sơ đồ trường hoạt động; Tiếp tục ở trước thiệp tới phần xác nhận, Đóng ở sau thiệp giữ đúng node.
- [ ] Icon Bãi xe mở overlay và hiển thị empty-state khi chưa có dữ liệu; đóng quay lại đúng node.
- [ ] Home trước completion bắt đầu lại nhưng không cấp quyền skip.
- [ ] Home sau completion phát lại, không có Bỏ qua; icon Thiệp mở quickView.
- [ ] Home -> icon Thiệp -> Tiếp tục -> phần xác nhận; Escape đóng overlay giữ node replay; đoạn xác nhận/sau đó chỉ có Đóng thiệp.
- [ ] Sau khi đã complete, refresh mở trạng thái completed với 3 icon; không reset người xem thành lần đầu.
- [ ] Chuyển overlay, animation, browser back và request abort không làm node chạy hai lần hoặc bỏ qua milestone.

### Data / flexibility

- [ ] Thêm một node thoại giữa `post_toolbar_home` và `post_toolbar_invitation` bằng data `next` đơn thuần -> vẫn chạy và validate.
- [ ] Bớt một node hướng dẫn, cập nhật `next` -> không phải chỉnh renderer, không kẹt flow.
- [ ] Không hardcode `41` node, `3` giai đoạn đầu, hay cố định vị trí lựa chọn trong code dùng chung.
- [ ] Huy và Lina build/test riêng; đúng tên, portrait, lễ, link map, số ceremony; không lẫn profile.
- [ ] Fallback khi thiếu mood/icon hoặc thiếu recipient code hợp lệ; không lộ token thô.
- [ ] Không có địa điểm bãi xe bịa ra; khi dữ liệu trống, CTA vẫn dùng được và mô tả trung thực.

### UX, accessibility và quality

- [ ] Test tại 1440×900, 1366×768, 390×844, 320×568, điện thoại ngang; toolbar không đè text/portrait.
- [ ] VoiceOver/keyboard: button labels, tabindex, focus restoration khi đóng modal, Escape, 44px touch targets.
- [ ] `prefers-reduced-motion` skip animation chứ không bỏ qua hội thoại.
- [ ] Typewriter hoàn tất câu rồi mới next; chevron/Enter/Space không kích hoạt option ngoài ý muốn.
- [ ] Không regression các response-bank, Jev allowlist/fallback, event links, phone contacts và envelope reveal.
- [ ] Chạy `npm test`, `npm run build` với `INVITATION_PROFILE=huy` và `INVITATION_PROFILE=lina`, `npm run test:ui` nếu có môi trường browser; lưu lại kết quả và giới hạn kiểm thử.
- [ ] Tạo preview, so sánh ảnh 2 profile; **không tự push main/deploy production** khi chưa được giao.

---

## 11. Thứ tự thực hiện đề xuất cho coding agent

1. **Branch và baseline:** đọc AGENTS/SPEC V1/V2/V3, xác nhận working tree/commit hiện tại, không ghi đè công việc khác, chạy tests hiện hành.
2. **Data trước:** thêm node hậu thiệp & milestone cho từng profile, kiểm tra JSON hợp lệ và validate graph.
3. **Engine và state:** hỗ trợ invitation tiếp tục, end terminal, persistent progress và skip entitlement; test unit riêng trước khi render.
4. **UI và animation:** sửa thiệp, thêm toolbar, quickView modal và parking modal. Dùng icon placeholder tạm nếu ảnh mới chưa có.
5. **Personalization (nếu thực hiện cùng V3):** nối recipients/tone templates qua build, đồng thời giữ backward compatibility cho link không có `to`.
6. **Integration & E2E:** kiểm thử first visit/replay/refresh/JEV/hai profile và mọi node có thể đến được.
7. **Art & docs:** gắn icon thật khi đã duyệt, cập nhật README/SPEC liên quan, ghi rõ chưa có dữ liệu parking, tạo preview để duyệt trước production.

## 12. Definition of Done

V3 hoàn tất khi **người xem lần đầu phải đi qua toàn bộ phần mở đầu và thiệp trước khi vào hội thoại xác nhận**, thiệp có nút Tiếp tục và thu về icon, 3 icon hoạt động, 3 lựa chọn sau thiệp dẫn đến đúng hồi đáp/hội tụ, completion gate persist hợp lý, Home replay giữ toolbar và không có nút Bỏ qua, JSON graph còn dễ thêm bớt, và cả hai profile hoạt động không hồi quy. Mọi ảnh mới/dữ liệu bãi xe chưa hoàn thiện phải có fallback rõ ràng, không được tuyên bố đã có.
