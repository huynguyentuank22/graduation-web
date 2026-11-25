> **Điều chỉnh theo yêu cầu Huy:** Màn thiệp cuối giữ BG-01 sân trường với lớp phủ tối. Thiệp đứng yên, tự scale toàn bộ theo chiều rộng và chiều cao viewport, không cuộn; yêu cầu này ưu tiên hơn các mục cho phép cuộn bên dưới. Lớp nền thiệp phủ toàn bộ dynamic viewport; nền của `#app` và root bên ngoài lớp này cũng dùng BG-01 phủ tối để không lộ màu xanh phẳng ở mép dưới mobile. Trên màn hình quá nhỏ, chữ sẽ nhỏ theo tỷ lệ fit toàn bộ thiệp.

# SPEC.md — Pixel Graduation Invitation

> **Tình trạng gửi thiệp:** Biểu đồ và chú thích đã gửi/chưa gửi chỉ tính các link cá nhân đang hoạt động.

> **Nhãn phân trang admin:** Hiện khoảng dòng thực tế/tổng kết quả, ví dụ “Hiển thị 1–25 / tổng 68 · Trang 1”, để phân biệt số dòng mỗi trang với tổng đã lọc. Không có dòng thì hiện0–0.

> **Phân trang bảng admin:** Mặc định25 kết quả/trang; chọn25/50/100/125/150 tại “Mỗi trang”. Đổi số lượng tự tải lại từ trang1, giữ bộ lọc; chỉ tải danh sách, không tải lại summary. API dùng cùng pageSize cho offset hai nguồn và giới hạn tối đa150, cache phân biệt pageSize. Nếu offset của nguồn link mặc định vượt số dòng nguồn đó, coi nguồn này là rỗng và tiếp tục lấy link cá nhân; không biến trang hợp lệ của bảng gộp thành lỗi. Lựa chọn chỉ giữ trong phiên trang, không lưu vào trình duyệt.

> **Legend RSVP:** Mỗi mục có box viền mảnh và góc bo, nhãn/tỷ lệ bên trái, số căn phải như bố cục ban đầu; các box có khoảng cách để dễ phân biệt.

> **Căn chart gửi thiệp19/11:** Căn giữa cả cụm donut và chú thích đã/chưa gửi trong panel theo chiều ngang; tiêu đề panel giữ căn trái.

> **Mốc thống kê release (quyết định19/11):** Dashboard Huy/Lina tính hoạt động từ23:52 ngày16/11/2026 UTC+7, bao gồm đúng mốc. Tổng mã/active/sent/unsent vẫn là trạng thái quản lý hiện tại. Link cá nhân tính hoạt động/mở thiệp/hoàn tất và RSVP cuối phát sinh sau mốc; phiên cũ tiếp tục sau mốc vẫn tính phần sau, không lọc theo first_* cũ. Link mặc định chỉ tính phiên bắt đầu từ mốc và trong90ngày. Giữ nguyên lịch sử và payload legacy; RPC thêm statisticsStartedAt/sinceRelease để UI đọc số mới và hiện mốc. Aggregate riêng không chứa tên giữ số liệu cá nhân sau khi log90ngày được dọn, không reset dữ liệu gốc. Chi tiết: [thống kê release](phase-33-v5-dashboard-summary/RELEASE-START.md).

> **Bố cục dashboard theo ảnh tham chiếu19/11:** Giữ màu sáng. Donut gửi thiệp bên trái, nhãn và số đã/chưa gửi ở cạnh phải; ba KPI cá nhân xếp dọc, nhãn/tỷ lệ trái và số phải. Header RSVP đặt tiêu đề/mẫu số trái, tổng đã trả lời và tỷ lệ phải; legend đặt nhãn/tỷ lệ trái, count phải. Khoảng cách giữa summary panels và bảng là10px. Mobile vẫn reflow và giữ đầy đủ count/mẫu số.

> **Dashboard V5:** [SPEC-v5](SPEC-v5.md) chốt dashboard thống kê mới, RSVP cá nhân hóa trong tập mã đã gửi và RSVP mặc định trong tập phiên đã mở thiệp90ngày. Đã triển khai local theo [phase32–35](V5-IMPLEMENTATION.md), apply migration hosted và đối chiếu aggregate Huy/Lina ngày19/11; xem [kết quả và giới hạn](phase-35-v5-dashboard-qa/RESULTS.md). Chưa push/deploy UI. Mô tả card dashboard cũ bên dưới là baseline trước V5, được thay bởi SPEC-v5.

> **Khoảng cách form thêm lời chúc admin:** Thu gọn mép trên/header, counter/nội dung/cách ký, ghi chú ngày giờ và nút Ghim bằng gap10px, header12px và bỏ margin/status rỗng dư.

> **Ngày giờ lời chúc admin:** Form Thêm lời chúc có giờ hh:mm và ngày dd/mm/yy tùy chọn, theo UTC+7, năm 2000–2099. Bỏ trống cả hai dùng giờ gửi, điền một ô phải điền đủ hai ô/ngày hợp lệ. Thay thời gian hiển thị created_at và thứ tự note, không lên lịch đăng; bài vẫn công khai ngay. Nhật ký giữ thời gian thao tác thật và ghi thêm thời gian hiển thị đã chọn. Khách không có quyền đặt thời gian này.

> **Admin thêm lời chúc:** Owner/editor có nút Thêm lời chúc trong bảng quản lý, nhập 2–500 ký tự/tối đa 8 dòng, ẩn danh hoặc ký tên 1–80 ký tự, chọn xanh/đỏ/tím/vàng/hồng. Bài hợp lệ công khai ngay, có nhật ký admin trong cùng transaction và nonce chống gửi trùng. Viewer chỉ xem; profile/membership được kiểm tra ở API và RPC. Admin dùng rate limit ghi admin, không dùng quota khách theo IP. Không giả danh một recipient hoặc tự gán tên người nhận.

> **Tên người gửi lời chúc trong admin:** Bài gửi mới lưu riêng tên tự khai và quan hệ của khách link mặc định, hoặc tên theo link cá nhân do server resolve, bên cạnh tên ký công khai. Chỉ admin đúng profile đọc senderContext; public và owner DTO không chứa thông tin này. Retry/edit không thay snapshot ban đầu. Bài cũ thiếu metadata không tự ghép theo tên/IP/thời gian. Migration 20261118084506 đã áp dụng hosted; kiểm tra bằng transaction rollback.

> **Nhật ký quản trị:** Hiện thời gian, email admin, hành động, người nhận/lời chúc liên quan và thay đổi trước → sau bằng tiếng Việt; không hiện JSON. Có nút xem thêm, mỗi lần 100 thao tác, luôn giới hạn theo profile và membership hiện hành.

> **Lịch sử admin 18/11:** Hiển thị thời gian máy chủ ghi nhận, lời thoại theo sourceNodeId và câu trả lời hoặc câu tự nhập. Dùng bản hiện hành hoặc bản lưu từ Git trong server/data/dialogue-history.json theo đúng profile/revision; nếu không đủ dữ liệu thì ghi rõ. Chỉ tải lời thoại khi bấm Đọc hội thoại lần này; không tự hiện lời thoại lượt gần nhất. Tên/xưng hô link cá nhân dùng hồ sơ hiện tại và có thể khác lúc khách xem; thời gian có thể trễ do gửi lại sau mất mạng. Không hiện chi tiết kỹ thuật.

> **Admin 18/11:** Bảng gộp các lượt link mặc định có tên tự khai cùng các link cá nhân, ưu tiên các lượt mặc định trước. Mỗi lượt mặc định là một dòng, có quan hệ, nhóm hội thoại và lịch sử phiên; không có thao tác sửa/link/gửi. Lọc tên, nhóm, tiến trình, lựa chọn và loại link áp dụng theo nguồn; lọc trạng thái và gửi chỉ gồm link cá nhân. Bỏ nút CSV và Câu tự nhập; xem câu tự nhập trong lịch sử từng phiên. Thống kê hai nguồn vẫn tách biệt.

> **Form link mặc định:** Bỏ dòng thông báo lưu tên/xưng hô theo yêu cầu chủ thiệp. Không chừa hàng status rỗng trước nút bắt đầu; nền sân trường phủ hết viewport. Form scale đồng đều theo cả chiều rộng và chiều cao để nằm trọn màn hình, không cuộn ngang/dọc; cập nhật khi resize/visualViewport thay đổi.

> **V4:** [SPEC-v4](SPEC-v4.md) và [V4-IMPLEMENTATION](V4-IMPLEMENTATION.md) mô tả phase27–30. Phase 31 bổ sung form tự khai cho link mặc định; khách bắt buộc nhập tên và chọn quan hệ. Anh/chị/thầy → senior, em → junior, bạn → friend. Tên/quan hệ tự khai được lưu cùng phiên anonymous 90 ngày và xem trong admin; không tạo recipient giả, không lưu IP/fingerprint/raw URL. Link `?to=` hợp lệ không hiện form. Lời chúc hợp lệ công khai ngay; admin có thể ẩn, guest edit không tự hiện lại bài đã ẩn. Chưa tự push/deploy.

