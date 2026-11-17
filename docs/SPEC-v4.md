# SPEC V4 · Bảng lưu bút và lời chúc tốt nghiệp (Pixel Graduation Guestbook)

**Dự án:** `huynguyentuank22/graduation-web`
**Ngày đặc tả:** 17/11/2026
**Cập nhật UX:** Tên ký lời chúc được gợi ý theo tên gọi trong lời chào cá nhân hóa; cho phép sửa tự do trước khi gửi.
**Trạng thái:** Đã giao triển khai phase27–30 ngày 17/11/2026; source local và migration Supabase đang được kiểm chứng, chưa push/deploy. **Điều chỉnh của chủ thiệp: gửi hợp lệ công khai ngay, admin ẩn nếu cần; chỉnh sửa giữ nguyên trạng thái, không tự khôi phục bài đã ẩn.**
**Cơ sở đối chiếu:** nhánh `main` của GitHub, HEAD quan sát `ad7f706faac6ce4add76576a12c16443f7a8a37c`; `src/main.js`, `src/experience/progress.js`, `src/experience/tracking.js`, `server/http.js`, `server/supabase.js`, `api/admin.js`, `api/interaction.js`, `profiles/huy|lina`, `supabase/migrations`, `docs/SPEC-v3.md`, các tài liệu implementation liên quan.
**Thứ tự ưu tiên:** Yêu cầu mới trong SPEC V4 > phần mâu thuẫn thuộc V3 về số lượng icon và phần giới thiệu toolbar. Các chức năng ngoài phạm vi V4 kế thừa V3/V2/SPEC gốc.

> **Mục tiêu sản phẩm:** Sau khi nhận thiệp, người xem có thể bấm icon **Lời chúc** để mở bảng gỗ pixel art. Mỗi lời chúc xuất hiện trên một tờ giấy nhỏ được ghim lên bảng; người xem có thể nhập lời chúc, chọn **Ẩn danh** hoặc **Ký tên**. Khi ký tên, ô tên được điền sẵn bằng **tên gọi trong lời chào** nếu có; người xem sửa thoải mái trước khi gửi. Bảng hiển thị lời chúc **mới nhất ở trên**, cuộn xuống để xem cũ hơn. Lời chúc lưu trên server nên nhiều người cùng thấy, kể cả khi đổi thiết bị.

---

## 0. Phát hiện từ repo hiện tại, không được viết lại từ đầu

1. `src/main.js` hiện dựng toolbar bằng `renderToolbar(scene)`, gồm `home`, `invitation`, `parking`; dùng `<dialog>` cho bảng bãi xe và quick view cho thiệp. **Bổ sung icon thứ tư** trong renderer hiện có; tránh dựng thanh mới trùng.
2. Toolbar hiện khi `progress.toolbarVisible()`, tương đương sau milestone mở thiệp theo V3. **Giữ nguyên điều kiện này** cho nút Lời chúc. Không cho nhảy qua lần đầu bằng URL/hash.
3. `src/experience/progress.js` quản lý checkpoint V3 theo profile + recipient key; `src/dialogue/engine.js` quản lý graph. Guestbook là **overlay tiện ích**, không phải node cốt truyện và không tự gọi `engine.advance()`.
4. Có sẵn `dialogue_character_panel_source.png` tại `public/assets/ui/`. Có thể dùng làm **nền gỗ của bảng** nếu hậu kỳ phù hợp; không mặc định file AI lớn là 9-slice hợp lệ.
5. Repo đã có Supabase: `server/supabase.js`, `supabase/migrations/`, Auth admin và `api/admin.js`; website Huy/Lina dùng hai profile với cùng cơ sở dữ liệu. **Tái sử dụng hạ tầng này** thay vì tạo Firebase/localStorage làm kho lưu chính.
6. Source thoại thực tế có `profiles/{huy,lina}/dialogues/{friend,senior,junior}.vi.json` và luồng cá nhân hóa `prepareFlow`. Không sửa riêng một bản canonical rồi giả định sáu biến thể đã đồng bộ.
7. `src/experience/tracking.js` và các bảng tương tác hiện đo hành trình truy cập. **Lời chúc là dữ liệu nội dung công khai riêng**, không nhét vào `interaction_events`/`anonymous_events`, không gửi qua JEV.
8. `api/admin.js` và `src/admin/main.js` đã có kiểm tra membership theo profile. Mở rộng quản trị lời chúc ở đó, không tạo trang admin công khai mới.
9. `server/http.js` đã có `endpoint`, `sameOrigin`, `bodyJson`, `rateLimit`, `profileId`, nhưng rate limit hiện dùng `Map` trong bộ nhớ từng instance. **Không coi giới hạn hiện tại là đủ chống spam trên Vercel nhiều instance.**
10. Nhánh V3 hiện mô tả “3 nút” trong lời thoại; khi V4 được triển khai phải đổi mô tả này thành 4 nút theo đầy đủ biến thể và kiểm tra các revision của session/progress trước khi phát hành.

## 1. Quyết định UX, phạm vi và mặc định

