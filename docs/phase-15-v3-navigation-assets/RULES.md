# Phase 15 — Quy tắc

- Không tự gọi image generation trong đợt lập docs này.
- Asset nguyên bản, không lấy từ game; giữ palette gỗ/tan/plum, pixel vuông và nền alpha.
- Prompt Parking theo mô tả scooter/location không chữ của SPEC; không tự thêm chữ P dù bảng ý tưởng cho phép cân nhắc.
- Label truy cập là HTML, không đóng chữ vào ảnh; source draft không được gọi là native 24×24.
- Toolbar dùng nút vuông 44×44px, vùng hình 36×36px. Chuẩn hóa phần hình nhìn thấy theo crop metadata trong ui.vi.json, giữ tỷ lệ gốc; không lấy toàn canvas có lề alpha làm kích thước icon.
- Thay mapping ảnh không đổi logic điều hướng; thiếu ảnh vẫn dùng SVG/CSS tạm hoặc nút có nhãn.
- Không vẽ lại bộ portrait, khung hoặc toàn bộ UI ngoài phạm vi icon.
