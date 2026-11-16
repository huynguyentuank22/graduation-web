# Neo cụm trả lời — 16/11/2026

## Thay đổi

- `.dialogue-content` dùng flex cột; con không co chiều cao, `.choice-list` dùng margin-top auto để neo cả option và form xuống đáy vùng chữ.
- Giữ padding, chiều cao tối thiểu khung, cột portrait, cơ chế hiện lựa chọn sau typewriter và nội dung flow.
- Không dùng absolute cho lựa chọn; câu dài vẫn tham gia bố cục, tránh chồng nội dung. Chevron phản hồi vẫn neo theo quy tắc cũ.

## Kiểm tra

- `npm test`: 54 test đạt; build Huy/Lina đạt.
- `UI_BASE_URL=http://127.0.0.1:<port> npm run test:ui`: cả hai profile đạt ở 1440×900, 1366×768, 390×844, 320×568, 844×390, 390×1000, 573×867.
- Regression đo cụm trả lời sát padding đáy, không chồng câu hỏi; thay câu bằng câu ngắn không đổi vị trí đáy hoặc chiều cao panel. Thực hiện ở node đầu và các choice trước thiệp trong flow.
- Kiểm tra hiện option sau typewriter, focus, custom/fallback, replay, quick view, animation và khung cố định vẫn đạt.

Không đổi graph, dữ liệu người nhận hoặc schema DB. Chủ thiệp đã yêu cầu rà docs và push nếu đạt; phát hành các đợt sau cần yêu cầu riêng.