| Mục | Quyết định V4 |
|---|---|
| Tên tính năng | **Bảng lưu bút**; icon và tooltip ngắn **Lời chúc** |
| Vị trí | **Nút thứ tư** bên phải Parking: **Home · Thiệp mời · Bãi xe · Lời chúc** |
| Điều kiện nhìn thấy | Cùng điều kiện toolbar V3. Trước khi xem thiệp lần đầu: chưa hiện. |
| Khi bấm | Mở dialog/overlay có bảng gỗ; giữ nguyên node hội thoại, lựa chọn, lịch sử và milestone. |
| Khi đóng | Trở lại chính xác scene/node trước đó, focus về nút Lời chúc, không tự advance. |
| Nội dung bảng | Tiêu đề, danh sách giấy ghim, chỗ nhập lời chúc **ở dưới**; phiên bản mobile cuộn danh sách riêng. |
| Thứ tự | `created_at DESC, id DESC`; chỉnh sửa không đẩy tờ giấy lên đầu. |
| Tên | Nếu chọn **Ký tên**, mặc định gợi ý từ `context.tokens.name` (tên gọi trong lời chào) và **cho phép sửa hoàn toàn** trước khi Gửi. Có thể chọn **Ẩn danh** bất cứ lúc nào. |
| Đã đăng | Khách có thể sửa **lời chúc và tên của chính mình trên cùng trình duyệt** khi còn mã chỉnh sửa; không thể sửa lời chúc người khác. |
| Cơ sở dữ liệu | Supabase Postgres hiện có, table tách biệt theo `profile_id`. |
| Ghi nhận | Chỉ báo “Đã ghim lời chúc” sau khi server trả kết quả thành công. |
| Công khai | Gửi hợp lệ tạo `published` ngay. Admin có thể ẩn; guest edit giữ nguyên status. Public list chỉ đọc published. Pending là trạng thái giữ riêng tùy chọn của admin, không phải bước bắt buộc. |
| Realtime | Không bắt buộc ở V4. Có nút **Làm mới** và tải trang bằng phân trang; không poll liên tục. |
| RSVP | Không tự ghi nhận RSVP khi gửi lời chúc; hai nghiệp vụ độc lập. |

**Phạm vi không bao gồm:** đăng nhập bắt buộc cho khách, ảnh đính kèm, emoji reaction/like, bình luận lồng nhau, tự động gửi email/notification, gọi JEV để sinh hoặc diễn đạt lại lời chúc, công khai danh tính người nhận dựa vào mã `?to`, hay khẳng định tên trên lưu bút đã được xác minh.

### 1.1. Sơ đồ luồng

```mermaid
flowchart TD
  A[Đang xem hội thoại sau thiệp V3] --> B[Toolbar: Lời chúc]
  B --> C[Mở overlay Bảng lưu bút]
  C --> D[GET danh sách đã công khai]
  C --> E[Ô nhập lời chúc ở dưới]
  E --> F{Ẩn danh hay Ký tên?}
  F --> G[Tên gợi ý theo lời chào, khách được sửa nếu ký tên]
  F --> H[Không thu tên nếu ẩn danh]
  G --> I[Gửi lời chúc]
  H --> I
  I --> J{API chấp nhận?}
  J -->|published| K[Hiện tờ giấy mới ở đầu bảng]
  J -->|pending| L[Thông báo đang chờ duyệt cho người gửi]
  J -->|lỗi| M[Giữ nguyên nội dung nhập và báo lỗi]
  D --> N[Cuộn xuống và tải thêm lời chúc cũ]
  K --> N
  C --> O[Đóng]
  O --> A
```

Guestbook là một **utility overlay**, không phụ thuộc node nào đang chạy sau thiệp. Home, Thiệp mời và Parking giữ hành vi cũ. Khi Home phát lại, toolbar vẫn hiển thị theo quy tắc V3, gồm cả icon Lời chúc.

## 2. Thiết kế giao diện pixel art

### 2.1. Thanh 4 icon

- Thứ tự cố định: **Home**, **Thiệp mời**, **Bãi xe**, **Lời chúc**.
- Cùng một hàng phía trên bên phải, dùng style của `.experience-toolbar` và `.toolbar-button` hiện tại, vùng chạm tối thiểu 44×44 CSS px/icon.
- Tỉ lệ artwork của icon mới tương đương 3 icon có sẵn; vị trí, size và crop là dữ liệu qua `ui.vi.json`/assets, không hardcode riêng Huy.
- Không thay ảnh icon Home/Thiệp/Bãi xe; có fallback chữ nếu ảnh Lời chúc chưa nạp.
- Với màn 320 px, 4 icon vẫn phải nằm trong viewport (giảm **gap hoặc padding** chứ không giảm vùng chạm 44×44); tính `env(safe-area-inset-right)` và không che portrait.
- Tooltip, aria-label: **Lời chúc tốt nghiệp**. Nhấn Enter/Space mở; Escape đóng.

### 2.2. Overlay bảng gỗ

**Gợi ý bố cục:**

```text
┌──────────────────── BẢNG LƯU BÚT ──────────────── [×] ┐
│  Những lời chúc nhỏ xíu dành cho [Huy / Lina]           │
│ ┌────────────────── DANH SÁCH CUỘN ─────────────────┐ │
│ │   📌  [Giấy lời chúc mới nhất]  📌 [Giấy số 2]       │ │
│ │   📌  [Giấy số 3]           📌 [Giấy số 4]          │ │
│ │   ... scroll xuống tải thêm ...                   │ │
│ └───────────────────────────────────────────────────┘ │
│                                                       │
│  Để lại lời chúc của bạn ♡                            │
│  ┌─────────────────────────────────────────────────┐  │
│  │ Textarea: lời chúc...                           │  │
│  └─────────────────────────────────────────────────┘  │
│  (•) Ẩn danh    ( ) Ký tên: [Tên từ lời chào      ]  │
│                            [Ghim lời chúc lên bảng]    │
└───────────────────────────────────────────────────────┘
```

