# SPEC V5 — Dashboard quản trị tinh gọn, thống kê gửi thiệp và RSVP

> **Dự án:** [huynguyentuank22/graduation-web](https://github.com/huynguyentuank22/graduation-web)  
> **Phạm vi:** `admin` dashboard, backend summary aggregate và kiểm thử. **Không chỉnh website khách mời, hội thoại, thiệp, lời chúc, lịch sự kiện hoặc giao diện bảng lưu bút.**  
> **Phiên bản yêu cầu:** V5, ngày 19/11/2026.  
> **Trạng thái:** Đặc tả để coding agent triển khai. **Chưa sửa source, chưa áp dụng migration, chưa commit/deploy.**  
> **Kế thừa:** `AGENTS.md`, `docs/AGENTS.md`, `docs/SPEC.md`, `docs/SPEC-v3.md`, `docs/SPEC-v4.md`, tài liệu vận hành Supabase và các quy định bảo mật hiện có. V5 chỉ thay thế cách trình bày và **mẫu số thống kê RSVP ở admin dashboard** khi mâu thuẫn; không thay cơ chế ghi nhận RSVP/phiên.

## 1. Quyết định đã chốt

1. Dashboard gồm **hai khu vực tách biệt**: **Link cá nhân hóa** và **Link mặc định**. Không cộng hai nguồn thành một số "tổng khách".
2. **Link cá nhân hóa:** biểu đồ **donut** hiển thị **Đã gửi / Chưa gửi** dựa trên toàn bộ mã người nhận của profile đang chọn. Đã gửi là dấu do admin đánh thủ công (`sent_at IS NOT NULL`), không phải bằng chứng khách đã nhận hay đọc tin.
3. Ba KPI khác của link cá nhân hóa: **Đã tương tác, Đã mở thiệp, Đã hoàn tất đầu**. Mỗi KPI tính trên **mã link duy nhất**; tỷ lệ phụ trên **tổng số mã** (bao gồm link vô hiệu hóa như hệ thống hiện tại).
4. **Thanh RSVP của link cá nhân hóa lấy mẫu số là tổng mã Đã gửi**, không phải tổng số mã. Trạng thái là **Sẽ đến / Chưa chắc / Không đến / Chưa trả lời** và **chỉ tính `latest_attendance_choice` của các mã `sent_at IS NOT NULL`**.
5. **Link mặc định:** ba KPI **Phiên truy cập, Phiên mở thiệp, Phiên hoàn tất** trong **90 ngày gần nhất**, giống các giá trị hiện có.
6. **Thanh RSVP của link mặc định lấy mẫu số là số phiên Đã mở thiệp**, không phải tất cả phiên, và cũng **không** dùng số phiên hoàn tất. Chỉ tính trạng thái RSVP trên các phiên `invitation_opened = TRUE` thuộc cửa sổ 90 ngày; chưa trả lời là phần còn lại.
7. Link mặc định hiện hỏi **tên và quan hệ tự khai**, nhưng mỗi bản ghi vẫn là **một phiên**, không phải một người duy nhất. Giữ nhãn "phiên/lượt" và **không** triển khai `visitor_id`, cookie định danh dài hạn, đăng nhập hoặc gộp `DISTINCT viewer_name` trong V5.
8. Thanh RSVP phải là **100% stacked bar** có chú thích 4 loại, số lượng thực tế và phần trăm; không được tự giả định các tổng cũ đều nằm trong tập mẫu số mới.
9. Giữ hai profile **Huy** và **Lina** độc lập theo `INVITATION_PROFILE` và quyền admin hiện tại. Summary không chịu tác động bởi bộ lọc/bảng danh sách người nhận ở dưới (giữ hành vi cũ).
10. Chỉ sửa UI và query aggregate cần thiết; giữ cùng endpoint `GET /api/admin?action=summary&profile=...`, cơ chế kiểm tra membership/RLS và truy vấn một lượt RPC. Không thêm thư viện chart nặng nếu CSS/SVG bản địa đủ dùng.

## 2. Căn cứ repo và phần cần sửa

Đã đối chiếu nhánh `main` theo cấu trúc hiện tại:

| Vị trí | Hiện trạng | Thay đổi V5 |
|---|---|---|
| `src/admin/main.js`, `renderSummary(counts)` | Render **10 card** link cá nhân hóa và **6 card** link mặc định, gồm các card RSVP rời rạc | Thay bằng 1 donut, 3 KPI, 1 thanh RSVP cho phần cá nhân hóa; 3 KPI + 1 thanh RSVP cho phần mặc định |
| `src/admin/main.js`, `loadSummary()` | Một request summary, giữ kiểm tra `summaryGeneration` / `profile`, lỗi summary độc lập với bảng người nhận | **Giữ nguyên** cơ chế chống response cũ, abort/retry và refresh; chỉ thay render/schema validation khi cần |
| `src/admin/styles.css` | `.stats` là CSS Grid 4 cột, card `.stat` đơn giản | Thêm class mới cho layout hai cột, donut, stacked bar, chú thích và responsive |
| `api/admin.js` | `action=summary` gọi RPC `invitation_admin_summary(p_actor,p_profile)` và trả dữ liệu | Giữ route, auth, `Server-Timing`, response `no-store`; chỉ dùng object mới của RPC |
| `supabase/migrations/20261116170556_admin_summary.sql` | `yes/maybe/no` cá nhân hóa đếm **toàn bộ** `recipient_progress`; anonymous RSVP đếm **toàn bộ** `anonymous_sessions` 90 ngày | **Tạo migration mới** thay thế định nghĩa RPC, bổ sung aggregate RSVP đã lọc theo mẫu số tương ứng |
| `tests/database.test.js`, `tests/admin-summary-api.test.js` | Kiểm tra tính đúng, profile scope, quyền truy cập và một lần RPC | Thêm test mới cho RSVP filter, tính phần chưa trả lời, trường hợp cạnh và tính đúng thuộc profile |
| `docs/` | Tài liệu đặc tả V1–V4 | Bổ sung V5 và cập nhật tài liệu dashboard nào đang mô tả layout cũ khi triển khai |

> **Quan trọng:** Không sửa đè một file migration đã áp dụng lên hosted DB. Khi code, agent tạo **migration mới** theo quy ước/CLI hiện hành để `CREATE OR REPLACE FUNCTION` cho summary RPC; giữ nguyên chữ ký, quyền `service_role` và policy đang có.

## 3. Layout mục tiêu (desktop)

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ TỔNG QUAN LỜI MỜI · [Profile hiện tại]                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│ 01. LINK CÁ NHÂN HÓA                                         Tổng: 62 mã   │
│                                                                             │
│ ┌──────────────────────────────────┐ ┌────────────────────────────────────┐ │
│ │ Tình trạng gửi thiệp             │ │ Đã tương tác              48     │ │
│ │                                  │ ├────────────────────────────────────┤ │
│ │       ◉ 85,5% đã gửi             │ │ Đã mở thiệp              44      │ │
│ │                                  │ ├────────────────────────────────────┤ │
│ │ Đã gửi: 53    Chưa gửi: 9        │ │ Đã hoàn tất đầu          25      │ │
│ └──────────────────────────────────┘ └────────────────────────────────────┘ │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ KHẢ NĂNG THAM DỰ · Trong các mã đã gửi                       [r]/53     │ │
│ │ [  Sẽ đến  ][Chưa chắc][Không đến][       Chưa trả lời        ]          │ │
│ │ 4 chú thích: màu • tên trạng thái • số lượng • % trên 53                │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────────────────┤
│ 02. LINK MẶC ĐỊNH                                        90 ngày gần nhất │
│                                                                             │
│ ┌──────────────────────┐ ┌──────────────────────┐ ┌─────────────────────┐   │
│ │ Phiên truy cập  219  │ │ Phiên mở thiệp 101   │ │ Phiên hoàn tất 62 │   │
│ └──────────────────────┘ └──────────────────────┘ └─────────────────────┘   │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ KHẢ NĂNG THAM DỰ · Trong các phiên đã mở thiệp              [r]/101     │ │
│ │ [  Sẽ đến  ][Chưa chắc][Không đến][       Chưa trả lời        ]          │ │
│ │ 4 chú thích: màu • tên trạng thái • số lượng • % trên 101               │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│ * Mỗi tên khách link mặc định là tên tự khai theo phiên; không xác thực.   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.1. Link cá nhân hóa

- Heading: **"01. Link cá nhân hóa"**, subheading **"62 mã người nhận"** (động theo DB).
- **Card donut bên trái**, tiêu đề "Tình trạng gửi thiệp". Chính giữa donut: tỷ lệ đã gửi `%` một chữ số thập phân, nhãn "đã gửi". Bên cạnh/dưới là hai legend **Đã gửi (53)** và **Chưa gửi (9)**.
- Donut tính `sent / total`, tổng = `sent + unsent`. Link vô hiệu hóa vẫn thuộc tổng nếu quy định tổng cũ chưa đổi. 0 tổng: hiển thị `0` và placeholder "Chưa có mã người nhận"; **không hiển thị `NaN%`**.
- **Cột KPI bên phải** gồm 3 hàng gọn: Đã tương tác, Đã mở thiệp, Đã hoàn tất đầu. Giá trị lớn, tỷ lệ nhỏ `count / total` như demo. Ba mốc không cộng lại hoặc suy diễn bắt buộc thuộc cùng một funnel. 
- Dưới cùng là thanh RSVP (tách khỏi donut) với **mẫu số `sent`**. Tiêu đề "Khả năng tham dự", phụ đề "Trong N mã đã gửi", bên phải `responded/sent` và phần trăm đã trả lời.

### 3.2. Link mặc định

- Heading **"02. Link mặc định"**, phụ đề **"90 ngày gần nhất"**.
- Ba KPI theo một hàng: **Phiên truy cập**, **Phiên mở thiệp**, **Phiên hoàn tất**. Giá trị và tỷ lệ mở thiệp/hoàn tất trên `visits` được giữ theo thống kê phiên (có thể có nhiều phiên của cùng một người).
- Thanh RSVP với **mẫu số `anonymous.invitation`**. Phụ đề **"Trong N phiên đã mở thiệp"**, bên phải `responded/N`, % đã trả lời, 4 trạng thái và legend tương tự khu vực cá nhân hóa.
- Ghi chú ngắn: "Link mặc định tính theo phiên truy cập trong 90 ngày. Tên và quan hệ do khách tự khai; không phải số người duy nhất." **Không ghi "219 người"**.

### 3.3. Responsive

- Desktop `>= 900px`: donut và 3 KPI đặt hai cột; mỗi thanh RSVP toàn chiều ngang.
- Tablet `600–899px`: donut / KPI có thể xếp dọc nếu thiếu diện tích, 3 KPI link mặc định vẫn có thể 3 cột nếu không tràn.
- Mobile `< 600px`: từng khối xếp dọc; donut + legend không cắt chữ; KPI thành 1–2 cột tùy chiều rộng; legend RSVP 2 cột; thanh xếp đủ 100% container; không tràn ngang viewport.
- Trên mobile, vẫn hiển thị **đầy đủ số lượng/nhãn**; không chỉ dùng màu để truyền đạt ý nghĩa. Không làm bảng người nhận bị thay đổi CSS ngoài ý muốn.

## 4. Định nghĩa và công thức số liệu (ràng buộc bắt buộc)

### 4.1. Link cá nhân hóa

Đối với profile đang chọn `p_profile`:

| Tên hiển thị | Nguồn | Định nghĩa |
|---|---|---|
| Tổng mã | `public.recipients` | `COUNT(*) WHERE profile_id = p_profile` |
| Đã gửi | `public.recipients.sent_at` | `COUNT(*) FILTER (WHERE sent_at IS NOT NULL)` |
| Chưa gửi | `public.recipients.sent_at` | `COUNT(*) FILTER (WHERE sent_at IS NULL)` |
| Đã tương tác | `public.recipient_progress` | Số mã đã có record progress như RPC hiện tại |
| Đã mở thiệp | `recipient_progress.first_invitation_opened_at` | Khác `NULL`, giữ định nghĩa hiện tại |
| Đã hoàn tất đầu | `recipient_progress.first_completed_at` | Khác `NULL`, giữ định nghĩa hiện tại |
| RSVP: Sẽ đến | `recipients JOIN recipient_progress` | `sent_at IS NOT NULL` và `latest_attendance_choice='yes'` |
| RSVP: Chưa chắc | Tương tự | `sent_at IS NOT NULL` và `'maybe'` |
| RSVP: Không đến | Tương tự | `sent_at IS NOT NULL` và `'no'` |
| RSVP: Chưa trả lời | Tính từ số đã gửi | `sent - yes - maybe - no` (trong **tập đã gửi**) |

**Ghi chú:** `sent_at` là thao tác đánh dấu thủ công. Người xem có thể truy cập link chưa được đánh dấu Đã gửi. Không đem RSVP của link chưa đánh dấu vào thanh RSVP này, cũng không tự động bật "đã gửi" khi phát sinh tương tác.

### 4.2. Link mặc định

Trên `public.anonymous_sessions`, điều kiện chung `profile_id=p_profile AND started_at >= now()-interval '90 days'`:

| Tên hiển thị | Định nghĩa |
|---|---|
| Phiên truy cập | `COUNT(*)` |
| Phiên mở thiệp | `COUNT(*) FILTER (WHERE invitation_opened)` |
| Phiên hoàn tất | `COUNT(*) FILTER (WHERE completed)` |
| RSVP: Sẽ đến | `COUNT(*) FILTER (WHERE invitation_opened AND latest_attendance_choice='yes')` |
| RSVP: Chưa chắc | Tương tự `'maybe'` |
| RSVP: Không đến | Tương tự `'no'` |
| RSVP: Chưa trả lời | `invitation - yes - maybe - no` (trong **tập đã mở thiệp**) |

- Mỗi phiên được đếm **một lần**, lấy lựa chọn mới nhất đã lưu trong phiên. Không suy ra `visitor_id`, không gộp theo `viewer_name`, không đo người duy nhất.
- Không yêu cầu `completed = TRUE` để lấy RSVP: có thể chọn tham dự rồi thoát trước node kết thúc.
- Không điều chỉnh mốc 90 ngày hoặc chính sách retention hiện tại trong V5.
- Nếu có dữ liệu bất thường (`latest_attendance_choice` đã có nhưng `invitation_opened=false`) thì **loại khỏi thanh RSVP đã mở thiệp** và ghi nhận kiểm thử, không âm thầm đưa vào mẫu số mới.

### 4.3. Công thức UI chung

Cho mỗi nhóm RSVP `base`, `yes`, `maybe`, `no` đã được **SQL lọc đúng tập**:

```js
const responded = yes + maybe + no;
const unanswered = base - responded;
const responseRate = base > 0 ? responded / base : 0;
const percent = n => base > 0 ? 100 * n / base : 0;
```

- Ràng buộc số liệu: `base >= 0`, cả 4 nhóm là số nguyên không âm, `yes+maybe+no+unanswered = base`.
- Không dùng `Math.max(0, base - responded)` để **che lỗi logic** trong SQL: cần báo cảnh báo dữ liệu/schema nếu `responded > base`; render an toàn và để agent tìm nguyên nhân.
- Một màu cho từng trạng thái (xanh lá, vàng hổ phách, đỏ nhạt, xám trung tính). Số lượng/nhãn luôn hiện bằng text.
- Percent có thể làm tròn một chữ số thập phân. Tổng phần trăm sau làm tròn đôi khi thành 99,9/100,1%; thanh lấy **tỉ lệ số tuyệt đối**, không dùng số phần trăm đã làm tròn để quyết định độ rộng.

## 5. Minh họa dữ liệu từ screenshot (không hardcode vào sản phẩm)

### 5.1. Các số hiện có

| Nguồn | Tổng | Đã gửi | Chưa gửi | Tương tác | Mở thiệp | Hoàn tất | Tổng RSVP cũ (không lọc) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Link cá nhân hóa | 62 mã | 53 | 9 | 48 | 44 | 25 | 22 yes, 5 maybe, 3 no |
| Link mặc định | 219 phiên | — | — | — | 101 | 62 | 46 yes, 9 maybe, 8 no |

### 5.2. Những số **chưa đủ cơ sở để khẳng định**

- `30/53` và các thành phần `22/5/3/23` là **minh họa thiết kế**, chỉ chính xác nếu cả 30 mã RSVP cũ đều thuộc 53 mã đã được admin đánh dấu Đã gửi.
- `63/101` và `46/9/8/38` là **minh họa thiết kế**, chỉ chính xác nếu cả 63 phiên đã trả lời đều thuộc 101 phiên `invitation_opened=true`.
- Coding agent **không được giữ nguyên hai tử số 30, 63 hoặc phần chưa trả lời 23, 38** khi chưa chạy SQL lọc thật. Đọc kết quả RPC mới để hiển thị chính xác; nếu số thay đổi so với demo là điều được mong đợi.
- Những số 53, 9, 48, 44, 25, 219, 101, 62 cũng là ảnh chụp một thời điểm, **không được hardcode**.

## 6. Hợp đồng API / dữ liệu mới

Giữ API đã có: `GET /api/admin?action=summary&profile=huy|lina`.

Giữ nguyên các trường hiện tại cho compatibility, nhất là `total`, `sent`, `unsent`, `opened`, `invitation`, `completed`, `yes`, `maybe`, `no`, `anonymous.visits`, `anonymous.invitation`, `anonymous.completed`, `anonymous.yes`, `anonymous.maybe`, `anonymous.no`.

**Bổ sung, không ghi đè các trường cũ** (các số cũ vẫn có thể được thành phần khác sử dụng):

```json
{
  "total": 62,
  "sent": 53,
  "unsent": 9,
  "opened": 48,
  "invitation": 44,
  "completed": 25,
  "sentRsvp": {
    "base": 53,
    "yes": 0,
    "maybe": 0,
    "no": 0
  },
  "anonymous": {
    "visits": 219,
    "invitation": 101,
    "completed": 62,
    "openedRsvp": {
      "base": 101,
      "yes": 0,
      "maybe": 0,
      "no": 0
    }
  }
}
```

**Cảnh báo:** Các số `0` ở hai object `Rsvp` trong JSON chỉ là **placeholder schema**, tuyệt đối không phải số thống kê thật; tính từ database. Có thể đặt tên khác nhưng phải nhất quán giữa SQL/UI/test. Không trả tên người nhận, nội dung hội thoại hoặc PII trong summary.

### 6.1. Hướng triển khai RPC

Đây là **pseudocode định hướng**, không phải migration SQL hoàn chỉnh. Agent phải đối chiếu migration đang áp dụng trước khi viết:

```sql
-- Personalized RSVP: count only recipients marked as sent.
SELECT
  COUNT(*) AS base,
  COUNT(*) FILTER (WHERE p.latest_attendance_choice = 'yes') AS yes,
  COUNT(*) FILTER (WHERE p.latest_attendance_choice = 'maybe') AS maybe,
  COUNT(*) FILTER (WHERE p.latest_attendance_choice = 'no') AS no
FROM public.recipients r
LEFT JOIN public.recipient_progress p
  ON p.profile_id = r.profile_id AND p.recipient_id = r.id
WHERE r.profile_id = p_profile AND r.sent_at IS NOT NULL;

-- Default RSVP: count only invitation-opened sessions in the retention window.
SELECT
  COUNT(*) AS base,
  COUNT(*) FILTER (WHERE latest_attendance_choice = 'yes') AS yes,
  COUNT(*) FILTER (WHERE latest_attendance_choice = 'maybe') AS maybe,
  COUNT(*) FILTER (WHERE latest_attendance_choice = 'no') AS no
FROM public.anonymous_sessions
WHERE profile_id = p_profile
  AND started_at >= now() - interval '90 days'
  AND invitation_opened = true;
```

- Thực thi những aggregate này **cùng một RPC** và snapshot với summary cũ, có thể bổ sung CTE tránh quét lặp nếu cần.
- `recipient_progress` là một record trên `(profile_id, recipient_id)` theo schema; giữ join keys đầy đủ để tránh nhân bản hàng.
- Function dùng `SECURITY INVOKER`, membership check theo `p_actor` và `p_profile`; execute chỉ `service_role` như hiện tại. **Không** mở quyền đọc trực tiếp bảng recipients/session cho client.
- Giữ `api/admin.js` kiểm tra authenticated membership trước khi gọi RPC, không bỏ security chỉ vì dashboard là aggregate.
- Trước khi migration production, chạy test trên local/staging và đọc changelog/docs Supabase hiện hành nếu có thay đổi kỹ thuật cần thiết.

## 7. UI components và trình bày

### 7.1. Components đề nghị

```text
AdminDashboardSummary
  PersonalizedSection
    SendStatusDonut
    EngagementKpiGroup (3 KPI)
    RsvpStackedBar (base = sentRsvp.base)
  DefaultLinkSection
    SessionKpiGroup (3 KPI)
    RsvpStackedBar (base = anonymous.openedRsvp.base)
```

- Không bắt buộc tách module riêng; có thể dùng helper hàm trong `src/admin/main.js` theo kiến trúc vanilla JS hiện có, tránh refactor lớn.
- Donut có thể dựng SVG với vòng tròn và stroke hoặc CSS `conic-gradient`, không dùng ảnh tĩnh. Chỉ dùng các giá trị từ API.
- Dùng `aria-label` mô tả biểu đồ; legend là text và số thật. Với screen reader, đặt thêm tóm tắt dạng văn bản, không chỉ một hình tròn.
- Stacked bar dùng DOM flex (`flex` theo số tuyệt đối) hoặc SVG, có ít nhất bốn màu và bốn legend; `role="img"` hoặc `aria-label` mô tả toàn bộ phần trăm, đồng thời legend text vẫn đọc được.
- Segment giá trị 0 không tạo khoảng màu sai lệch, không có vạch giả. Thanh `base=0` dùng trạng thái trống thông báo, không vẽ một vùng 100% "Chưa trả lời" khi mẫu số bằng 0.
- Dải màu gợi ý: `#428772` (yes/sent), `#D8A34F` (maybe), `#C57878` (no), `#D7D9D5` (unanswered), `#C9BEB0` (unsent). Đảm bảo tương phản của chữ và viền trên nền sáng hiện tại.
- Không thêm mô tả dài trong từng card; đưa trợ giúp ngắn dưới mỗi section hoặc tooltip/accessible explanation. Định nghĩa ở phần 4 phải còn có thể đọc được.

### 7.2. Text/nhãn cụ thể

**Cá nhân hóa:**

- `01. Link cá nhân hóa` · `{total} mã người nhận`
- `Tình trạng gửi thiệp` · `{sent} Đã gửi` · `{unsent} Chưa gửi`
- `Đã tương tác` · `Đã mở thiệp` · `Đã hoàn tất đầu`
- `Khả năng tham dự` · `Trong {sentRsvp.base} mã đã gửi`
- `{responded}/{sentRsvp.base} đã trả lời` · `% đã trả lời`
- `Sẽ đến` · `Chưa chắc` · `Không đến` · `Chưa trả lời`

**Mặc định:**

- `02. Link mặc định` · `90 ngày gần nhất`
- `Phiên truy cập` · `Phiên mở thiệp` · `Phiên hoàn tất`
- `Khả năng tham dự` · `Trong {anonymous.openedRsvp.base} phiên đã mở thiệp`
- `{responded}/{anonymous.openedRsvp.base} đã trả lời`
- `Mỗi phiên truy cập là một lần xem; tên và quan hệ do khách tự khai, không dùng để xác định người duy nhất.`

### 7.3. Cập nhật, lỗi và điều hướng

- Chuyển profile Huy/Lina: xóa nội dung summary cũ khi kết quả mới tới và chỉ render khi `ticket/profile` khớp; hiện loading riêng cho summary; không chờ bảng người nhận.
- Lọc/paginate bảng người nhận **không** làm summary đổi mẫu số (toàn profile).
- Admin đánh dấu gửi/hủy gửi: refresh cả summary; donut, RSVP mẫu số và trạng thái cập nhật ngay sau lần lưu hợp lệ.
- Khi request summary thất bại: hiện retry trên summary; bảng người nhận và quản lý lời chúc vẫn hoạt động; không hiển thị số cache của profile khác.
- Giữ locale `vi-VN`, admin responsive, focus states và nút hoạt động keyboard hiện có.

## 8. Test bắt buộc

1. **Tổng gửi:** tổng = sent + unsent; inactive recipient vẫn nằm trong tập nếu quy định cũ đang tính.
2. **Chưa gửi có RSVP:** ít nhất một người nhận chưa đánh dấu gửi đã chọn `yes`. Không được cộng vào `sentRsvp.yes`. Mẫu số vẫn chỉ gồm mã đã gửi.
3. **Đã gửi chưa có progress:** có trong `sentRsvp.base`, được xếp `Chưa trả lời`.
4. **RSVP đổi ý:** cùng một mã từ maybe sang yes, summary chỉ đếm latest choice, không đếm hai lần.
5. **Default chưa mở thiệp nhưng có RSVP:** mô phỏng dữ liệu sai lệch/cũ, không cộng vào `openedRsvp`.
6. **Default mở thiệp nhưng chưa trả lời:** có trong mẫu số và nhóm `Chưa trả lời`.
7. **Default mở thiệp, trả lời nhưng chưa hoàn tất:** được tính vào nhóm RSVP, chứng minh mẫu số không phải completed.
8. **Cửa sổ 90 ngày:** phiên cũ hơn 90 ngày bị loại khỏi tất cả KPI/RSVP default; theo cùng logic `started_at` hiện có.
9. **Hai profile:** Huy/Lina và admin có quyền từng profile không lẫn nhau.
10. **Zero state:** không có recipients, không có phiên mở thiệp, mọi chart không có NaN, Infinity hoặc thanh màu giả.
11. **Quyền:** anon/authenticated trực tiếp không được đọc bảng; API summary yêu cầu cookie admin và membership; RPC membership check, không nới permissions.
12. **Responsive:** desktop / mobile, zoom 200%, keyboard focus, aria descriptions, nhìn được đủ bốn trạng thái kể cả segment nhỏ.
13. **Stale responses:** đổi profile liên tục trong khi API chậm không thể hiển thị số liệu profile trước; lỗi summary không chặn danh sách.
14. **Không hồi quy:** bảng recipient, form sửa/đánh dấu gửi, trang admin lời chúc, lịch sử phiên, hội thoại người xem, thiệp, parking và V4 hoạt động như cũ.

### 8.1. Những bất biến phải assert

```text
personalized.total === personalized.sent + personalized.unsent
personalized.sentRsvp.base === personalized.sent
personalized.sentRsvp.yes + maybe + no <= personalized.sentRsvp.base
anonymous.openedRsvp.base === anonymous.invitation
anonymous.openedRsvp.yes + maybe + no <= anonymous.openedRsvp.base
```

Số `Chưa trả lời` của mỗi thanh là phần còn lại trong mẫu số tương ứng. Nếu invariant sai, cần phát hiện và sửa query/schema, không làm tròn để che giấu.

## 9. Phân chia công việc cho coding agent

### Task A — Data contract + migration

- Đối chiếu migration/RPC live/local, thêm object `sentRsvp` và `anonymous.openedRsvp` theo phần 6, không xóa trường cũ.
- Viết migration **mới**, giữ security invoker, membership, RLS, một request RPC.
- Bổ sung fixture và integration tests ở `tests/database.test.js` cho hai tập lọc.

### Task B — Admin renderer

- Refactor nhỏ `renderSummary()` thành hai section rõ ràng, 1 donut, 3 KPI, 1 RSVP mỗi section; không render lại 16 card cũ.
- Viết helper `renderDonut`, `renderKpi`, `renderRsvpBar`, `formatPercent` và xử lý zero state.
- Không hardcode dữ liệu demo; không xử lý danh tính người bằng `viewer_name`.

### Task C — CSS và accessibility

- CSS responsive mới đặt riêng class tránh chạm `.panel`, `.stats` dùng nơi khác.
- Donut/RSVP có text thay thế, legend và độ tương phản phù hợp; tab/zoom/mobile ổn.

### Task D — QA và tài liệu

- Chạy toàn bộ test hiện có cùng test mới, build theo cả hai profile (nếu thay shared assets/bundle), smoke test admin dashboard.
- Kiểm tra các số từ response DB thật sau migration; đảm bảo `sentRsvp` và `openedRsvp` **không copy** `yes/maybe/no` cũ nếu mẫu số khác.
- Cập nhật tài liệu admin/phase nếu chúng còn mô tả 16 card, đặt tên thay đổi V5 và ghi rõ evidence.
- **Không tự deploy/push/áp migration production** nếu chưa được giao triển khai.

## 10. Acceptance checklist

- [ ] Link cá nhân hóa có donut Đã gửi/Chưa gửi và các con số cạnh donut.
- [ ] Không còn hai card riêng Đã gửi/Chưa gửi hay ba card RSVP riêng lẻ.
- [ ] Có đúng 3 KPI tương tác/mở thiệp/hoàn tất cho link cá nhân hóa.
- [ ] Thanh RSVP cá nhân hóa dùng **duy nhất** tập mã đã gửi.
- [ ] Link mặc định có đúng 3 KPI phiên truy cập/mở thiệp/hoàn tất.
- [ ] Thanh RSVP link mặc định dùng **duy nhất** tập phiên đã mở thiệp trong 90 ngày.
- [ ] `Chưa trả lời` được tính từ đúng mẫu số và các nhóm RSVP đã lọc.
- [ ] Không hardcode 30/53, 63/101 hoặc số liệu từ ảnh minh họa.
- [ ] Phần link mặc định ghi "phiên", không gọi "người duy nhất".
- [ ] UI hoạt động desktop/mobile; donut/stacked bar đọc được bằng text và bàn phím/screen reader.
- [ ] API/RPC giữ profile scope, membership, RLS, `no-store`, retry và isolation khi chuyển profile.
- [ ] Hai profile Huy/Lina và các tính năng V1–V4 không hồi quy.

---

## 11. Prompt ngắn để giao coding agent

> Triển khai `SPEC-v5.md` trên repo `huynguyentuank22/graduation-web`, đọc `AGENTS.md`, `docs/AGENTS.md`, `docs/SPEC.md` và các tài liệu admin liên quan. Phạm vi chỉ là dashboard thống kê admin và RPC summary. Tạo donut gửi thiệp (sent/unsent), 3 KPI cá nhân hóa, 3 KPI link mặc định và hai thanh RSVP. RSVP cá nhân hóa chỉ tính mã `sent_at IS NOT NULL`; RSVP mặc định chỉ tính `anonymous_sessions.invitation_opened=true` trong 90 ngày. Không dùng tổng RSVP chưa lọc để chia cho mẫu số mới. Giữ mẫu số link mặc định là **phiên mở thiệp**, không suy diễn người duy nhất từ tên. Viết migration mới giữ nguyên bảo mật và one-RPC, bổ sung tests, QA responsive, không thay flow hội thoại hay phần guestbook. Không push/deploy production nếu chưa được giao.
