import test from 'node:test';
import assert from 'node:assert/strict';
import { describeAudit } from '../src/admin/audit.js';

test('audit descriptions identify changes and use the recorded recipient name',()=>{
 const edited=describeAudit({action:'update_recipient',recipient_name:'Current',changes:{before:{name:'An',active:true,version:1},after:{name:'Anh An',active:false,version:2}}});
 assert.equal(edited.title,'Sửa người nhận: Anh An');assert.deepEqual(edited.lines,['Tên gọi: An → Anh An','Trạng thái link: Hoạt động → Vô hiệu hóa']);
 assert.match(describeAudit({action:'mark_sent',recipient_name:'An',changes:{after:null}}).title,/Bỏ đánh dấu/);
 assert.deepEqual(describeAudit({action:'wish_moderate',wish_message:'Chúc mừng!',changes:{before:'published',after:'hidden',reason:'Trùng bài'}}).lines,['Lời chúc: Chúc mừng!','Công khai → Đã ẩn','Lý do: Trùng bài']);
 assert.match(describeAudit({action:'membership',target_email:'qa@example.invalid',changes:{role:'viewer'}}).title,/qa@example.invalid/);
});