- Nền bảng: gỗ nâu ấm, matte, vừa đủ vân nhẹ, không lấn át giấy. Chỉ có các tờ giấy và ghim là điểm nổi bật.
- Giấy: parchment vàng kem giống **ảnh tham chiếu thứ hai** của chủ thiệp; các mép pixel hơi khuyết, không chữ pre-render. Giấy ghim được tạo từ **HTML text overlay** trên sprite.
- Ghim: icon pixel nhỏ ở gần mép trên giữa hoặc trên trái, màu nâu/đỏ muted. Ghim là trang trí, không nằm trong phần văn bản.
- Mỗi tờ giấy hiển thị **lời chúc**, **tên hoặc “Ẩn danh”**, **thời gian đăng** (ví dụ “17/11, 11:42” theo giờ Việt Nam). Không công khai `?to`, recipient ID, email, IP, token chỉnh sửa.
- Không crop mất chữ; chiều cao giấy tự tăng theo text. Có thể thay đổi chút khoảng cách theo index, **không dùng `transform: rotate(±1deg)`** gây blur artwork pixel.
- Desktop/laptop: 2 cột giấy ghim theo thứ tự hàng trước (trên trái mới nhất, sau đó trên phải); tablet hẹp/mobile: 1 cột. Bảng gỗ giữ chiều rộng hợp lý, giấy dễ đọc.
- Danh sách cuộn trong overlay, phần composer ở bên dưới (có thể sticky trên desktop). Không lồng hai thanh cuộn cạnh tranh trên mobile; khi bàn phím ảo mở, textarea, tên và nút Gửi phải truy cập được.
- Overlay tối đa khoảng `min(92dvh, 900px)`, chừa lề/viền và safe area; scrollbar có thiết kế hợp palette; có nút X đóng và nhãn accessible.
- `prefers-reduced-motion`: bỏ animation ghim giấy; nếu bật motion, chỉ dùng chuyển động ngắn, tránh phóng to/thu nhỏ gây nhòe.

### 2.3. Tạo lời chúc

1. Mặc định chọn **Ẩn danh** để tránh vô ý công khai tên từ link cá nhân hóa. Ở lựa chọn **Ký tên**, hiển thị sẵn **tên gọi trong lời chào** bằng cách lấy `context.tokens.name` sau khi endpoint `/api/invitation-context` đã resolve, **không** trích từ chuỗi hội thoại đã render và **không** lấy từ `?to` trực tiếp. Khách được sửa/xóa/thay thế toàn bộ tên đó trước khi gửi. Tên gợi ý **không phải danh tính được xác thực**.
   - Ví dụ: lời chào gọi **“chị Linh”** → ô Ký tên gợi ý **“chị Linh”**; khách có thể đổi thành **“Linh”**, tên khác, hoặc chọn Ẩn danh.
   - Khi context là default, thiếu/sai mã, lookup lỗi, tên rỗng hoặc chỉ là nhãn chung như **“bạn”**, không tự điền nhãn chung đó làm tên ký. Để input tên trống và dùng placeholder **“Tên bạn muốn hiển thị”**.
   - Nếu tên gợi ý dài hơn giới hạn hợp lệ, không âm thầm cắt tên; yêu cầu khách chỉnh lại. Không dùng tên gợi ý để xác định quyền sở hữu bài.
   - Khi chuyển sang Ẩn danh, giữ draft tên trong UI để có thể chuyển lại Ký tên, nhưng `POST` vẫn gửi `displayName: null` và DB lưu `NULL`. Không đưa tên gợi ý vào HTML công khai hoặc analytics khi chưa gửi bài có ký tên.
2. Textarea ghi lời chúc đặt **ở dưới danh sách** như yêu cầu. Nên có ví dụ nhẹ: “Chúc bạn thật nhiều niềm vui trong hành trình mới...” nhưng không điền sẵn thành nội dung gửi.
3. **Ghim lời chúc lên bảng** chỉ enable khi nội dung hợp lệ; có trạng thái đang gửi, chống bấm 2 lần, và `aria-live` cho phản hồi.
4. Server thành công `published` → thêm giấy mới vào đầu danh sách theo timestamp server, cuộn/nhấn mạnh nhẹ nếu thích. Nếu `pending` → hiển thị thông báo đang duyệt cho chính khách, **không đưa vào danh sách công khai**.
5. Nếu lỗi mạng/429/503: không xóa nội dung nhập, không báo đã đăng. Thông báo cụ thể, nút Thử lại không tạo duplicate.
6. Sau khi đăng, client có thể giữ một bản nháp trống; không gửi lại chỉ vì mở/đóng overlay, reload hay tiếp tục hội thoại.

### 2.4. Trạng thái và microcopy đề xuất

| State | Gợi ý tiếng Việt |
|---|---|
| empty | “Bảng còn trống nè. Hãy là người ghim lời chúc đầu tiên!” |
| prompt | “Để lại một lời chúc nhỏ cho {{graduateName}} nha ♡” |
| compose | “Bạn muốn nhắn điều gì?” |
| anonymous | “Gửi ẩn danh” |
| signed | “Ký tên” |
| authorPlaceholder | “Tên bạn muốn mọi người nhìn thấy” (khi không có tên gợi ý hợp lệ) |
| submit | “Ghim lời chúc” |
| submitting | “Đang ghim lên bảng…” |
| sent | “Lời chúc đã được ghim lên bảng rồi nè!” |
| pending | “Lời chúc đã được nhận và đang chờ duyệt.” |
| loading | “Đang mở bảng lưu bút…” |
| failed | “Chưa tải được lời chúc. Bạn thử lại nha.” |
| tooMany | “Có hơi nhiều lời chúc liên tiếp. Bạn thử lại sau nha.” |
| loadMore | “Xem thêm lời chúc cũ” |
| refresh | “Làm mới bảng” |
| editMine | “Sửa lời chúc của mình” |

String đặt trong cấu hình per-profile, không nhét cứng trong renderer. Văn phong có thể đổi Huy/Lina độc lập, nhưng nội dung khách đăng **không** qua formatter đại từ.

## 3. Input, tên người gửi và sửa bài

### 3.1. Quy tắc validation (client và server giống nhau)

