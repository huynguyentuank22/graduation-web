// Explicit copy-only V4 transform, also imported by QA. Workbook remains untouched.
import { readFile,writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
export const guestbookCopy={
 paper:{canvas:[1254,1254],bounds:[238,104,766,1052],slice:90},
 title:'Bảng lưu bút',close:'Đóng bảng',intro:'',listLabel:'Lời chúc đã công khai',
 loadMore:'Xem thêm lời chúc cũ',refresh:'Refresh',colorLabel:'Màu giấy',colors:{blue:'Xanh',red:'Đỏ',purple:'Tím',yellow:'Vàng',pink:'Hồng'},prompt:'Để lại một lời chúc nhỏ nha ♡',
 compose:'Bạn muốn nhắn điều gì? (2–500 ký tự, tối đa 8 dòng)',mode:'Cách ký lời chúc',
 anonymous:'Gửi ẩn danh',signed:'Ký tên',name:'Tên hiển thị',authorPlaceholder:'Tên bạn muốn mọi người nhìn thấy (tối đa 80 ký tự)',
 submit:'Ghim lời chúc',save:'Lưu lời chúc',submitting:'Đang ghim lên bảng…',cancelEdit:'Hủy sửa',loading:'Đang mở bảng lưu bút…',
 empty:'Bảng còn trống nè. Hãy là người ghim lời chúc đầu tiên!',failed:'Chưa thực hiện được. Bạn thử lại nha.',
 unavailable:'Chưa kết nối được bảng lưu bút. Bạn tải lại trang hoặc thử lại sau nha.',
 tooMany:'Có hơi nhiều thao tác liên tiếp. Bạn thử lại sau nha.',conflict:'Bài đã thay đổi. Hãy mở lại bản mới nhất trước khi sửa.',
 forbidden:'Không còn quyền sửa bài này trên trình duyệt hiện tại.',
 status_pending:'Lời chúc đã được nhận và đang chờ duyệt.',status_published:'Lời chúc đã được ghim lên bảng rồi nè!',
 status_hidden:'Lời chúc hiện đang được ẩn. Sửa nội dung không tự công khai lại bài.',editMine:'Sửa lời chúc của mình',
 chooseMine:'Chọn lời chúc muốn sửa',moreMine:'Xem thêm lời chúc của mình',
 retry:'Gửi lại thao tác đang chờ',retryPending:'Còn một thao tác chưa xác nhận. Hãy gửi lại thao tác đó trước để tránh đăng trùng.',
 reconcile:'Nội dung đang sửa vẫn được giữ. Bấm Sửa lời chúc của mình để lấy bản trên máy chủ.',
 storageWarning:'Trình duyệt không lưu được mã sửa. Sau khi đóng trang, bạn có thể mất quyền sửa lời chúc.'
};
export function v4Copy(flow){
 const intro=flow.nodes.find(n=>n.id==='post_toolbar_intro'),parking=flow.nodes.find(n=>n.id==='post_toolbar_parking');
 intro.text=intro.text.replace('3 nút','4 nút');
 parking.text=parking.text.split(/\s*Nút Lời chúc/)[0].trim()+'\n\nNút Lời chúc mở bảng lưu bút để {{recipient.address}} gửi lời chúc cho {{speaker.self}}, hoặc đọc những lời nhắn mọi người đã ghim trên bảng nha!';
 return flow;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 for(const profile of ['huy','lina']){
  const dir=new URL(`../profiles/${profile}/`,import.meta.url),read=async name=>JSON.parse(await readFile(new URL(name,dir),'utf8'));
  const write=(name,value)=>writeFile(new URL(name,dir),JSON.stringify(value,null,2)+'\n');
  const ui=await read('ui.vi.json');ui.wishes='Lời chúc tốt nghiệp';ui.guestbook={...guestbookCopy,intro:`Những lời chúc nhỏ xíu dành cho ${profile==='huy'?'Huy':'Vân'}`};await write('ui.vi.json',ui);
  for(const name of ['dialogues/friend.vi.json','dialogues/senior.vi.json','dialogues/junior.vi.json','conversation.vi.json']){
   const flow=await read(name);
   if(flow.nodes.some(n=>n.id==='post_toolbar_wishes'))continue; // Workbook owns this editable copy.
   if(!flow.contentRevision.includes('-v4')){
    flow.compatibleContentRevisions=[flow.contentRevision];
    flow.contentRevision=flow.contentRevision.replace(/(:friend)?$/, '-v4$1');
   }
   if(/-v4(?::friend)?$/.test(flow.contentRevision)){
    flow.compatibleContentRevisions=[...new Set([...(flow.compatibleContentRevisions||[]),flow.contentRevision])];
    flow.contentRevision=flow.contentRevision.replace('-v4','-v4-copy2');
   }
   v4Copy(flow);
   // Canonical is already resolved, so resolve only the newly appended token.
   if(name==='conversation.vi.json')for(const node of flow.nodes)if(node.text)node.text=node.text.replaceAll('{{speaker.self}}','tui').replaceAll('{{recipient.address}}','bạn').replace('những lời nhắn dành cho Vân.','những lời nhắn dành cho tui.');
   await write(name,flow);
  }
 }
}
