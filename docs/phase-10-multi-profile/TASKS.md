# Phase 10 — Công việc

- [x] Chọn profile trong build/local/API; mặc định Huy.
- [x] Bỏ speaker Huy cố định; ảnh Lina không bị loại khỏi build Lina.
- [x] 16 test Node đạt, bao gồm tám nhánh của mỗi profile.
- [x] UI Lina đạt 1440×900, 390×844, 320×568; pending/skip hoạt động.
- [x] Đã thêm secret TypeSafe cho production và preview của project Lina.
- [x] Deploy READY; HTTPS trả 200, dữ liệu Lina đúng, API mode=jev; UI thật đạt ba viewport.
- [x] Nối GitHub cùng repo; commit 1fd6b8f tự deploy cả Huy và Lina READY, GitHub CI thành công.
- [x] Cloudflare Active; Vercel xác minh CNAME và HTTPS grad.myvanvotran.id.vn hoạt động.

Bằng chứng: https://github.com/huynguyentuank22/graduation-web/actions/runs/43467401421 ; bản Git Lina lina-graduation-pp7kn7ypp, Huy graduation-edqa4yjjg. HTTPS kiểm tra trả đúng tên từng người; Lina API Jev trả mode=jev.

## Bổ sung dữ liệu mẫu người nhận (14/11/2026)

- [x] Tạo recipients.vi.json mẫu độc lập cho Huy/Lina; kiểm tra cú pháp JSON và profileId.
- [x] Ghi hướng dẫn trường xưng hô hai chiều và nhóm giọng nói.
- Chưa được giao tích hợp đọc query, đổi renderer/API hoặc deploy tính năng người nhận; các mục mẫu không phải người nhận thật.

## Profile directory migration (2026-11-14)

- [x] Moved all seven Huy JSON files, including recipient drafts, into profiles/huy; Lina remains profiles/lina.
- [x] Updated shared profile resolver, build output directory creation, Vercel function includeFiles, tests and source-path documentation. Browser /src/data URLs remain unchanged.
- [x] Node tests: 16/16 pass. Both profile builds pass; built Huy and Lina pages load their selected characters and choice UI in headless Edge without page errors.
- [x] Removed obsolete Lina metadata claiming every mood uses the original portrait.
- [x] Removed 8 layout screenshots, 2 spreadsheet helper scripts, the inspection NDJSON and its dependency junction after approval. Preserved the workbook; the Excel lock file was already absent.
- [x] Pushed as commit 50eff45. GitHub Actions passed; both production sites served their selected profile data and the new Lina portrait successfully.
- Restart the local dev server to reload the changed server module.