| Trường | Quy tắc đề xuất |
|---|---|
| Nội dung lời chúc | `2–500` Unicode code points sau `NFC` + trim; cho phép xuống dòng, tối đa 8 dòng; hiển thị plain text. Không chứa HTML render, script hay ảnh upload. |
| Tên hiển thị | Khi ký tên: `1–80` Unicode code points; trim, bỏ newline/control; hiển thị plain text. Prefill từ `context.tokens.name` nếu hợp lệ; nếu quá giới hạn, yêu cầu sửa chứ không tự cắt. |
| Ẩn danh | `anonymous: true`, `display_name: NULL` trong DB ngay cả khi input tên từng có giá trị. Public hiển thị “Ẩn danh”. |
| Thời gian | `created_at` và `updated_at` từ server UTC; UI hiển thị múi giờ `Asia/Ho_Chi_Minh`. |
| Link | Có thể chứa URL dạng chữ, nhưng **không tự biến thành link clickable** ở MVP. |
| Trường ẩn | Honeypot chống bot phải để trống; server không tin validation frontend. |

Không chặn lời chúc ngắn đơn giản như “Chúc mừng!” bằng bộ lọc ngữ nghĩa quá khắt khe. Chỉ từ chối nội dung vi phạm giới hạn rõ ràng, payload bất thường, spam hoặc nội dung cần moderation.

### 3.2. Chỉnh sửa tên

**Yêu cầu tối thiểu:** ở chế độ **Ký tên**, trường tên được gợi ý theo `context.tokens.name` (cùng giá trị dùng khi chào người xem) nếu có dữ liệu cá nhân hóa hợp lệ; người dùng có thể sửa toàn bộ tên **trước khi gửi**, chuyển đổi Ẩn danh/Ký tên nhiều lần. Trạng thái Ẩn danh không gửi tên dù UI còn giữ draft.

**Bổ sung V4 để tránh bất tiện:** sau khi gửi, người dùng có thể mở mục **Sửa lời chúc của mình** trên **cùng trình duyệt** khi còn mã sửa. Cho phép sửa tên, chế độ ẩn danh và nội dung; `created_at` không đổi. Sửa tên xong giấy trên bảng được cập nhật nhưng không nhảy lên đầu.

Không có đăng nhập nên không thể chứng minh một tên là chính chủ. Cấm thao tác sửa/chỉnh bài của người khác dựa trên `name`, `?to`, `recipient_id` hoặc IP. Khi mất mã sửa/xóa dữ liệu trình duyệt, khách không tự khôi phục quyền sửa; admin có thể hỗ trợ ẩn bài nếu nhận được yêu cầu hợp lý. Không công khai mã sửa trong URL, API danh sách hay dữ liệu HTML.

**Cơ chế capability token:** client tạo `editToken` bằng crypto ngẫu nhiên mạnh (>=256 bit), lưu cục bộ theo `profileId/wishId`; server chỉ lưu hash. `POST` dùng một `clientNonce` UUID để idempotent. `PATCH` yêu cầu `wishId`, `editToken`, `version` và payload hợp lệ. Sửa đồng thời dùng optimistic concurrency (`409` nếu version cũ). Không bao giờ gửi `editToken` trong public GET.

## 4. Luồng dữ liệu và API

### 4.1. Tách khỏi graph và tracking hiện tại

- **Không thêm node type `wish`** vào `src/dialogue/engine.js`; mở/đóng bảng không làm thay đổi `currentNodeId` hay cờ `experienceCompleted`.
- Không gửi nội dung lời chúc vào JEV, `response-bank.vi.json`, logs hội thoại, analytics events hay Supabase interaction tables.
- Guestbook hiển thị theo `profileId` lấy từ cấu hình **server** (`profileId()`), không theo giá trị `profileId` client tự gửi.
- Mã `?to` chỉ phục vụ cá nhân hóa thiệp; nội dung được đăng lên bảng Huy hoặc Lina theo website đang xem, **không phân trang theo từng mã người nhận**.
- Mở bảng từ choice form đang chờ JEV phải xử lý giống modal Parking: cancel request đúng cách nếu cần, không để form disable vĩnh viễn hoặc kết quả muộn đổi node phía dưới overlay.

### 4.2. Đề xuất endpoints Vercel

Tạo một endpoint **`api/wishes.js`** độc lập, sử dụng `endpoint`, `sameOrigin`, `bodyJson`, `profileId`, `supabaseClient` từ server hiện có.

| Method | Endpoint | Chức năng | Quyền |
|---|---|---|---|
| `GET` | `/api/wishes?limit=12&cursor=...` | Đọc `published`, profile site hiện tại, mới nhất trước | Công khai, rate limit |
| `POST` | `/api/wishes` | Tạo lời chúc, trả `published` hoặc `pending` | Guest không cần login; kiểm tra Origin/anti-spam |
| `PATCH` | `/api/wishes` | Sửa bài của chính mình với `id`, secret edit token và version | Token sở hữu bài |
| `GET` (admin) | `/api/admin?action=wishes` | Danh sách phân trang, lọc `published/pending/hidden` | Admin viewer+ đúng profile |
| `POST` (admin) | `/api/admin?action=wish-moderate` | Ẩn, duyệt, khôi phục bài | Owner/editor đúng profile; có audit |

**GET response ví dụ** (minh họa contract, không phải dữ liệu thật):

```json
{
  "items": [
    {
      "id": "741012c5-6d4c-430b-b935-3fb59f44dc3f",
      "author": "Ẩn danh",
      "anonymous": true,
      "message": "Chúc bạn tốt nghiệp thật vui!",
      "createdAt": "2026-11-17T04:10:00Z",
      "updatedAt": "2026-11-17T04:10:00Z"
    }
  ],
  "nextCursor": null
}
```

**POST request** (token được tạo ở browser và không xuất hiện trong GET):

```json
{
  "message": "Chúc hành trình mới nhiều niềm vui!",
  "anonymous": false,
  "displayName": "Một người bạn",
  "clientNonce": "UUID-v4",
  "editToken": "random-32-bytes-base64url"
}
```

**POST response** có `{ id, status: "published"|"pending", version: 1, createdAt, ...publicFields }`. Không trả lại secret. `PATCH` tương tự nhưng thêm `id`, `version` và secret; ẩn tên phải thật sự lưu `NULL`.