> **Sửa giao diện lưu bút theo phản hồi 17/11:** Không phóng nền portrait gỗ thành cả modal. Header parchment tách bảng gỗ CSS dịu, list hai/một cột, composer là giấy ghim tối đa620px ở giữa với nút gửi gọn ở desktop. Giấy/ghim dùng nguồn đã cung cấp; notice dễ đọc nhưng không lấn form. Một vùng cuộn trên mobile. Khi API404 hiển thị lỗi kết nối riêng, giữ nội dung nhập; local server cần restart khi thêm route mới.

> **Điều chỉnh composer tiếp theo17/11:** Bỏ hẳn dòng notice công khai/tên tự khai/retention/liên hệ dưới form. Ghim và Sửa lời chúc của mình nằm cạnh nhau trong cùng nhóm hành động. Chính sách lưu trữ/quyền sửa backend giữ nguyên.

> **Chọn bài sửa17/11:** Chỉ hiện một nút Sửa lời chúc của mình. Một bài mở thẳng editor; nhiều bài mở danh sách có preview nội dung, tên, thời gian và trạng thái để chọn. Tải riêng theo capability tối đa10 bài mỗi lần khi khách mở danh sách, không tải khi vào trang và không công khai bài hidden/pending.

> **Giới thiệu bốn nút17/11:** Chủ thiệp đã giao thêm node post_toolbar_wishes sau post_toolbar_parking rồi tới experience_complete, cho cả sáu bộ thoại. Copy lấy từ segment thứ năm của senior/junior/friend!A70 trong workbook ver4.0 đã được giao cập nhật. Revision mới và snapshot theo revision giữ checkpoint/completion/queue cũ; không đổi RSVP hay first-completion provenance.

> **Dòng kết thúc 17/11:** Chỉ node end hiện “Hết òi, quay lại từ đầu nha”, chữ nhỏ bên trái icon mũi tên cũ. Icon UI-05-SOURCE giữ nguyên 40×40 và vị trí như continue-button (bottom 8px/right 12px, padding 2px); chữ không đẩy icon. Cả dòng là button không nền/khung, bấm hoặc Enter/Space phát lại bằng cùng handler Home; giữ cờ hoàn tất và toolbar. Có focus bàn phím, vùng chạm ít nhất 44px. Copy đặt trong ui.vi.json; chừa khoảng dưới lời kết chống chồng chữ.

> **Nút thiệp theo vị trí hội thoại 17/11:** Thiệp story luôn có Tiếp tục. Thiệp mở từ toolbar khi đang ở đoạn trước thiệp có Tiếp tục, thu/bay thiệp rồi đi qua invitation tới postInvitationStartNodeId. Khi đang ở đoạn xác nhận hoặc sau đó, thiệp toolbar chỉ có Đóng thiệp, giữ nguyên node. Escape vẫn đóng overlay về node gốc. Giữ gate toolbar lần đầu và không tự chọn RSVP/đánh dấu hoàn tất. Tracking dùng transition invitation_shortcut rồi transition hậu thiệp, giữ cùng phiên; snapshot cũ được bổ sung cạnh trước thiệp hợp lệ.

> **Chi tiết hội thoại 17/11:** Mỗi câu tự nhập được liên kết UUID với một kết quả xử lý: phân loại, fallback kèm lý do, timeout/lỗi hoặc hủy. Log node_view lưu sourceNodeId thực tế, gồm biến thể lời kết/câu hỏi; không backfill nội dung cũ. Admin xem theo người nhận hoặc phiên mặc định với quyền profile hiện hành. Hai event chỉ bổ sung lịch sử, không cập nhật RSVP/completion thay transition. Không thêm log tải thiệp, bãi xe/Maps/điện thoại, đóng thiệp hay Home theo yêu cầu chủ thiệp. Chi tiết tại phase-24-admin-monitoring/CUSTOM-INPUT.md.

> **Tối ưu admin 17/11/2026:** Thống kê chính xác toàn profile dùng một RPC aggregate, không tải 16 count riêng. Danh sách và thống kê render độc lập; lọc/phân trang chỉ tải danh sách. Tải lại, đổi profile và ghi thay đổi tải lại các phần cần thiết. Request cũ được abort/kiểm tra generation khi đổi bộ lọc/profile hoặc đăng xuất. Dùng kết quả login để tránh gọi me trùng, giữ thông tin tài khoản trong bộ nhớ trang cho chuyển profile; mọi API vẫn xác thực và kiểm tra membership hiện hành. Không cache dữ liệu admin lên CDN/localStorage hay giảm kiểm tra quyền. Xem phase-24-admin-monitoring/PERFORMANCE.md về migration, phép đo và giới hạn.

> **Xưng hô trong UI:** chooseCeremony, inputLabel và invalidInput dùng token recipient.address (cách người mời gọi khách), theo link ?to đã resolve. Token đầu câu viết hoa, giữa câu giữ nguyên; mặc định bạn/Bạn. Tên ở lời chào/closing và cuối câu chooseCeremony Huy vẫn theo recipient.name. Nhãn accessibility và thông báo lỗi dùng cùng context, hiển thị dạng text.

> **Vị trí cụm trả lời:** Option và ô Tự nhập/Gửi neo đáy vùng chữ của khung hội thoại, giữ padding đáy hiện hành, áp dụng cả Huy/Lina. Câu nói ở phía trên; khoảng trống dư nằm giữa câu và cụm trả lời. Giữ cơ chế chiều cao khung cố định và portrait hiện tại; nội dung dài không chồng lên lựa chọn.

> **Khoảng cách địa điểm/liên hệ:** Sau địa chỉ nhiều dòng, bù khoảng trống bằng chênh lệch ô icon 36px và line-height chữ để dòng liên hệ không sát dòng địa chỉ cuối hơn các hàng thông tin phía trên. Áp dụng Huy/Lina, mobile/desktop và PNG; không giãn khoảng cách giữa hai số liên hệ.

> **Hội thoại ver4.0:** Dùng senior/junior/friend từ cay-hoi-thoai-v2-ver4.0.xlsm cho cả hai profile. Cập nhật câu mời, phản hồi trước thiệp, hướng dẫn toolbar và lời kết theo nguồn; friend/invite_custom_day chuyển happy → playful. Giữ ID, option, cạnh và điều kiện nhánh; không đổi registry hoặc schema tracking.

> **Căn icon điện thoại:** Tâm icon liên hệ căn theo line-height của dòng chữ đầu tiên, không theo chiều cao khối hai số. Tự tính lại theo line-height desktop/mobile và giữ tỷ lệ icon hiện tại.

> **Nhóm tiêu đề mobile:** Tiêu đề lễ và tên người mời nằm gần nhau trong cùng một nhóm. Space-between chia khoảng trống giữa nhóm này với các khối khác, không giãn riêng khoảng cách giữa tiêu đề và tên. Desktop giữ bố cục cũ.

> **Liên hệ Lina:** Nhãn nằm ở cột trái, danh sách liên hệ ở cột phải; số đầu ngang nhãn, số sau xuống hàng sát bên dưới và thẳng lề với số đầu, không về lề nhãn. Không dùng flex-basis 220px làm cả danh sách rơi xuống dưới nhãn. Giữ nguyên bố trí Huy.

> **Lời mời Lina:** chooseCeremony hiện chỉ giữ câu “Sự hiện diện của bạn đến chung vui là niềm hạnh phúc rất lớn đối với Vân!”. invitation-intro vẫn hỗ trợ newline trong JSON bằng white-space: pre-line, áp dụng cả thiệp và ảnh tải.

> **Thử chiều cao mobile đồng bộ Huy/Lina:** Ở viewport ≤650px, giữ rộng gốc 500px và đặt min-height thật 900px chung cho hai thiệp. Flex cột/space-between chia khoảng trống giữa các khối để thiệp Lina dài hơn; giữ cỡ chữ/icon. Nội dung dài hơn mốc tự tăng chiều cao và scale fit viewport. Desktop giữ chiều cao tự nhiên; PNG giữ nguyên kích thước khung trước transform.

> **Admin đánh dấu đã gửi:** Owner/editor tự bấm Đánh dấu đã gửi sau khi gửi link bên ngoài; copy link/khách mở thiệp không tự đổi trạng thái. Lưu sent_at riêng, hỗ trợ bỏ đánh dấu khi bấm nhầm, audit actor/thời gian, kiểm tra version. Dashboard có Đã gửi/Chưa gửi theo toàn profile; bộ lọc Gửi thiệp áp dụng danh sách, phân trang và CSV. Viewer chỉ xem. Import/sửa thông tin không ghi đè sent_at; mặc định tất cả chưa gửi, không suy từ event cũ.

> **Thử chiều rộng thiệp Huy:** Chiều rộng gốc desktop là 800px theo yêu cầu chủ thiệp (thay 840px). Chiều cao theo nội dung; giữ cơ chế scale fit viewport, Lina 700px và breakpoint mobile 500px.

> **Profile mặc định admin:** Quyền xem/quản lý lấy từ admin_memberships. Server sắp profile ưu tiên theo app_metadata.admin_default_profile (nếu nằm trong quyền đã cấp). Khi mở admin/đổi tài khoản, chọn profile ưu tiên trước; người dùng vẫn chuyển profile bình thường. Không lấy lựa chọn localStorage của tài khoản cũ làm mặc định cho tài khoản khác.

