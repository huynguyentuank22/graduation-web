import { inputOutcomeLabel } from '../experience/input-outcomes.js';

const stages={greeting:'chào hỏi',grad_news:'chia sẻ tin tốt nghiệp',invite_question:'mời xem thiệp',invitation:'thiệp mời',post_rsvp_question:'xác nhận tham dự',post_toolbar_intro:'giới thiệu các nút',post_toolbar_home:'giới thiệu nút Home',post_toolbar_invitation:'giới thiệu nút thiệp mời',post_toolbar_parking:'giới thiệu bãi đậu xe',post_toolbar_wishes:'giới thiệu bảng lưu bút',experience_complete:'kết thúc hội thoại'};
const options={
 greeting:{friendly:'Hỏi thăm lại',coffee:'Hỏi về tin vui',custom:'Chọn tự nhập'},
 grad_news:{congrats:'Chúc mừng',deadline:'Bày tỏ bất ngờ vì sắp ra trường',custom:'Chọn tự nhập'},
 invite_question:{yes:'Chọn sẽ đến',maybe:'Muốn xem thiệp trước',custom:'Chọn tự nhập'},
 post_rsvp_question:{yes:'Sẽ đến',maybe:'Chưa chắc',no:'Không đến'}
};
function stage(id){if(stages[id])return stages[id];if(id?.startsWith('greet_'))return 'đoạn chào hỏi';if(id?.startsWith('grad_'))return 'đoạn chia sẻ tin tốt nghiệp';if(id?.startsWith('invite_')||id?.startsWith('envelope'))return 'đoạn mời xem thiệp';if(id?.startsWith('post_rsvp_')||id?.startsWith('confirm_question_'))return 'đoạn xác nhận tham dự';if(id?.startsWith('post_toolbar_'))return 'đoạn giới thiệu các nút';if(id?.startsWith('end_'))return 'đoạn kết thúc';return null;}
export function describeHistoryEvent(event,flow){
 const place=stage(event.from_node_id),destination=stage(event.node_id);
 if(event.type==='custom_input')return {title:'Khách tự nhập',text:event.input_text||'(Không có nội dung được lưu)'};
 if(event.type==='input_result')return {title:'Kết quả xử lý câu tự nhập',text:inputOutcomeLabel(event.details?.outcome)};
 if(event.type==='quick_view')return {title:'Khách mở lại thiệp mời'};
 if(event.type==='node_view'){
  const node=flow?.nodes?.find(n=>n.id===event.node_id),source=event.details?.sourceNodeId;
  const variant=node?.variants?.find(v=>v.id===source);
  const text=variant?.text||(!node?.variants?.length||source===node?.sourceNodeId?node?.text||node?.prompt:null);
  return {title:event.initial?'Lời thoại đầu phiên':'Lời thoại hiển thị',text:text||'Không đủ dữ liệu để khôi phục nội dung lời thoại này.'};
 }
 if(event.type==='transition'){
  if(event.option_id){const choice=options[event.from_node_id]?.[event.option_id],label=flow?.nodes?.find(n=>n.id===event.from_node_id)?.options?.find(o=>o.id===event.option_id)?.label;return {title:'Khách chọn',text:label||choice||(place?`Một câu trả lời tại ${place}`:'Không đủ dữ liệu để khôi phục lựa chọn.')};}
  if(event.node_id==='invitation')return {title:'Khách đến phần thiệp mời'};
  if(event.node_id==='experience_complete')return {title:'Khách đến đoạn kết hội thoại'};
  return {title:destination?`Chuyển đến ${destination}`:'Chuyển sang đoạn hội thoại tiếp theo'};
 }
 return {title:'Hoạt động trong hội thoại'};
}
