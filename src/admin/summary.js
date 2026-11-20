const number = new Intl.NumberFormat('vi-VN');
const percent = new Intl.NumberFormat('vi-VN', {style:'percent',minimumFractionDigits:1,maximumFractionDigits:1});
export const ratioLabel = (value,base) => base ? percent.format(value/base) : '—';
export function releaseSummary(data){
 if(!data?.sinceRelease || !data.statisticsStartedAt || !Number.isFinite(Date.parse(data.statisticsStartedAt)))invalid();
 const {total,active,sent,unsent,activeSent,statisticsStartedAt}=data;
 return validateSummary({...data.sinceRelease,total,active,sent,unsent,activeSent,statisticsStartedAt});
}
const count = value => Number.isSafeInteger(value) && value >= 0;
const invalid = () => {throw new Error('Số liệu thống kê chưa đúng định dạng V5 hoặc không nhất quán. Cần cập nhật dữ liệu thống kê rồi thử lại.');};

export function validateSummary(data) {
 if(!data || !data.anonymous || !data.sentRsvp || !data.anonymous.openedRsvp)invalid();
 for(const key of ['total','active','sent','unsent','opened','invitation','completed','yes','maybe','no'])if(!count(data[key]))invalid();
 const a=data.anonymous;
 for(const key of ['visits','invitation','completed','yes','maybe','no'])if(!count(a[key]))invalid();
 if(data.sent+data.unsent!==data.total || ['active','opened','invitation','completed'].some(key=>data[key]>data.total) || a.invitation>a.visits || a.completed>a.visits)invalid();
 if(!count(data.activeSent)||data.activeSent>Math.min(data.sent,data.active)||data.active-data.activeSent>data.unsent)invalid();
 for(const [r,base] of [[data.sentRsvp,data.sent],[a.openedRsvp,a.invitation]]){
  if(!['base','yes','maybe','no'].every(key=>count(r[key])) || r.base!==base || r.yes+r.maybe+r.no>base)invalid();
 }
 return data;
}

const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;};
const n=value=>number.format(value);
function kpi(label,value,base,help){
 const box=el('div',undefined,'v5-kpi'),copy=el('div',undefined,'v5-kpi-copy');copy.append(el('span',label));
 if(base!==null)copy.append(el('small',`${ratioLabel(value,base)} trên ${n(base)}`));
 if(help)copy.append(el('p',help,'v5-help'));
 box.append(copy,el('strong',n(value)));
 return box;
}
function rsvp(data,scope){
 const block=el('div',undefined,'v5-rsvp'),responded=data.yes+data.maybe+data.no;
 const header=el('div',undefined,'v5-rsvp-header'),copy=el('div'),answer=el('div',undefined,'v5-answer');
 copy.append(el('h3','Khả năng tham dự'),el('p',scope,'v5-help'));
 answer.append(el('strong',`${n(responded)}/${n(data.base)}`),el('small',`Đã trả lời · ${ratioLabel(responded,data.base)}`));
 header.append(copy,answer);block.append(header);
 const values=[['yes','Sẽ đến',data.yes],['maybe','Chưa chắc',data.maybe],['no','Không đến',data.no],['unanswered','Chưa trả lời',data.base-responded]];
 if(data.base){
  const bar=el('div',undefined,'v5-bar');bar.setAttribute('aria-hidden','true');
  for(const [key,,value] of values)if(value){const segment=el('span',undefined,`v5-${key}`);segment.style.width=`${value/data.base*100}%`;bar.append(segment);}
  block.append(bar);
 }else block.append(el('p','Chưa có dữ liệu trong tập này.','v5-help'));
 const legend=el('ul',undefined,'v5-legend');
 for(const [key,label,value] of values){
  const item=el('li'),copy=el('div',undefined,'v5-legend-copy');const swatch=el('i',undefined,`v5-swatch v5-${key}`);swatch.setAttribute('aria-hidden','true');
  copy.append(el('span',label),el('small',ratioLabel(value,data.base)));item.append(swatch,copy,el('strong',n(value)));legend.append(item);
 }
 block.append(legend);return block;
}

export function renderDashboardSummary(personal,anonymous,data){
 data=releaseSummary(data); // Validate before touching either region: never leave half a dashboard.
 const since=`Thống kê từ ${new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(data.statisticsStartedAt))} (giờ Việt Nam)`;
 const heading=el('h2','01. Link cá nhân hóa'),total=el('p',`Tổng mã người nhận: ${n(data.total)}`,'v5-total');
 const top=el('div',undefined,'v5-overview'),sending=el('div',undefined,'v5-sending');
 sending.append(el('h3','Tình trạng gửi thiệp · Link đang hoạt động'));
 const sendingBody=el('div',undefined,'v5-sending-body');
 if(data.active){
  const donut=el('div',undefined,'v5-donut');donut.style.setProperty('--sent-angle',`${data.activeSent/data.active*360}deg`);donut.setAttribute('aria-hidden','true');
  const center=el('div',undefined,'v5-donut-center');center.append(el('strong',ratioLabel(data.activeSent,data.active)),el('small','đã gửi'));donut.append(center);sendingBody.append(donut);
 }else sendingBody.append(el('p','Chưa có link đang hoạt động.','v5-help'));
 const sendingLegend=el('div',undefined,'v5-sending-legend');
 for(const [key,label,value] of [['sent','Đã gửi',data.activeSent],['unsent','Chưa gửi',data.active-data.activeSent]]){
  const item=el('div',undefined,`v5-${key}-count`),caption=el('div',undefined,'v5-sending-caption'),swatch=el('i',undefined,`v5-swatch v5-${key==='sent'?'yes':'unsent'}`);
  swatch.setAttribute('aria-hidden','true');caption.append(swatch,el('span',label));item.append(caption,el('strong',n(value)),el('small',`${ratioLabel(value,data.active)} trên ${n(data.active)} mã`));sendingLegend.append(item);
 }
 sendingBody.append(sendingLegend);sending.append(sendingBody);
 const kpis=el('div',undefined,'v5-kpis');
 for(const [key,label] of [['opened','Đã tương tác'],['invitation','Đã mở thiệp'],['completed','Đã hoàn tất đầu']])kpis.append(kpi(label,data[key],data.total));
 top.append(sending,kpis);
 personal.replaceChildren(heading,el('p',since,'v5-help'),total,top,rsvp(data.sentRsvp,`Trong ${n(data.sent)} mã đã gửi`),el('p','Tổng mã gồm cả link vô hiệu hóa. Đã gửi do admin đánh dấu thủ công. Các mốc tiến trình tính từ lúc release và có thể chồng nhau; lựa chọn gần nhất sau mốc không xác nhận khách thực tế có mặt. Thống kê toàn website, không theo bộ lọc danh sách.','v5-help'));
 const a=data.anonymous,anonKpis=el('div',undefined,'v5-kpis');
 anonKpis.append(kpi('Phiên truy cập',a.visits,null),kpi('Phiên mở thiệp',a.invitation,a.visits),kpi('Phiên hoàn tất',a.completed,a.visits));
 anonymous.replaceChildren(el('h2','02. Link mặc định'),el('p',`${since} · Trong 90 ngày gần nhất`,'v5-help'),anonKpis,rsvp(a.openedRsvp,`Trong ${n(a.invitation)} phiên đã mở thiệp`),el('p','Chỉ đếm phiên bắt đầu từ mốc release, không phải số người duy nhất; không cộng với mã cá nhân hóa. Tên và xưng hô do khách tự khai. Tải lại cùng tab tiếp tục phiên; Home hoặc tab mới có thể tạo phiên khác.','v5-help'));
}