> **Tên người nhận trong thiệp:** Dùng `recipient.name` (Tên gọi trong lời chào) đã resolve từ ?to cho “Thân mời … đến chung vui”, cuối chooseCeremony Huy và “Rất mong được gặp …”. Đầu chooseCeremony Huy và đại từ trong chooseCeremony Lina dùng recipient.address theo yêu cầu xưng hô mới. Token đầu câu viết hoa chữ đầu, giữa câu giữ cách viết gốc. Không có mã/mã sai dùng “bạn” (đầu câu là “Bạn”). Story, quick view và ảnh tải cùng nội dung; tên là textContent, không HTML, không đưa tên vào filename.

> **Tải ảnh thiệp (phase 26):** Cả hai profile có nút Tải ảnh thiệp sau Tiếp tục (lần đầu) hoặc Đóng thiệp (quick view). PNG giữ nguyên chiều rộng/chiều cao khung đang xem, chỉ bỏ hàng nút và chia đều khoảng trống dọc giữa các khối nội dung; giữ bố cục responsive, xuất ở kích thước trước transform với mật độ 2x, chỉ khung/nội dung; bỏ toàn bộ hàng nút và không có sân trường/toolbar. Không đổi tiến trình khi tải; xử lý local, có trạng thái đang tạo/lỗi để thử lại. iPhone/iPad chuẩn bị ảnh trước để nút mở bảng chia sẻ trong click, người dùng chọn Lưu hình ảnh/Lưu vào Tệp; không tự ghi vào Photos. Không hỗ trợ share thì dùng download. Hủy bảng chia sẻ không coi là lỗi; đổi viewport tạo lại ảnh. Icon/viền vẽ trực tiếp lên canvas để tránh mất hình trên Safari. Chưa dùng bố cục xuất cố định.

> **Link mặc định và lượt xem tự khai (17/11/2026):** Khi tracking bật, link mặc định vẫn lưu theo session UUID trong `anonymous_sessions`/`anonymous_events`, không tạo recipient. Trước hội thoại, khách bắt buộc nhập tên và chọn quan hệ. Anh/chị/thầy route senior; em route junior; bạn route friend. Tên/quan hệ lưu ở session, tối đa 90 ngày và admin xem theo profile. Retry start giữ UUID/token và không ghi đè metadata; Home mở session mới. Admin phân biệt từng lượt, không coi là người duy nhất hoặc RSVP xác nhận. Không thu IP/fingerprint/raw URL; checkpoint chỉ có trạng thái graph. `?to` hợp lệ không hiện form. DB lookup lỗi không tự bật tracking.

> **Cập nhật hội thoại Excel ver2.0:** Áp dụng copy đã duyệt từ `cay-hoi-thoai-v2-ver2.0.xlsm` cho cả Huy/Lina. Ba nhóm senior/friend/junior dùng playful tại grad_news và đoạn dẫn/lịch trước lời mời. Giữ nguyên ý nghĩa xưng hô khi em/Em đổi thành <em>. Câu lịch Lina thêm thứ theo ngày trong event.json; không đổi dữ liệu ngày sự kiện.

> **Admin — giải thích và phản hồi thao tác:** Mỗi ô thống kê có mô tả ngay dưới số. Tổng quan tính trên toàn bộ profile, không theo bộ lọc danh sách; các mốc có thể chồng nhau, lựa chọn tham dự lấy lần gần nhất. Admin hiện thông báo nổi khi tải lại, copy link, xuất CSV, lưu người nhận, áp dụng import và đăng xuất; chỉ báo thành công sau khi thao tác tương ứng thành công. Copy bị chặn thì cho sao chép thủ công. Nút tải lại khóa trong khi chờ; lỗi hiển thị rõ.

