export const inputOutcomes=Object.freeze({
 classified:'Phân loại thành công',uncertain:'Không rõ ý, dùng dự phòng',invalid_response:'Kết quả không hợp lệ, dùng dự phòng',
 provider_missing:'Chưa cấu hình dịch vụ, dùng dự phòng',provider_http:'Dịch vụ trả lỗi, dùng dự phòng',provider_timeout:'Dịch vụ hết thời gian, dùng dự phòng',provider_network:'Lỗi kết nối dịch vụ, dùng dự phòng',rate_limited:'Giới hạn lượt xử lý, dùng dự phòng',
 http_error:'API trả lỗi, dùng dự phòng',network_error:'Lỗi kết nối, dùng dự phòng',timeout:'Hết thời gian chờ, dùng dự phòng',cancelled:'Đã hủy xử lý'
});
export const inputOutcomeLabel=value=>inputOutcomes[value]||'Chưa ghi nhận kết quả';