**Pagination:** keyset theo `(created_at, id)`, dùng `ORDER BY created_at DESC, id DESC`, `limit` mặc định 12, tối đa 30; cursor phải validate định dạng/thứ tự. Không dùng `OFFSET` cho danh sách dài. Khi user vừa đăng, bài mới được chèn đầu theo timestamp server và không làm sai cursor tải trang tiếp. Có nút Làm mới để bắt các bài mới do khách khác đăng.

**Idempotency:** `(profile_id, client_nonce)` unique; nếu POST retry với nonce và edit-token hash tương ứng, trả lại cùng bản ghi thay vì tạo bài thứ hai. Nếu nonce trùng nhưng token khác, trả 409; không tiết lộ bản ghi của người khác.

### 4.3. Lỗi API và trạng thái client

- `400`: dữ liệu rỗng/sai schema, nội dung dài, tên không hợp lệ.
- `403`: Origin sai hoặc không đủ quyền sửa.
- `404`: bài không tồn tại hoặc không ở profile hiện tại (không xác nhận tồn tại ở profile khác).
- `409`: nonce/token/version conflict.
- `413`: payload vượt giới hạn.
- `429`: gửi quá nhanh.
- `503`: backend unavailable; frontend giữ draft và có thể thử lại.
- Tất cả lỗi khách chỉ trả thông báo đủ dùng, không trả Supabase stack, secret, SQL hay recipient data.

## 5. Supabase schema và bảo mật

### 5.1. Migration mới, không sửa migration lịch sử

Tạo migration mới bằng CLI hiện có (`supabase migration new <name>`, xem `--help` để chắc chắn cú pháp). **Không chỉnh sửa bất kỳ file migration đã apply ngày 15–17/11/2026.**

Đề xuất bảng `public.graduation_wishes`:

| Column | Type | Mục đích |
|---|---|---|
| `id` | `uuid PRIMARY KEY DEFAULT gen_random_uuid()` | ID bài |
| `profile_id` | `text NOT NULL REFERENCES invitation_profiles(id)` | Phân tách Huy/Lina |
| `message` | `text NOT NULL` | Nội dung plain text, giới hạn trong DB/API |
| `anonymous` | `boolean NOT NULL DEFAULT true` | Khách chọn ẩn danh |
| `display_name` | `text NULL` | NULL nếu ẩn danh; check phù hợp |
| `status` | `text NOT NULL DEFAULT 'published'` | `published`, `pending`, `hidden` |
| `created_at` | `timestamptz NOT NULL DEFAULT now()` | Sắp xếp mới nhất |
| `updated_at` | `timestamptz NOT NULL DEFAULT now()` | Lần sửa gần nhất |
| `version` | `integer NOT NULL DEFAULT 1` | Chống ghi đè khi sửa |
| `edit_token_hash` | `text NOT NULL` | Hash SHA-256/HMAC của capability token, không trả client |
| `client_nonce` | `uuid NOT NULL` | Idempotency khi gửi/retry |
| Lý do moderation | Trong `admin_audit_events.changes.reason` | Chỉ admin; không trùng lặp cột trong bảng lời chúc |

Constraints/index bắt buộc:

- `UNIQUE(profile_id, client_nonce)`.
- Index duyệt danh sách `(profile_id, status, created_at DESC, id DESC)`.
- Check `anonymous = true => display_name IS NULL`; `anonymous = false => tên hợp lệ`; enforce độ dài body/name trong API và DB.
- `created_at` bất biến; `updated_at` và `version` do server tăng trong transaction khi sửa.
- Không lưu `recipient_id`, full `?to` URL, số điện thoại/email tự suy đoán, raw IP hoặc thông tin thiết bị trong bài công khai.
- Không dùng bảng tracking vốn có chính sách retention 90 ngày để làm nơi lưu lời chúc. Lưu bút tồn tại tới khi chủ thiệp chủ động ẩn/xóa theo chính sách công bố.

### 5.2. Quyền truy cập

- Enable RLS cho bảng mới (nằm trong schema public), **không cấp `anon`/`authenticated` quyền trực tiếp `SELECT/INSERT/UPDATE/DELETE`** chỉ để làm guestbook. Đường công khai đi qua Vercel API đã lọc trường và scope profile, server giữ secret.
- Supabase service/secret key chỉ ở server, không có trong JS browser, `ui.vi.json` hay file build.
- Nếu dùng RLS/policy cho admin, kiểm tra membership hiện hành và `profile_id` trong **mỗi** truy vấn. Không tin role lưu trong frontend; chỉ `owner/editor` được duyệt hoặc ẩn, `viewer` chỉ xem admin.
- `PATCH` của khách phải kiểm tra edit-token hash với constant-time compare ở backend hoặc transaction/RPC an toàn; không lọc dựa trên `display_name`.
- Đọc public chỉ select whitelist `id, message, anonymous, display_name, created_at, updated_at`; không dùng `select('*')` rồi xóa secret phía client.
- Admin moderation cập nhật `status` qua endpoint đã xác minh Auth/membership; ghi `admin_audit_events` (id, status cũ/mới, actor, thời gian), không ghi `edit_token_hash` vào audit.
- Kiểm tra dữ liệu trả về từ public API của Huy không bao giờ chứa lời chúc của Lina và ngược lại. Cũng kiểm tra liên kết tới bài từ profile khác luôn bị từ chối.

### 5.3. Chống spam, nội dung công khai và riêng tư

**Lưu ý:** guestbook cho khách không đăng nhập là điểm có thể bị spam, giả danh hoặc đăng thông tin riêng tư. Rate limit `Map` có sẵn chỉ bảo vệ từng runtime instance, không phải chặn toàn cục.

Yêu cầu tối thiểu trước public launch:

1. Validation Unicode, `Content-Type`, body size nhỏ, `sameOrigin` và idempotency.
2. Rate limit **có hiệu lực dùng chung các instance** hoặc cơ chế tương đương (Redis/edge/DB) theo khoảng thời gian, không chỉ bộ nhớ Vercel. Đề xuất 3 bài/10 phút/nguồn và cooldown ~30 giây, cho phép chủ thiệp điều chỉnh.
3. Chống bot nhẹ bằng honeypot và quota DB chung; gửi hợp lệ công khai ngay theo quyết định chủ thiệp. Limiter/backend không sẵn sàng thì trả503 và giữ draft. Captcha/Turnstile chỉ khi có abuse và được giao riêng; không tự đổi thành luồng bắt chờ duyệt.
4. Kiểm tra plain text, không tự render HTML/Markdown, không tự gắn external links; không dùng `innerHTML` với message, tên, ngày hoặc admin reason.
5. Admin có thể ẩn/khôi phục/duyệt nội dung; bài ẩn biến mất khỏi public GET nhưng vẫn ở admin theo chính sách.
6. Không bảo đảm lọc xúc phạm 100%. Nêu rõ “Tên người gửi do người viết tự nhập, chưa xác minh”. Tùy chọn thông báo ngắn trước khi gửi rằng bài sẽ hiển thị công khai trên bảng.
7. **Lấy `context.tokens.name` làm gợi ý cho ô Ký tên**, đúng tên gọi ở lời chào. Chỉ **công khai tên khi người dùng chọn Ký tên và bấm Ghim lời chúc**; cho sửa tùy ý. Không coi tên gợi ý là danh tính đã được xác thực; không lấy `?to` làm token chỉnh sửa hoặc chứng cứ quyền sở hữu.
8. Không lưu IP gốc hay fingerprint vào bảng lời chúc. Nếu dùng khóa chống spam theo mạng, lưu token HMAC có TTL ngắn trong storage riêng, mô tả ở chính sách riêng tư.

## 6. Assets phải chuẩn bị

| ID đề xuất | File | Mục đích | Quy cách gợi ý |
|---|---|---|---|
| `NAV-WISHES-SOURCE` | `public/assets/ui/nav_wishes_icon_source.png` | Icon thứ tư, bảng gỗ kèm tờ giấy/ghim | Source vuông trong suốt, hậu kỳ **24×24 px**, rõ ở 36 CSS px |
| `WISH-BOARD-SOURCE` | Dùng `dialogue_character_panel_source.png` hoặc `wish_board_frame_source.png` | Nền bảng gỗ phủ phía sau nhiều giấy | Nếu kéo cao/rộng phải làm sạch 9-slice, không kéo biến dạng cả ảnh |
| `WISH-PAPER-SOURCE` | `public/assets/ui/wish_paper_source.png` | Nền tờ giấy nhỏ giống ảnh 2 người dùng gửi | 9-slice source **64×64 px** sau hậu kỳ, mép compact, center opaque, alpha bên ngoài nếu có |
| `WISH-PIN-SOURCE` | `public/assets/ui/wish_pin_source.png` | Pixel pushpin để ghim từng tờ giấy | Hậu kỳ **16×16** hoặc **24×24 px**, trong suốt bên ngoài |

**Hướng art:** gỗ chestnut, outline plum-brown, giấy parchment vàng kem, chút màu muted rose/gold. Không copy asset Stardew Valley; ảnh reference 2 chỉ định hướng giấy với góc khuyết nhẹ, không được dùng lại phông xanh. PNG RGBA với alpha thật bên ngoài, alpha 255 ở bề mặt giấy/gỗ. Tránh ảnh AI có vùng giữa transparent hoặc checkerboard vẽ vào ảnh. 9-slice phải được **kiểm tra biên/corners/slice bằng pixel editor**, không được suy định nguồn lớn là native 64×64.

### 6.1. Prompt để vẽ icon Lời chúc

```text
Create ONE original tiny pixel-art guestbook toolbar icon for a cozy rustic graduation invitation RPG website.
A small chestnut wooden bulletin board with one warm cream note pinned to it and a tiny muted-rose pushpin.
Front-facing, compact and instantly recognizable at 24x24 pixels after manual cleanup.
Match approved Home, envelope and parking icons: dark plum-brown 1–2-pixel outline, matte chestnut wood, warm tan paper,
restrained top-left highlight, coherent solid-color square pixels. Centered on a transparent square canvas, artwork occupies ~80%.
No text, letters, numbers, buttons, outer tile, people, scenery, logo, checkerboard, blur, gradients, antialiasing or drop shadow.
Export a source draft named nav_wishes_icon_source.png; actual 24x24 grid and alpha will be checked manually.
```

### 6.2. Prompt để vẽ giấy ghi lời chúc

```text
Create ONE original BLANK pixel-art parchment note skin for a rustic graduation guestbook bulletin board.
A simple slightly irregular cream-golden paper with tiny stepped notches at the corners and subtle warm edge pixels,
large empty opaque light-tan center where dynamic HTML text can be rendered. No writing, no pin, no shadow outside artwork.
Designed as a reusable 9-slice source so card heights adapt to short or long Vietnamese wishes without distortion.
All center pixels are fully opaque and perfectly uniform; any transparency only outside the outer paper silhouette.
Keep fixed corner details compact, vertical/horizontal edges straight and repeatable, minimal texture, hard square pixel grid.
No blue background, checkerboard, blur, gradients, icons, symbols, text, numbers, watermark or copied game art.
Export source draft as wish_paper_source.png. Native 64x64 production grid and slice measurements require manual pixel-editor verification.
```

### 6.3. Prompt để vẽ ghim

```text
Create ONE original tiny pixel-art pushpin for a rustic wooden guestbook board.
Front-facing pin head in muted rose or warm copper, dark plum-brown pixel outline, a tiny gold highlight from upper-left,
small pointed pin tip, compact 16x16-pixel-readability after manual cleanup.
Transparent exterior alpha, no background, text, paper, board, tile, checkerboard, glow, blur, smooth shading or antialiasing.
Produce one centered PNG draft wish_pin_source.png, not a sprite sheet.
```

