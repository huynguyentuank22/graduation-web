const fields={name:'Tên gọi',code:'Mã link',self:'Người mời tự xưng',address:'Người mời gọi khách',recipient_self:'Khách tự xưng',recipient_address:'Khách gọi người mời',dialogue_type:'Nhóm hội thoại',active:'Trạng thái link'};
const roles={owner:'Chủ sở hữu',editor:'Quản lý người nhận',viewer:'Chỉ xem',none:'Thu hồi quyền'};
const statuses={published:'Công khai',hidden:'Đã ẩn',pending:'Giữ riêng'};
const value=(key,v)=>v===null||v===undefined||v===''?'Chưa có':key==='active'?(v?'Hoạt động':'Vô hiệu hóa'):key==='dialogue_type'?({friend:'Bạn bè',senior:'Anh/chị/thầy cô',junior:'Đàn em'}[v]||String(v)):String(v);
export function describeAudit(row){
 const change=row.changes||{},before=change.before||{},after=change.after||{};
 const target=after.name||before.name||row.recipient_name||'người nhận không còn trong danh sách';
 if(row.action==='create_recipient')return {title:`Thêm người nhận: ${target}`,lines:Object.entries(fields).filter(([key])=>after[key]!==undefined).map(([key,label])=>`${label}: ${value(key,after[key])}`)};
 if(row.action==='update_recipient')return {title:`Sửa người nhận: ${target}`,lines:Object.entries(fields).filter(([key])=>before[key]!==after[key]).map(([key,label])=>`${label}: ${value(key,before[key])} → ${value(key,after[key])}`)};
 if(row.action==='mark_sent')return {title:`${change.after?'Đánh dấu đã gửi thiệp':'Bỏ đánh dấu đã gửi thiệp'}: ${target}`,lines:[]};
 if(row.action==='membership')return {title:`Thay đổi quyền: ${row.target_email||'Tài khoản không còn tồn tại'}`,lines:[`Quyền: ${roles[change.role]||'Không xác định'}`]};
 if(row.action==='wish_moderate')return {title:'Thay đổi trạng thái lời chúc',lines:[...(row.wish_message?[`Lời chúc: ${row.wish_message}`]:[]),`${statuses[change.before]||'Trạng thái trước'} → ${statuses[change.after]||'Trạng thái mới'}`,...(change.reason?[`Lý do: ${change.reason}`]:[])]};
 if(row.action==='wish_create')return {title:'Thêm lời chúc từ admin',lines:[...(change.message?[`Lời chúc: ${change.message}`]:[]),`Tên công khai: ${change.author||'Ẩn danh'}`,...(change.displayCreatedAt?[`Thời gian hiển thị: ${new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Saigon'}).format(new Date(change.displayCreatedAt))}`]:[])]};
 return {title:'Thao tác quản trị khác',lines:['Chưa có mô tả cho loại thao tác này.']};
}