> **Supabase/admin đã lên production Hy (16/11):** [Phase 21–25](SUPABASE-ADMIN-IMPLEMENTATION.md) dùng chung grad-web Singapore, DB là nguồn recipients khi bật supabase mode, đã nhập 58 Huy/64 Lina và owner do chủ thiệp tự tạo. [Admin production](https://grad.huynguyentuan.id.vn/admin) quản lý cả Hy/Lina theo membership, dùng chung deployment với thiệp Hy; đã cấu hình DB/tracking production và cron retention 90 ngày. Website thiệp Lina chưa redeploy đợt này; source working tree chưa commit/push. Hội thoại/event/assets vẫn trong repo. Lịch sử là hoạt động trên link, không xác thực danh tính hoặc chứng minh có mặt; Home/replay không reset first completion, retry chống trùng và DB lỗi không chặn xem thiệp. [Bằng chứng/giới hạn](phase-25-supabase-launch-qa/RESULTS.md), [vận hành](phase-25-supabase-launch-qa/OPERATIONS.md).

> **Hành vi V3 hiện hành (15/11/2026):** Hội thoại trước thiệp được giữ; thiệp có **Tiếp tục** để vào hội thoại sau thiệp. Không có nút Bỏ qua. Toolbar chỉ có icon Home / Thiệp mời / Bãi giữ xe, hiện sau story Continue và giữ khi Home phát lại; xem nhanh thiệp và parking giữ nguyên node. Panel bãi xe có sơ đồ campus bấm để phóng to; sau link Google Maps cuối cùng có đường phân cách trước nút Đóng. Tiến trình màn hình lưu local; khi tracking Supabase bật, server còn lưu lịch sử lựa chọn và mốc hoàn tất theo phase 21–25. Các storyboard V1 bên dưới là baseline lịch sử; hành vi điều hướng hiện hành theo [SPEC-v3.md](SPEC-v3.md).

> **Cá nhân hóa đã triển khai local:** Nguồn là workbook của chủ thiệp với các sheet senior/junior/friend và Xưng hô. Link ?to chọn kịch bản cùng đại từ theo đúng profile; thiếu/sai mã dùng friend, không dùng Cay hoi thoai. Dùng biểu cảm hiện có; warm → neutral, excited → happy. Registry server riêng, không public toàn danh bạ. Kết quả và giới hạn production tại [phase 20](phase-20-personalized-links-qa/RESULTS.md).

> **Rà xưng hô:** Option là lời khách, dùng đại từ tự xưng của khách; không lấy cách người mời gọi khách làm chủ ngữ “sẽ đến”. Đại từ đầu câu viết hoa, giữa câu giữ nguyên. Sửa khi import các cặp friend đối ứng bị đảo F/G và vai chủ ngữ junior ở cả câu mời xem thiệp lẫn xác nhận sau thiệp; không sửa workbook hoặc áp dụng đảo vai cho con/mẹ, senior/junior.

> **Lời chào theo tên — cập nhật tiếp theo:** Link cá nhân dùng cột C “Tên gọi trong lời chào” ở vị trí gọi tên đầu lời chào: friend/junior “Hello {tên}!”, senior “Em chào {tên}.”. Các lần gọi khách tiếp theo trong câu vẫn dùng đại từ quan hệ. Không có hoặc sai mã giữ friend “Hello bạn!”. Chủ thiệp đã cho phép sửa workbook để đồng bộ lời chào, ID typo và các vai xưng hô đã sửa; giới hạn không ghi workbook của đợt import trước không áp dụng cho lần cập nhật được giao này. Không chạy macro.

> **Cập nhật 12/11/2026 — ưu tiên hơn phần mô tả một ngày bên dưới:** Huy cho biết sẽ dự **hai lễ**. [Thông báo chính thức của Trường Đại học Bách khoa](https://hcmut.edu.vn/tintuc/thong-bao-to-chuc-le-tot-nghiep-thang-11-nam-2026) ghi lễ cấp Trường ngày **27/11/2026**, đón khách từ **07:00**, chương trình từ **07:30**, kết thúc dự kiến **09:35**; lễ của **Khoa Khoa học và Kỹ thuật Máy tính** ngày **28/11/2026, 14:30–17:30**. Cả hai ghi **Hội trường A5**. Lịch được trường ghi là **dự kiến**. Thiệp v1 phải hỗ trợ danh sách nhiều buổi lễ trong `event.json`, không coi ngày 27 là ngày duy nhất. Thông tin liên hệ do chủ thiệp cung cấp và nằm trong `profiles/huy/event.json`. Ảnh AI hiện tại được duyệt làm placeholder prototype, bản native/9-slice production bàn giao họa sĩ sau.
> **Xác nhận của Huy:** Thiệp hiển thị cả hai lễ; khách có thể đến buổi nào thuận tiện, Huy đều có mặt để đón tiếp. Đây không phải hai lựa chọn RSVP và không lưu xác nhận tham dự.
> **Địa chỉ có nguồn:** [Tài liệu chính thức của trường](https://fme.hcmut.edu.vn/wp-content/uploads/2025/11/2025.11.14_323_TB-DHBK-CTSV_To-chuc-tuan-SHCD-dinh-ky-dot-2-nam-hoc-2025-2026.signed.pdf) ghi Hội trường A5 thuộc Cơ sở 1; trang trường hiện ghi Cơ sở 1 ở **268 Lý Thường Kiệt, Phường Diên Hồng, TP. Hồ Chí Minh**. Liên kết Google Maps gắn trực tiếp vào phần địa chỉ và dẫn tới **Cơ sở 1**, không khẳng định ghim nằm chính xác tại cửa Hội trường A5. Cần kiểm tra lại trước khi phát hành nếu nhà trường đổi địa điểm.

> **Version:** 1.0.0  
> **Status:** Product flow approved, assets pending production  
> **Purpose:** A handoff specification for a coding agent and an art-production prompt library.  
> **Language:** Vietnamese (primary).  
> **Important:** This is an interactive *invitation website*, **not a game**.

---

## 0. Quick brief for the coding agent

Build a responsive, lightweight graduation invitation website with a cozy, original pixel-art RPG appearance. The visitor first sees a short **conversation between Huy and a second character representing the visitor**. The visitor clicks through the dialogue, encounters one two-option answer, sees an envelope open, and reaches a readable invitation card.

**Core architectural constraint:** The conversation **MUST be data-driven and represented as a directed graph of nodes, not as nine hardcoded slides or one component per sentence.** Adding, removing, reordering, translating, or branching dialogue must be possible by editing content data without changing UI components. The nine slides are only the approved **initial user journey**.

**In scope:** dialogue, portraits, choices, envelope reveal, invitation card, replay/skip, responsive layout, asset management, accessibility.  
**Out of scope:** player movement, maps/tile collisions, quests, inventory, multiplayer, backend, persistent RSVP collection, analytics by default.

### Non-negotiable requirements

1. **No hardcoded limit** on number of dialogue nodes, branches, portraits, or screens.
2. Display logic is **separate** from conversation content, event details, and asset paths.
3. Both choice branches rejoin the main invitation flow in the initial version.
4. **Invitation remains accessible** through the graph and toolbar quick view after story Continue; no Skip button.
5. Do not put dialogue text, dates, addresses, or buttons into PNG assets.
6. Do not assume the user's choice equals a confirmed RSVP. It is a conversational answer unless a later explicit RSVP feature is implemented.
7. Do not invent the exact ceremony time, room, or address. Use marked placeholders until approved.
8. Use **original art** inspired by cozy pixel RPG conventions, not ripped or traced Stardew Valley art, characters, logos, UI, or copyrighted maps.

---

## 1. Agreed experience and storyboard

**Approved tone:** Friendly, casual, short, lighthearted. No emotional monologue, flashback, quest, or gameplay.  
**Characters:** `huy` and `viewer` (a simple on-screen avatar representing the person being invited).  
**Interaction:** Click/tap/Enter to advance; a two-choice prompt; a button to open the invitation.  
**Event dates for this spec:** **27/11/2026** (cấp Trường) và **28/11/2026** (cấp Khoa). Giờ và Hội trường A5 theo thông báo dự kiến của trường; địa chỉ Cơ sở 1 có nguồn ở phần cập nhật đầu tài liệu.

| Storyboard screen | What visitor sees | Representative text / action | Assets |
|---|---|---|---|
| 01 — Greeting | Campus background; Huy speaks | **Huy:** “Hello! Lâu rồi không gặp nha!” | BG-01, PT-H-01, UI-01, UI-02, UI-05 |
| 02 — Reply | Same scene; viewer avatar speaks | **Bạn:** “Ủa, có chuyện gì mà hôm nay tìm tui vậy?” | BG-01, PT-V-01, dialogue UI |
| 03 — News | Huy smiling | **Huy:** “Sắp tới tui tốt nghiệp rồi đó!” | BG-01, PT-H-02, dialogue UI |
| 04 — Congrats | Viewer smiling | **Bạn:** “Thiệt hả? Chúc mừng nhaaa!” | BG-01, PT-V-02, dialogue UI |
| 05 — Invitation | Huy asks a question | **Huy:** “Cảm ơn nha! Mà hôm đó bạn có đến chung vui với tui được không?” | BG-01, PT-H-02, dialogue UI |
| 06 — Choice | Two options appear | “Tất nhiên rồi!” / “Để tui xem lịch đã nha!” | BG-01, PT-H-02, UI-03, UI-04 |
| 07 — Answer | Huy responds according to choice | Yes: “Yeahhh! Vui quá! Vậy tui gửi bạn thông tin buổi lễ nha!” / Maybe: “Okii, không sao hết! Tui gửi bạn thông tin trước, có gì báo tui sau nha!” | BG-01, PT-H-02, dialogue UI |
| 08 — Envelope | Envelope appears and opens | Button/label: “Mở thiệp mời” | BG-01, FX-01, FX-02 |
| 09 — Invitation | Responsive full invitation | Date, time, location, maps, contact, optional schedule | INV-01, INV-02..04 |

> Screens 01–09 describe **presentation moments**, not application routes or separate page components. A longer script can insert any number of conversation nodes between these moments without changing the layout architecture.

### Narrative flow

```mermaid
flowchart TD
    A[Open website] --> B[Greeting]
    B --> C[Conversation nodes]
    C --> D{Can you attend?}
    D -->|Yes| E[Happy reply]
    D -->|Maybe| F[Understanding reply]
    E --> G[Envelope reveal]
    F --> G
    G --> H[Invitation card]
    B -. Skip .-> H
    C -. Skip .-> H
    H --> I[Replay conversation]
    I --> B
```

---

## 2. Scalability design (critical)

### 2.1 Model dialogue as data, not UI screens

Use a **dialogue graph** where every node has a stable unique `id` and a `type`. The dialogue renderer supports any number of nodes. The transition engine follows each node's `next` reference or a selected option's `next` reference. The initial 9-screen demo is just one configuration of this graph.

Supported node types in v1:

| Type | Meaning | Required content | Transition |
|---|---|---|---|
| `dialogue` | One spoken message | `speakerId`, `text`, `portraitMood`, `next` | Continue to `next` |
| `choice` | A question with selectable answers | `speakerId`, `text`, `options[]` | Selected option's `next` |
| `reveal` | Visual envelope transition | `effect`, `next` | Continue to `next` after click / effect |
| `invitation` | Invitation view | `eventId`, `next` | Continue to post-invitation dialogue (V3) |
| `end` | Experience completion | Optional closing copy | Terminal; persists completion (V3) |

Not required yet, but design to support later without rewrite: `scene`, `pause`, `condition`, `set_variable`, `external_link`, locale-specific content. Add these only when requested; **do not overengineer v1**.

**The UI must not depend on node position or numerical index.** Do not write conditions such as `if (slide === 6)` or assume `messages.length === 9`.

### 2.2 Folder structure (technology-agnostic)

```text
project/
├── SPEC.md
├── public/
│   └── assets/
│       ├── backgrounds/
│       ├── portraits/
│       ├── ui/
│       ├── props/
│       └── invitation/
├── src/
│   ├── data/
│   │   ├── conversation.vi.json        # all nodes and branching
│   │   ├── event.json                  # graduation ceremony details
│   │   ├── characters.json             # portrait mapping and labels
│   │   └── assets.json                 # logical asset IDs → paths
│   ├── dialogue/
│   │   ├── dialogue-engine.*           # graph navigation and state
│   │   ├── validate-dialogue.*         # content checking
│   │   └── dialogue-types.*            # types/schema
│   ├── components/
│   │   ├── SceneBackground.*
│   │   ├── DialogueBox.*
│   │   ├── CharacterPortrait.*
│   │   ├── ChoiceList.*
│   │   ├── EnvelopeReveal.*
│   │   └── InvitationCard.*
│   ├── styles/
│   │   ├── tokens.css
│   │   └── pixel-ui.css
│   └── app.*
└── README.md
```

`*` means use the extension appropriate to the existing tech stack. **Do not introduce a game engine** for this scope. A lightweight SPA or static website is sufficient.

### 2.3 Conversation data example (initial approved flow)

Save the following as `src/data/conversation.vi.json`. Wording can be copyedited without changing the graph structure. This is **sample application content**, not a fixed array of nine UI slides.

```json
{
  "schemaVersion": "1.0",
  "flowId": "graduation-invitation-2026",
  "startNodeId": "greeting",
  "invitationNodeId": "invitation",
  "nodes": [
    {
      "id": "greeting",
      "type": "dialogue",
      "speakerId": "huy",
      "portraitMood": "neutral",
      "text": "Hello! Lâu rồi không gặp nha!",
      "next": "viewer_reply"
    },
    {
      "id": "viewer_reply",
      "type": "dialogue",
      "speakerId": "viewer",
      "portraitMood": "neutral",
      "text": "Ủa, có chuyện gì mà hôm nay tìm tui vậy?",
      "next": "grad_news"
    },
    {
      "id": "grad_news",
      "type": "dialogue",
      "speakerId": "huy",
      "portraitMood": "happy",
      "text": "Sắp tới tui tốt nghiệp rồi đó!",
      "next": "congratulations"
    },
    {
      "id": "congratulations",
      "type": "dialogue",
      "speakerId": "viewer",
      "portraitMood": "happy",
      "text": "Thiệt hả? Chúc mừng nhaaa!",
      "next": "invite_question"
    },
    {
      "id": "invite_question",
      "type": "dialogue",
      "speakerId": "huy",
      "portraitMood": "happy",
      "text": "Cảm ơn nha! Mà hôm đó bạn có đến chung vui với tui được không?",
      "next": "attend_choice"
    },
    {
      "id": "attend_choice",
      "type": "choice",
      "speakerId": "huy",
      "portraitMood": "happy",
      "text": "Bạn đi được không nè?",
      "options": [
        { "id": "yes", "label": "Tất nhiên rồi!", "next": "reply_yes" },
        { "id": "maybe", "label": "Để tui xem lịch đã nha!", "next": "reply_maybe" }
      ]
    },
    {
      "id": "reply_yes",
      "type": "dialogue",
      "speakerId": "huy",
      "portraitMood": "happy",
      "text": "Yeahhh! Vui quá! Vậy tui gửi bạn thông tin buổi lễ nha!",
      "next": "envelope"
    },
    {
      "id": "reply_maybe",
      "type": "dialogue",
      "speakerId": "huy",
      "portraitMood": "neutral",
      "text": "Okii, không sao hết! Tui gửi bạn thông tin trước, có gì báo tui sau nha!",
      "next": "envelope"
    },
    {
      "id": "envelope",
      "type": "reveal",
      "effect": "envelope-open",
      "buttonLabel": "Mở thiệp mời",
      "next": "invitation"
    },
    {
      "id": "invitation",
      "type": "invitation",
      "eventId": "graduation-2026"
    }
  ]
}
```

**How to extend:**

- To add a new Huy line between `greeting` and `viewer_reply`, create node `greeting_followup`, set `greeting.next` to `greeting_followup`, and set `greeting_followup.next` to `viewer_reply`.
- To add more dialogue *after* a response, insert nodes between `reply_yes` / `reply_maybe` and `envelope`.
- To add more options, append objects to `options`; `ChoiceList` must render a dynamic list, not exactly two hardcoded buttons.
- To add character emotions, add entries in `characters.json` and corresponding portrait PNGs. Fallback to `neutral` if an emotion asset is missing.
- To support custom invitation recipient URLs later, add an optional `recipient` object at the data layer; do not fork the entire site for each guest.

### 2.4 Separate event data

`src/data/event.json`:

```json
{
  "id": "graduation-2026",
  "graduateName": "Nguyễn Tuấn Huy",
  "ceremonyTitle": "Lễ tốt nghiệp tháng 11/2026",
  "institution": "Trường Đại học Bách khoa, ĐHQG-HCM",
  "ceremonies": [
    { "id": "school", "title": "Lễ cấp Trường", "date": "2026-11-27", "guestArrivalTime": "07:00", "ceremonyStartTime": "07:30", "endTime": "09:35", "venueName": "Hội trường A5", "status": "tentative" },
    { "id": "faculty", "title": "Lễ cấp Khoa Khoa học và Kỹ thuật Máy tính", "date": "2026-11-28", "guestArrivalTime": null, "ceremonyStartTime": "14:30", "endTime": "17:30", "venueName": "Hội trường A5", "status": "tentative" }
  ],
  "contacts": [],
  "contactUrl": null,
  "note": "Rất mong được gặp bạn trong dịp đặc biệt này!"
}
```

Ví dụ rút gọn ở trên; file thực tế còn chứa địa chỉ Cơ sở 1, Maps link lấy từ trang trường và `sourceUrl` để lưu nguồn kiểm chứng. `sourceUrl` không hiển thị thành liên kết trên thiệp. `null` nghĩa là **chưa xác nhận**, không phải giá trị để suy đoán. Các trường thiếu phải được bỏ qua hoặc ghi rõ đang chờ xác nhận. Kiểm tra lịch dự kiến lần cuối trước khi phát hành.

### 2.5 Characters and asset mapping

`src/data/characters.json`:

```json
{
  "huy": {
    "displayName": "Huy",
    "portraits": {
      "neutral": "PT-H-01",
      "happy": "PT-H-02"
    }
  },
  "viewer": {
    "displayName": "Bạn",
    "portraits": {
      "neutral": "PT-V-01",
      "happy": "PT-V-02"
    }
  }
}
```

The code resolves logical IDs via `assets.json`, not directly through file names embedded in the dialogue data. That lets art be replaced without rewriting scripts. If some intended guests don't identify with a fixed viewer portrait, the viewer portrait can be disabled via configuration without changing the content model.

### 2.6 Navigation and state machine

At minimum track:

- `currentNodeId`
- `textRevealed` / `isTyping`
- `selectedChoiceId` (optional, conversational only)
- `view`: `conversation | invitation`
- `history`: visited node IDs (optional, useful for debugging / future transcript)

Rules:

1. On a `dialogue` node, typing effect progressively reveals text. First click/tap/Enter **completes the current text**, next interaction **advances**. Never skip an unread line due to double input.
2. On a `choice` node, render options dynamically; await actual selection; do not auto-advance based on Enter when focus is elsewhere.
3. On a `reveal` node, animate the envelope; offer “Mở thiệp mời”; after activation, navigate to its `next` node.
4. On an `invitation` node, show scrollable, responsive event details and actionable buttons.
5. “Bỏ qua hội thoại” routes to `invitationNodeId`, not to an assumed array index.
6. “Xem lại hội thoại” resets to `startNodeId`. If the browser is refreshed on the invitation, permit direct access to the invitation (e.g. `#invitation`) and back navigation where practical.
7. No mandatory sound. Respect `prefers-reduced-motion` and pause/skip animations.
8. Prevent accidental infinite loops in malformed content using graph validation and a safe runtime guard; do not impose an arbitrary limit on legitimate script length.

**Future scale:** Longer conversations require more **JSON nodes**, not new slide components or new backgrounds. New assets are needed only for genuinely new scenes, people, or emotions.

---

## 3. Visual design and responsive rules

### 3.1 Art direction

- Style: **original cozy 16-bit-inspired pixel RPG**, readable, friendly, slightly nostalgic; do not imitate exact Stardew tiles or UI.
- Perspective: campus background mostly top-down / three-quarter RPG world, with portrait close-ups in the UI.
- Palette anchor (can be refined during first asset approval):
  - Ink/outline: `#3B3040`
  - Dark wood: `#785043`
  - Light wood: `#B98159`
  - Cream parchment: `#F6E8C9`
  - Deep grass: `#5D8868`
  - Sunlit grass: `#9CC28B`
  - Warm gold: `#E7B36A`
  - Rose accent: `#D98983`
- Light direction: top-left; warm daytime scene.
- Pixel characteristics: hard pixel edges, deliberate clusters, limited palette, no anti-alias, no smooth gradients, no realistic textures, no blurred edges.
- Consistency: use the **first approved background and character art as reference images** when generating other assets; keep outline thickness, palette, and light direction consistent.

### 3.2 Native asset sizes vs website layout

**Design reference scene:** `320 × 180 px` (16:9) for BG-01, nearest-neighbor when scaled. This is **an art-production reference**, **not** a rule forcing mobile text into 320 × 180 tiny pixels.

- Actual site layout is fluid, using CSS/HTML for text, choices, and invitation.
- At choice nodes, reveal all options together after the question's typewriter finishes. Keep their layout space reserved while hidden; reduced motion or completing the line early reveals them immediately.
- Desktop: present the 16:9 scene, keep dialogue anchored visually near the bottom, portrait beside text.
- Phone portrait: allow background to crop/letterbox appropriately, make the dialogue box full-width, stack/reposition portrait and text, and allow the invitation to **scroll vertically**.
- Don't distort sprites or upscale using smoothing; use `image-rendering: pixelated` for applicable bitmap assets.
- Portrait art is exported at native `96 × 96 px`. It can be displayed at appropriate integer multiples when possible; prioritize readable layout over forcing noninteger page-level scaling.
- Reusable UI frame assets use a **documented 9-slice** definition. Corners remain unscaled; edges and center can repeat/stretch. The agent must record correct slice widths for the actual approved PNG rather than assuming arbitrary numbers.
- Never embed the invitation text into a fixed 256 × 144 image. Use a scalable parchment panel with HTML text.

### 3.3 Typography and accessibility

- Choose a tested pixel-style font for short headings/nameplates, **only if Vietnamese diacritics render correctly**. Provide a non-pixel Vietnamese-compatible fallback.
- Main dialogue and invitation body must be legible on phones; target **at least 16 CSS px** for ordinary body text when practical. Do not force a 6-pixel bitmap font for all content.
- Ensure accessible contrast for text on parchment and button backgrounds, target WCAG AA 4.5:1 for normal text.
- Tap targets at least 44 × 44 CSS px; choice buttons accessible by keyboard and screen reader.
- Add alt text for meaningful images, hide decorative images from assistive technologies, preserve visible focus indicators.
- Do not make color the only way to indicate selected options.

### 3.4 Invitation card contents

**Must show:** graduate name, ceremony title, date, **confirmed** time, venue, full address, Google Maps button (when available), friendly message.  
**Optional:** arrival time, mini schedule, contact button, calendar download, replay conversation.  
**Do not put in PNG:** any of these values, link labels, or live buttons.

---

## 4. Asset production manifest

These are the **16 core assets** from the approved asset list. Sizes below refer to **native illustration resolution**, not final display size. All PNGs should be exported at **1× nearest-neighbor without smoothing**. Keep original editable project files (`.aseprite`, Pixquare projects, etc.) separately.

| ID | Filename (inside `public/assets/`) | Native size | Transparency | Used on storyboard | Reuse / notes |
|---|---|---:|---|---|---|
| BG-01 | `backgrounds/bg_campus_day.png` | 320×180 | No | 01–08 | One scene reused for all dialogue |
| PT-H-01 | `portraits/portrait_huy_neutral.png` | 96×96 | Yes | 01 | Reuse for additional Huy neutral lines |
| PT-H-02 | `portraits/portrait_huy_happy.png` | 96×96 | Yes | 03, 05, 07 | Same character silhouette; changed expression only |
| PT-V-01 | `portraits/portrait_viewer_neutral.png` | 96×96 | Yes | 02 | Neutral visitor avatar |
| PT-V-02 | `portraits/portrait_viewer_happy.png` | 96×96 | Yes | 04 | Same visitor; changed expression only |
| UI-01 | `ui/dialogue_frame_9slice.png` | 64×64 source | Yes | 01–07 | Scalable border and center |
| UI-02 | `ui/nameplate_frame.png` | 80×24 | Yes | 01–07 | Text drawn in HTML |
| UI-03 | `ui/choice_box_9slice.png` | 64×64 source | Yes | 06 | Supports 2, 3, 10+ dynamic choices |
| UI-04 | `ui/choice_cursor.png` | 16×16 | Yes | 06 | Optional focus marker |
| UI-05 | `ui/next_indicator.png` | 12×12 | Yes | 01–07 | Subtle continuation arrow |
| FX-01 | `props/envelope_closed.png` | 64×48 | Yes | 08 | Closed envelope |
| FX-02 | `props/envelope_open.png` | 64×48 | Yes | 08 | Same envelope, open flap |
| INV-01 | `invitation/invitation_card_frame.png` | 64×64 source | Yes | 09 | **9-slice scalable** frame, not fixed-size text image |
| INV-02 | `invitation/graduation_cap_icon.png` | 24×24 | Yes | 09 | Decoration / heading icon |
| INV-03 | `invitation/calendar_icon.png` | 24×24 | Yes | 09 | Date/time icon |
| INV-04 | `invitation/location_pin_icon.png` | 24×24 | Yes | 09 | Venue icon |

### Optional assets (not required to launch)

| ID | File | Size | Reason |
|---|---|---:|---|
| BG-02 | `backgrounds/bg_campus_portrait.png` | 180×320 | Manually recompose the scene for portrait mobile instead of aggressive crop |
| PT-H-03 | `portraits/portrait_huy_shy.png` | 96×96 | Third expression if conversation grows |
| UI-06 | `ui/button_small_9slice.png` | 48×32 | Stylized extra buttons |
| FX-03 | `props/sparkle_small.png` | 16×16 | Decorative envelope reveal particles |
| INV-05 | `invitation/invitation_header_decor.png` | 96×32 | Floral/cap decoration atop invitation |

### Layer/source file conventions

- `BG-01`: if editable, save sublayers `sky_or_ground`, `architecture`, `trees`, `foreground_decoration`; **only flattened BG-01 PNG is mandatory**.
- Portraits: one master base per character, with **face/expression layers**; exports for each mood must align exactly, with consistent silhouette, clothes, crop, and framing.
- UI nine-slice: corners, horizontal edges, vertical edges, center; keep transparent exterior. Deliver slicing metadata in `assets.json` or a UI config file.
- Envelope: two exports with **the same canvas dimensions and aligned positioning** to prevent jumping during animation.
- Invitation: separate reusable frame and icons; HTML contains every editable detail.

### Asset mapping by screen (handoff for artist and developer)

| Screen | Required files |
|---|---|
| 01 | BG-01, PT-H-01, UI-01, UI-02, UI-05 |
| 02 | BG-01, PT-V-01, UI-01, UI-02, UI-05 |
| 03 | BG-01, PT-H-02, UI-01, UI-02, UI-05 |
| 04 | BG-01, PT-V-02, UI-01, UI-02, UI-05 |
| 05 | BG-01, PT-H-02, UI-01, UI-02, UI-05 |
| 06 | BG-01, PT-H-02, UI-01, UI-02, UI-03, UI-04 |
| 07 | BG-01, PT-H-02 or PT-H-01, UI-01, UI-02, UI-05 |
| 08 | BG-01, FX-01, FX-02 |
| 09 | INV-01, INV-02, INV-03, INV-04 |

---

## 5. AI art generation prompt pack

### 5.1 Workflow for generating consistent assets

1. **Generate BG-01 first.** Pick one approved version and treat it as the **visual reference** for all later assets.
2. Create **one approved neutral portrait of Huy** using the user's reference photo(s) when supplied. For consistent likeness, attach the approved portrait as a reference for all Huy emotion variants. Do not guess appearance from a name.
3. Create viewer neutral portrait once; derive happy variant from the **same base design**.
4. Generate UI elements and props using the approved palette and BG-01 as style reference.
5. Inspect and manually clean up all images in Pixquare/Aseprite. **AI generation does not guarantee true 1-pixel grid fidelity or exact native sizes.** Resize/crop/rebuild as needed; do not simply scale down an arbitrary smooth illustration and call it pixel art.
6. Export at precise native pixel dimensions, test transparency, inspect at 800% nearest-neighbor, then test in a browser.

### 5.2 Global prompt header (prepend to EACH asset prompt)

> **GLOBAL STYLE:** Create original, production-ready 2D pixel art for a cozy graduation invitation website, with the charm of a classic 16-bit top-down RPG but **without copying any existing game's art, logo, sprites, UI, or characters**. Use crisp, deliberately placed square pixels and readable clusters; consistent dark plum outlines (`#3B3040`), dark wood (`#785043`), light wood (`#B98159`), cream parchment (`#F6E8C9`), deep grass (`#5D8868`), sunlit grass (`#9CC28B`), warm gold (`#E7B36A`), subtle rose (`#D98983`). Limited coherent palette, warm daylight from upper-left, hard pixel edges, orthogonal pixel grid, hand-authored sprite quality. **No text, no letters, no watermarks, no logos, no smooth gradients, no blur, no anti-aliasing, no photorealism, no vector-like curves.** Match the approved reference image's pixel scale, palette, outline weight and lighting. Produce a clean image suitable for cropping and editing in a pixel editor.

**How to use:** Copy the GLOBAL STYLE header + one specific prompt below into the image generator. For portraits, also attach approved character references. For UI props, request transparent background. Where it says "native canvas", verify/rebuild exact pixel dimensions in the editor after generation.

### 5.3 Background prompts

#### BG-01 — `bg_campus_day.png` (320×180)

> **SPECIFIC PROMPT:** Wide 16:9 scene background of a fictionalized Vietnamese university campus on a bright, peaceful morning. Cozy top-down/three-quarter RPG view. A clean stone walkway, trimmed green grass, a few rounded trees, tiny flowers, and a small recognizably academic building silhouette inspired by a Vietnamese university campus **without reproducing any protected game map**. Warm friendly mood, balanced composition; keep the **central 65% visually calm and uncluttered** for portrait and dialogue overlays. No people, no speech bubbles, no signs with writing, no readable lettering, no logos, no built-in UI. Native art composition target **320×180 pixels**, 16:9, opaque background, hard pixel edges. The image should still look appealing when center-cropped on mobile.

#### BG-02 (optional) — `bg_campus_portrait.png` (180×320)

> **SPECIFIC PROMPT:** Recompose the **same approved BG-01 campus**, not a new campus, for a tall portrait smartphone background with an approximately 9:16 composition. Keep the same walkway, trees, building, daylight direction and palette. Place critical scenery in the center, leave lower part visually quiet to support a dialogue overlay. Native art target **180×320 pixels**; opaque. No text, no characters, no UI. Match reference scene exactly in architectural identity and pixel scale.

### 5.4 Portrait prompts

**Shared portrait constraints:** 96×96 native canvas, transparent outside character. Bust portrait, consistent crop (head, shoulders, upper chest), roughly frontal three-quarter view, visually readable facial features. **Do not generate a full-body sprite**. Keep the person aligned within the same bounding box in all moods. For Huy, attach the real photo(s) when available plus the approved previous portrait; do not invent a resemblance when no photo is attached.

#### PT-H-01 — `portrait_huy_neutral.png` (96×96)

> **SPECIFIC PROMPT:** A friendly Vietnamese male university graduate named Huy, bust portrait only, relaxed neutral expression with a small welcoming smile, looking toward the conversation partner. Preserve the individual facial identity, haircut, face proportions, eye shape and clothing cues from the **user-supplied reference photo** (if provided). Clean pixel shading, expressive but subtle face, original cozy RPG portrait sprite. Use a **96×96 native pixel-art canvas**, **transparent background**, same centered bust framing for all future emotions. No text, border, frame, backdrop or extra people.

#### PT-H-02 — `portrait_huy_happy.png` (96×96)

> **SPECIFIC PROMPT:** Edit the approved **PT-H-01** portrait into the **same person** with a genuinely cheerful, enthusiastic smile and slightly brighter eyes, as if announcing graduation. **Do not change** face shape, hairstyle, clothing, camera angle, palette, pixel density, silhouette, bust crop or canvas alignment. Alter only expression details and minimal facial shading. Native **96×96**, transparent background, no frame, no text.

#### PT-V-01 — `portrait_viewer_neutral.png` (96×96)

> **SPECIFIC PROMPT:** Design an original friendly Vietnamese university-age conversational companion avatar representing the visitor, with a visually simple, **gender-neutral** appearance and casual everyday clothes. Neutral curious expression, welcoming and distinct from Huy. Bust portrait, matching exact pixel scale, crop, light direction and palette of approved PT-H-01, yet clearly a different character. Native **96×96**, transparent background, no text, no frame. Do not make the avatar look like a known fictional game character.

#### PT-V-02 — `portrait_viewer_happy.png` (96×96)

> **SPECIFIC PROMPT:** Create a happy/congratulating expression variant of the approved **PT-V-01**, keeping **exactly the same character** with unchanged hairstyle, face proportions, clothes, pose, light direction, silhouette, crop and pixel density. Make the face visibly excited and supportive, joyful eyes and smile, minimal expression-only modifications. Native **96×96**, transparent background, no text, no frame.

#### PT-H-03 (optional) — `portrait_huy_shy.png` (96×96)

> **SPECIFIC PROMPT:** Expression-only variant of approved PT-H-01: same Huy character, small shy smile and slight blush, modestly bashful but not dramatic. Pixel-for-pixel alignment with base bust portrait, same clothes and colors. Native **96×96**, transparent background, no text or frame.

### 5.5 Dialogue UI prompts

**IMPORTANT FOR 9-SLICE:** AI output is only the art draft. An artist/developer must convert it into **a clean 9-slice-ready PNG** with square corners, uniform border thickness and explicit slicing metadata. A 9-slice is a *single texture divided into nine regions*; you do not need nine unrelated image files.

#### UI-01 — `dialogue_frame_9slice.png` (64×64 source)

> **SPECIFIC PROMPT:** Create a **blank reusable pixel-art RPG dialogue panel skin** as a square **64×64 9-slice source texture**. Warm wooden beveled border, restrained highlights on top-left, shaded lower-right, soft cream parchment fill; distinct crisp corners, perfectly straight horizontal and vertical edges with uniform thickness. Seamless tileable/repeatable edge and center patterns for resizing to wide and tall text boxes. Transparent exterior outside rounded-stepped pixel corners. **No words, letters, dialogue, buttons, portrait, decoration that would break when stretched**. Consistent simple pixel geometry designed to be sliced at equal corner margins; no heavy flourish.

#### UI-02 — `nameplate_frame.png` (80×24)

> **SPECIFIC PROMPT:** A small, wide, **empty** pixel RPG wooden nameplate matching the approved dialogue frame, intended to hold a short dynamically rendered character name. Light wood face, darker beveled border and small stepped pixel corners, centered blank readable area. Horizontal composition **80×24 native pixels**; transparent outside. No text, no icons, no character face.

#### UI-03 — `choice_box_9slice.png` (64×64 source)

> **SPECIFIC PROMPT:** A reusable 9-slice **selection/options panel skin** for a cozy pixel RPG conversation. Matching approved dialogue frame's wood, parchment, outline thickness and light direction. Slightly lighter interior to distinguish clickable answers, unobtrusive crisp border, precise repeatable straight edges and corners. **64×64 source texture**, transparent outside. No text, no icons, no pre-drawn answer rows, so it can expand to contain **any number of choices**.

#### UI-04 — `choice_cursor.png` (16×16)

> **SPECIFIC PROMPT:** One minimal, charming pixel-art selection cursor: a tiny right-pointing hand/arrow marker in warm gold with a dark plum pixel outline. Readable at **16×16 native pixels** and on cream parchment, consistent with approved dialogue UI. Transparent background. Centered with padding, no text and no blur.

#### UI-05 — `next_indicator.png` (12×12)

> **SPECIFIC PROMPT:** A tiny downward-pointing triangular chevron indicating "click to continue" in an RPG dialogue box. Original retro pixel shape, gold/wood colors with a dark outline, high clarity at **12×12 native pixels**. Transparent background, no text, no animation frames, no extra decorations.

#### UI-06 (optional) — `button_small_9slice.png` (48×32 source)

> **SPECIFIC PROMPT:** A minimal rectangular wooden RPG button skin designed for 9-slice resizing, same palette and pixel outline as dialogue UI. A clear blank center that supports dynamic text and focus effects. **48×32 source texture**, transparent outside. No words or icons. Consistent straight repeatable edges and crisp symmetrical corners.

### 5.6 Envelope and transition prompts

#### FX-01 — `envelope_closed.png` (64×48)

> **SPECIFIC PROMPT:** A small **closed graduation invitation envelope** as a centered pixel-art object, made of warm cream paper with a simple muted rose wax seal, viewed from a slight three-quarter front angle. Cozy RPG prop aesthetic matching the approved dialogue art. **Native 64×48 pixel canvas**, transparent background, entire envelope inside canvas with margin. No text, no printed emblem, no lettering, no hand, no table. This is **state 1 of a two-frame animation**; preserve proportions and placement for the open state.

#### FX-02 — `envelope_open.png` (64×48)

> **SPECIFIC PROMPT:** The **exact same envelope from FX-01**, now with its top flap visibly lifted and a small blank cream card peeking out. Same camera angle, material, seal color, pixel scale, outline, illumination, bounding box and position; change only the open state. **Native 64×48 canvas**, transparent background. No text, no background, no hand. Designed to switch from FX-01 without any image jump.

#### FX-03 (optional) — `sparkle_small.png` (16×16)

> **SPECIFIC PROMPT:** Small pixel-art four-point warm-gold sparkle sprite for a subtle envelope opening effect. Crisp symmetric cluster of pixel squares, **16×16 native pixels**, transparent background, no blur, no gradient, no text. A single frame; animation handled by code.

### 5.7 Invitation prompts

Tên tab trình duyệt lấy từ metadata riêng của profile: `graduation - Hy` hoặc `graduation - Lina`. Favicon của cả hai profile dùng asset mũ tốt nghiệp INV-02.

Icon mũ tốt nghiệp INV-02 hiển thị ở kích thước 50×50 CSS px trước khi card tự scale theo viewport. Icon thông tin trên thiệp (lịch, giờ, địa điểm và điện thoại) dùng chung ô canh lề 36×36 CSS px trước khi scale toàn thiệp. Tỷ lệ hình vẽ bên trong từng PNG được cân chỉnh riêng để phần icon nhìn thấy có diện tích tương đương dù bản thân các hình có dáng khác nhau; việc này không đổi khoảng cách giữa icon và chữ. Mảng `contacts` trong event của từng profile chứa tên và số liên hệ; mỗi số hợp lệ là liên kết gọi `tel:`. Nhãn “Liên hệ khi tới” lấy từ khóa `contacts` trong `ui.vi.json`. Với địa điểm đã có, nhãn, tên hội trường và địa chỉ nằm trong cùng khối; ngắt dòng ngay trước địa chỉ bên trong cùng phần tử địa điểm, không tạo dòng chi tiết hay khung riêng. Tâm icon ghim căn giữa theo dòng đầu “Địa điểm”, không căn theo toàn bộ phần chữ nhiều dòng. Hội trường mở sơ đồ nội bộ `public/assets/invitation/hcmut-map-v2.png` qua khóa `INV-08-MAP` trong manifest; sơ đồ này cũng hiển thị ở đầu panel Bãi giữ xe và có thể bấm để mở bản phóng to. Địa chỉ mở liên kết `googleMapsUrl` trong tab mới; cả hai dùng cùng icon mở liên kết cỡ 1.1em, nét 1.75px. Không hiển thị link “Bản đồ Cơ sở 1” tách dòng. Với một buổi lễ, địa điểm và liên hệ nằm trong cùng khung chi tiết, canh trái theo các dòng icon. Nếu nhiều buổi dùng chung địa điểm, địa chỉ và bản đồ, chỉ ngày/giờ nằm trong từng khung; thông tin chung và liên hệ xuất hiện một lần phía dưới các khung, canh trái. Địa điểm khác nhau vẫn hiển thị trong từng khung.

**Bổ sung được yêu cầu 15/11/2026:** Chuẩn bị icon INV-06 đồng hồ cho dòng giờ và INV-07 điện thoại cho dòng liên hệ khi khách tới. Tên và số được cung cấp lưu thành mảng `contacts` riêng trong event từng profile; mỗi số hiển thị bằng HTML và liên kết `tel:`. Profile chưa có số hợp lệ thì ẩn cả dòng. Prompt và checklist nằm tại [phase-03-invitation-assets/CONTACT-AND-TIME.md](phase-03-invitation-assets/CONTACT-AND-TIME.md); icon đã tích hợp, kích thước native vẫn chờ nghiệm thu.

#### INV-01 — `invitation_card_frame.png` (64×64 9-slice source)

> **SPECIFIC PROMPT:** Original elegant **blank graduation invitation panel skin** in cozy pixel-art RPG style, visually related to the wooden dialogue UI but a little more formal. Cream parchment center, tasteful dark-wood/gold border, tiny understated pixel ornaments confined strictly to the corners. Construct as a **64×64 9-slice source texture** with uniform crisp border and repeatable plain edges/center, transparent exterior. Must resize into a tall mobile card **without distorting corners**. **Absolutely no words, names, dates, insignia, photographs or buttons**. Fine graduation mood, not wedding-themed and not cluttered.

#### INV-02 — `graduation_cap_icon.png` (24×24)

> **SPECIFIC PROMPT:** One tiny original pixel-art mortarboard graduation cap icon in dark plum/navy with warm gold tassel, cozy academic RPG style, recognizable and uncluttered at **24×24 native pixels**. Transparent background, hard pixels, no letters, no shadow cast outside canvas.

#### INV-03 — `calendar_icon.png` (24×24)

> **SPECIFIC PROMPT:** A compact original pixel-art calendar icon for the date/time row of a graduation invitation. Cream page, warm wood frame, two small binding tabs, simple unmarked date cells. **24×24 native pixels**, transparent background, no numerals or writing (actual date will be HTML), crisp readable silhouette.

#### INV-04 — `location_pin_icon.png` (24×24)

> **SPECIFIC PROMPT:** A friendly original pixel-art location/map pin icon, dark wood outline and warm coral/gold fill, simple contrasting center hole. Clear silhouette for a map link at **24×24 native pixels**, transparent background, no text, no complex shadow.

#### INV-05 (optional) — `invitation_header_decor.png` (96×32)

> **SPECIFIC PROMPT:** A small horizontal pixel-art decorative header arrangement for an academic graduation invitation: understated leafy sprigs, a tiny graduation-themed ribbon detail and warm gold accents, with generous clean space so it does not compete with text. **96×32 native pixels**, transparent background, palette consistent with invitation frame, no words, logos, university seal or large illustration.

---

## 6. Implementation acceptance criteria

### 6.1 Content and extensibility

- [ ] Load conversation from external JSON; **no dialogue strings hardcoded into UI components**.
- [ ] Graph engine resolves `next` by node ID, supports multiple choices and branch merging.
- [ ] Insert **at least 20 additional dialogue nodes** in test data with zero UI code changes; all can be reached and navigated.
- [ ] Change a dialogue sentence, portrait mood, and answer label via data only.
- [ ] Correctly reject duplicate node IDs, missing node targets, missing speaker IDs, and malformed option arrays with actionable validation errors.
- [ ] Detect unreachable nodes (warning) and risky unintended cycles (warning/error depending on implementation).
- [ ] Image paths centralized by logical asset ID with an explicit fallback for missing portrait mood/assets.
- [ ] Event values are sourced only from `event.json`.

### 6.2 User experience

- [ ] Intro conversation shows two different speakers and their respective portraits.
- [ ] Typewriter first click finishes a line; next click advances.
- [ ] Both RSVP-style **conversation answers** reach the correct different reply and merge into the same envelope reveal.
- [ ] No “Bỏ qua” button; toolbar invitation opens quickView during replay and closes to the same node. First visit cannot bypass using URL/hash.
- [ ] “Mở thiệp mời” reveals invitation; Continue advances to post dialogue; Home restarts conversation.
- [ ] No accidental RSVP persistence or misleading “Đã xác nhận tham dự” message.
- [ ] Desktop and smartphone portrait layouts work, invitation can scroll, no text clipped.
- [ ] All controls usable by mouse, touch, and keyboard; reduced-motion preference respected.
- [ ] Broken/missing image fails gracefully without hiding important text.

### 6.3 Art quality

- [ ] Every PNG named as manifest; dimensions exactly match this spec or change is documented.
- [ ] Transparent backgrounds have no white halos; native pixels are crisp.
- [ ] Portrait expression variants remain aligned and visibly the same character.
- [ ] 9-slice corner radii and outlines do not stretch or smear on mobile.
- [ ] No baked-in words/date/address in image assets.
- [ ] Original design avoids copying proprietary game sprites/UI.

### 6.4 Launch checks

- [ ] Verify time, venue, address, Maps link, contact details with event owner before production.
- [ ] Test Vietnamese diacritics and line wrapping on iOS Safari, Android Chrome, desktop browsers.
- [ ] Ensure fast load on mobile, compress PNG losslessly and preload only first-scene assets.
- [ ] All mandatory invitation info remains accessible even if the dialogue animation is skipped or fails.

---

## 7. Production order and ownership

| Phase | Work | Owner | Done when |
|---|---|---|---|
| 1. Art direction | Approve BG-01 and PT-H-01 | User + artist / image agent | Colors, pixel scale and character likeness accepted |
| 2. Core visual assets | Portrait variants, UI-01..05 | Image agent + pixel editor | Intro through choices looks consistent |
| 3. Invitation art | FX-01..02, INV-01..04 | Image agent + pixel editor | Envelope and card skinned |
| 4. Dialogue engine | JSON schema, validation, renderer | Coding agent | All graph navigation and branching tests pass |
| 5. Website assembly | Responsive layout, animation, invitation | Coding agent | Works on desktop and mobile |
| 6. Final details | Confirm event fields; QA | User + coding agent | Information correct and accessible |

### Minimal first delivery (MVP)

1. Use approved initial `conversation.vi.json` and `event.json` with placeholders.
2. Use only BG-01, four portraits, UI-01, UI-03 and INV-01; synthesize nameplate/indicator/buttons using simple CSS temporarily.
3. Reuse fixed backdrop and 2 character portraits across any number of dialogue lines.
4. Integrate other PNGs once approved. The dialogue engine must work **before** art is complete.

---

## 8. Definition of done / handoff instructions

**For the coding agent:** Implement the website according to this SPEC.md. First establish clean data-driven dialogue navigation and validation, then integrate art. **Treat nine storyboard screens as the initial content, not a hard-coded app architecture.** Keep all text/content editable without UI code changes. Do not invent ceremony times or precise location. Do not build an RPG engine or map movement feature.

**For the image agent / artist:** Generate assets using the GLOBAL STYLE prompt plus the corresponding SPECIFIC PROMPT. Ask for a real photo reference if likeness is required and not supplied. Preserve identity between portrait variants. Use approved outputs as style references. Export PNGs with filenames and exact sizes from section 4, plus editable source files when possible. A generated visual alone is not proof of true pixel-perfect grid or correct nine-slice slicing, so inspect/correct before delivery.

**Change control:** When the conversation grows from 9 to 20 or 100 lines, edit dialogue data and optionally add portrait moods; do not clone whole page components. If future features such as true RSVP, personalized invite URLs, localization, or multiple separate events are requested, add them as **optional modules** rather than modifying the conversation rendering contract.

---

*End of SPEC.md · v1.0.0*


> **Điều chỉnh hội thoại:** Node invite_question là choice, hiển thị lịch hai lễ lấy từ event.json và hai lựa chọn trả lời ngay tại câu hỏi; thay thế bước câu hỏi rồi Tiếp tục sang lựa chọn riêng trong storyboard cũ. Lựa chọn vẫn không lưu RSVP.

- Điều chỉnh mới: câu hỏi mời chỉ nhắc ngày giờ hai buổi trong lời thoại tự nhiên, lấy từ event.json; không hiện tên lễ hay khung lịch riêng. Giữ hai lựa chọn trả lời ngay dưới câu hỏi.

## Workbook ver3.0 (16/11/2026)

- Four post-invitation questions: confirm_question_yes/maybe/no/default. Listed invite_* IDs are positive applicability conditions, as approved; the source prefix is not displayed.
- Shared yes/maybe/no choices lead through toolbar guidance to end_yes/maybe/no according to the final answer. Remove obsolete intro/thanks nodes to avoid duplicate questions/endings.
- Keep canonical post_rsvp_question and experience_complete IDs for tracking. Conditional text/moods live in graph variants/whenVisited, never UI copy branches.
- Checkpoints retain only routing IDs needed to restore variants after reload. A new contentRevision invalidates old graph checkpoints; no names or typed content are saved.
- Existing assets only: warm -> neutral, excited -> happy; em/<em> has no semantic change. grad_news stays playful in all three sheets.
- Import senior/junior/friend only. Review snapshots Tat ca node/Duong noi are stale. No workbook writes or registry changes.


> 17/11: Lưu câu tự nhập ngay khi Gửi, giữ 90 ngày; admin xem theo profile. Quy định này thay thế giới hạn không lưu raw input trước đây. Chi tiết: docs/phase-24-admin-monitoring/CUSTOM-INPUT.md.


Guestbook update 17/11: composer precedes the pinned wishes list; refresh label is Refresh. Guests choose blue, red, purple, yellow or pink paper, persisted as color in create/edit/public/private DTOs. Existing notes default to yellow. DB migration 20261117113205 preserves old RPC signatures and capability/version/status checks.

Guestbook masonry 17/11: each note spans its own measured height plus 16px spacing; two desktop columns and one mobile column. ResizeObserver recalculates after text/font/viewport changes. Local API must restart after server validation/RPC changes to accept color. Yellow swatch resets inherited tint.

Guestbook spacing: header bottom margin 8px, composer top margin 12px, board top margin/padding 12px on desktop and mobile.

Admin moderation: optional reason is an inline input (300 characters), no browser prompt. Hide/private/publish send immediately, disable card controls while saving, reload filtered results and announce success/errors.


Admin filters 18/11: selects apply immediately; name search waits 300 ms after typing, Enter/submit applies immediately. Keep at most 20 list responses in page memory for 30 seconds. Refresh and mutations clear cached lists; profile/account changes clear lists and pending search timers. No persistent or shared cache; API authorization remains unchanged. Other sessions may update data during this 30-second window; manual refresh fetches current data.
