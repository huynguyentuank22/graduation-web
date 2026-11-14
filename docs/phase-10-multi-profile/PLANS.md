# Phase 10 — Kế hoạch

1. Chọn profile thống nhất cho build, local và API.
2. Render/validate theo speaker, giữ dữ liệu riêng.
3. Test graph, bank, asset, tám nhánh và UI mobile/desktop.
4. Cấu hình secret/project Lina, deploy và kiểm tra bản thật.
5. Nối GitHub, kiểm tra DNS/HTTPS và ghi kết quả.

## Symmetric profile directories (2026-11-14)

Source JSON lives in profiles/huy and profiles/lina, including recipient drafts. Build and server select the same allowlisted directory. Browser URLs remain /src/data/*.json: dev resolves them through readProfileData; build emits only the six runtime files into dist/src/data. Source paths and public URLs serve different purposes.
