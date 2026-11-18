import test from 'node:test';
import assert from 'node:assert/strict';
import { describeHistoryEvent } from '../src/admin/history.js';

test('history describes actions without inventing dialogue for old or unknown revisions',()=>{
 assert.match(describeHistoryEvent({type:'transition',from_node_id:'post_rsvp_question',option_id:'maybe'}).text,/Chưa chắc/);
 assert.match(describeHistoryEvent({type:'transition',from_node_id:'invite_question',option_id:'maybe'}).text,/xem thiệp trước/);
 assert.deepEqual(describeHistoryEvent({type:'custom_input',input_text:'Chúc mừng nhé!'}),{title:'Khách tự nhập',text:'Chúc mừng nhé!'});
 assert.equal(describeHistoryEvent({type:'transition',from_node_id:'old_unknown',option_id:'x'}).text,'Không đủ dữ liệu để khôi phục lựa chọn.');
 assert.equal(describeHistoryEvent({type:'quick_view'}).title,'Khách mở lại thiệp mời');
 const flow={nodes:[{id:'experience_complete',text:'Câu mặc định',sourceNodeId:'end_maybe',variants:[{id:'end_yes',text:'Hẹn gặp lại!'}]}]};
 assert.equal(describeHistoryEvent({type:'node_view',node_id:'experience_complete',details:{sourceNodeId:'end_yes'}},flow).text,'Hẹn gặp lại!');
 assert.match(describeHistoryEvent({type:'node_view',node_id:'experience_complete',details:{sourceNodeId:'missing'}},flow).text,/Không đủ dữ liệu/);
});