## 7. Tích hợp code có kiểm soát

| File/thư mục | Thay đổi dự kiến |
|---|---|
| `src/main.js` | Trong `renderToolbar`: bổ sung `['wishes','NAV-WISHES-SOURCE', openWishes]` sau parking. Giống `openParking`, dùng `<dialog>` giữ scene/node/focus và không bước graph. Nên tách renderer guestbook ra module để `main.js` không phình to. |
| `src/guestbook/` (mới) | `api.js` (fetch/list/create/edit), `view.js` (cards/overlay), `validation.js` (dùng được trong tests), `paging.js` (cursor/loading), tùy cách chia phù hợp repo. |
| `src/styles.css` | `.guestbook-dialog`, `.wish-board`, `.wish-note`, `.wish-composer`, responsive 2/1 cột; style focus/disabled/pending và safe area. Không thêm nhiều override chồng chéo. |
| `profiles/huy|lina/assets.json` | Map `NAV-WISHES-SOURCE`, `WISH-PAPER-SOURCE`, `WISH-PIN-SOURCE`; board dùng lại source nếu đạt. |
| `profiles/huy|lina/ui.vi.json` | `wishes`, title, trạng thái/error/empty, `navigationIconCrops.wishes` nếu PNG nguồn có khoảng alpha lớn. |
| `profiles/*/dialogues/{friend,senior,junior}.vi.json` | Đổi câu giới thiệu “3 nút” thành “4 nút”. **Ưu tiên** thêm node hướng dẫn Lời chúc sau `post_toolbar_parking`, với nội dung tùy nhóm xưng hô; nếu tránh migration graph thì có thể cập nhật lời giới thiệu trong node hiện hữu và giữ nguyên cạnh graph. |
| `profiles/*/conversation.vi.json` | Giữ đồng bộ skeleton/canonical nếu runtime hoặc tests dùng; **không** giả định đây là nguồn duy nhất. |
| `scripts/build.mjs` | Đang copy cả `public/` và profile assets. Nếu chỉ thêm asset thì không cần quy trình copy mới; chỉ cập nhật nếu bổ sung file JSON runtime riêng. |
| `api/wishes.js` (mới) | GET, POST, PATCH; profile server, validation, public DTO, rate limit/anti-spam, Supabase, idempotency. |
| `api/admin.js` | Thêm `wishes`, `wish-moderate` qua `requireAdmin` và audit, không rò membership khác profile. |
| `src/admin/main.js`, `src/admin/styles.css` | Tab/khu vực **Lời chúc**; filter, xem nội dung, tác giả, thời gian, trạng thái; duyệt/ẩn/khôi phục; phân trang. |
| `supabase/migrations/` | Migration tạo table + constraints/index/RLS/grants và kiểm tra policy. Không sửa migration cũ. |
| `tests/`, `scripts/` | Test API/DB, security, UI và Huy/Lina. |

### 7.1. Khả năng sửa flow về sau

- Không buộc guestbook vào số slide, thứ tự node hay tên node `post_toolbar_parking` trong runtime. Toolbar là một registry các utility độc lập.
- Cấu hình labels/asset tách data; về sau có thể thêm icon khác bằng entry trong config mà không phải viết lại toàn bộ flow.
- **Nếu thêm node** `post_toolbar_wishes` vào story: bump `contentRevision` có kiểm soát; không làm mất `experienceCompleted` trước đây hay bắt người xem cũ đi lại toàn bộ từ đầu. Kiểm tra migration local progress của `graduation:v3:...`, compatibility DB graph snapshot và session đang active. Có thể giữ completed milestone và reconcile current node hợp lệ, đồng thời không mở lối đi tắt cho khách lần đầu.
- Nếu không thể triển khai migration trạng thái an toàn trong cùng PR, **không thêm node** ở vòng đầu: chỉ sửa văn bản đã có từ “3” sang “4” và thêm câu mô tả ngắn ngay trong node hướng dẫn cuối, giữ node IDs/edges nguyên vẹn. Ghi rõ lựa chọn đã thực hiện.

## 8. Kiểm thử và acceptance criteria

### Functional

- [ ] Huy và Lina mỗi website hiện 4 icon đúng thứ tự, không lẫn data/profile; Home/Thiệp/Parking hoạt động như V3.
- [ ] Không hiện guestbook toolbar trước milestone được phép theo V3; không bypass bằng hash.
- [ ] Mở/đóng bảng không làm chuyển node, không đổi RSVP, không reset history, không gọi JEV.
- [ ] Khi còn pending JEV input, mở overlay không tạo race condition, không để form disabled khi đóng.
- [ ] Có thể xem danh sách lời chúc của người khác, sort mới nhất đến cũ nhất; cuộn/tải thêm, nút Làm mới; empty/error/retry.
- [ ] Gửi bài ẩn danh: DB lưu `display_name = NULL`, public chỉ thấy “Ẩn danh”.
- [ ] Link cá nhân hóa hợp lệ: ô Ký tên được gợi ý bằng đúng `context.tokens.name` dùng trong lời chào; khách sửa tùy ý, gửi thành công thì hiện **tên đã chọn**, không nhất thiết tên gợi ý ban đầu.
- [ ] Gửi bài xong, server đã lưu thì giấy mới ở đầu bảng; upload lỗi không giả thành công, không mất draft.
- [ ] Chỉ bài của chính mình với edit token hợp lệ mới sửa được; sửa tên/body không đổi `created_at` và thứ tự.
- [ ] Request POST lặp/retry không tạo hai bài; simultaneous edit với version cũ báo conflict.
- [ ] Admin đúng profile có thể duyệt/ẩn/khôi phục, có audit; viewer chỉ đọc.

### Security / privacy

