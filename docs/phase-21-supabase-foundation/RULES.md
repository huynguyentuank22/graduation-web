# Phase 21 — Quy tắc

- Đã được giao code và chọn grad-web Singapore, giá project lúc tạo 0 USD/tháng. Migration remote chỉ vào project đã xác minh; không suy quyền deploy hai site từ quyền tạo DB.
- Không chạy migration trên production để thử nghiệm, không tự provision dịch vụ có phí.
- Private registry, credentials và dữ liệu seed thật không vào repo. Secret key không vào frontend.
- Authenticated không đồng nghĩa admin; scope profile kiểm tra ở database và API.
- API đặc quyền bypass RLS vẫn phải kiểm tra quyền nghiệp vụ; test RLS riêng không thay thế test API.
- Không đổi event/ảnh/hội thoại hoặc bật analytics trong phase nền.
- Đọc skill Supabase và docs/CLI hiện hành trước viết lệnh; migration có version, không đoán tên file/lệnh CLI.