- [ ] GET public không trả `edit_token_hash`, nonce, recipient info, email, IP, moderation fields, admin data.
- [ ] Cross-profile read/write/edit/moderate đều bị chặn.
- [ ] RLS bật và direct public PostgREST không đọc/ghi table.
- [ ] HTML/JS nhập vào bài và tên được hiển thị dạng chữ, không thực thi XSS hoặc chèn link tự động.
- [ ] Giới hạn độ dài và rate limit dùng chung instance hoạt động; gửi hợp lệ public ngay, admin ẩn nếu cần.
- [ ] Link `?to` gửi qua người khác không được coi là giấy tờ xác minh danh tính.
- [ ] Không ghi lời chúc vào tracking/JEV logs hoặc public URL; secret key/token không lọt vào bundle.

### Responsive/accessibility/visual

- [ ] 1440×900: bảng gỗ và 2 cột giấy có khoảng trống hợp lý; tên/lời chúc dài không tràn.
- [ ] 390×844 và 320×568: 4 icon trong viewport, bảng một cột, textarea luôn thao tác được khi bàn phím mở, không horizontal scroll.
- [ ] Enter/Space/Escape, focus trap dialog, focus return, screen reader `aria-label`, thông báo `aria-live`, reduced motion.
- [ ] Giấy và pin rõ pixel, không blur khi scale; alpha thật; không bị đứt mép 9-slice khi lời chúc dài.
- [ ] Bài dài tiếng Việt có dấu/emoji/multiline hiển thị đúng, giới hạn Unicode theo code points.
- [ ] Tải 100+ bài (seed test) theo trang không giật, không tải toàn bộ trước khi hiện bảng.

### Lệnh kiểm thử hiện tại và bổ sung

- `npm test`, `npm run build` cho cả `INVITATION_PROFILE=huy` và `lina`.
- Playwright hoặc script UI phù hợp repo, chụp ảnh trạng thái trống, 1 giấy, nhiều giấy, form, gửi thành công/lỗi, admin; kiểm tra laptop/mobile.
- Test DB/RLS dùng môi trường staging hoặc PGlite cho logic có thể giả lập, và smoke test thật trên Supabase với dữ liệu test đã dọn; không dùng lời chúc thật để test ghi xóa.
- Sau khi code, đọc changelog/docs Supabase hiện hành, chạy advisors (nếu CLI/MCP hỗ trợ), kiểm tra migration đã áp dụng và policy hoạt động, xác minh API production preview. Không coi test cũ của V3 là chứng cứ cho tính năng V4.

## 9. Kế hoạch triển khai theo phase

1. **Phase 27 · Guestbook contract & UX:** duyệt wireframe, copy, public/read/edit API, dữ liệu, giới hạn/phòng spam, chọn asset paper/pin/toolbar. Chốt không thay node graph ngoài phạm vi.
2. **Phase 28 · Supabase & API:** migration, RLS/permissions, server validation, GET/POST/PATCH, idempotency và admin moderation. Test security trước khi public.
3. **Phase 29 · Frontend & art:** 4th toolbar button, overlay wood, các tờ giấy ghim, composer, tên/ẩn danh, scroll/cursor, loading/error/edit, mobile/a11y.
4. **Phase 30 · Integration & QA:** Huy/Lina, copy giới thiệu 4 icon đúng variant, kiểm tra migration V3 progress, stress/bảo mật, preview rồi chỉ deploy khi người sở hữu duyệt.

**Đầu ra coding agent cần giao:** code + migration file mới + tests + ảnh chụp desktop/mobile + tóm tắt cách vận hành moderation + ghi chú những artwork chưa được chuẩn hóa native/9-slice + link preview (khi được giao). Không tự push/deploy production chỉ vì SPEC đã viết.

## 10. Các giả định cần minh bạch, không chặn việc viết code

1. **Bảng công khai theo từng người tốt nghiệp**, không phải từng người nhận link. Huy và Lina có bảng riêng dù cùng Supabase.
2. Khách không cần đăng nhập; danh tính trên bài là tự khai. Mặc định Ẩn danh; khi chọn Ký tên thì gợi ý tên lấy từ lời chào cá nhân hóa (`context.tokens.name`) và được phép sửa. Link không hợp lệ/default không tự điền “bạn”; chỉ gửi tên sau thao tác ký tên và Ghim lời chúc.
3. “Chỉnh sửa lại tên mình” tối thiểu là đổi tên **trước khi đăng**; SPEC đề xuất thêm quyền sửa bài **sau khi đăng trên cùng browser** bằng edit token. Trình duyệt khác hoặc token mất không khôi phục tự động.
4. Bài hiển thị ngay sau POST `published` nếu vượt kiểm tra an toàn; khi bị đánh dấu `pending`, chỉ người gửi thấy trạng thái chờ duyệt, không hiện công khai trước khi admin duyệt.
5. Chưa làm Realtime; bấm Làm mới hoặc mở lại bảng sẽ thấy bài mới. Thêm realtime sau không đổi schema/UX cơ bản.
6. Dữ liệu lời chúc không bị xóa theo retention 90 ngày của interaction logs; admin có công cụ ẩn/xóa theo quy trình, có notice công khai.
7. Có thể dùng lại ảnh gỗ của UI nhưng phải kiểm tra 9-slice; giấy ở ảnh người dùng gửi là **visual reference**, không được tự coi file screenshot RGB đó là PNG RGBA dùng sản xuất.

---

**Mệnh lệnh ngắn cho coding agent:** “Read `AGENTS.md`, `docs/AGENTS.md`, `docs/SPEC.md`, `docs/SPEC-v2.md`, `docs/SPEC-v3.md` and this `docs/SPEC-v4.md`. Inspect latest `main` before coding. Implement V4 guestbook additively, preserving V3 engine/progress, the current Supabase admin/auth architecture, and distinct Huy/Lina profiles. Build secure server-side persistence, profile-scoped public list/create/owner edit, admin moderation, and a responsive pixel-art pinned-note overlay as the fourth toolbar action. Include tests and a preview. Do not assume draft AI sprites are native production assets; do not push/deploy without explicit instruction.”
