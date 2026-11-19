export function wishDisplayTimestamp(date='',time=''){
 if(typeof date!=='string'||typeof time!=='string')throw Error('Nhập ngày dd/mm/yy và giờ hh:mm.');
 date=date.trim();time=time.trim();if(!date&&!time)return null;
 const match=/^(\d{2})\/(\d{2})\/(\d{2})$/.exec(date);
 if(!match||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Nhập đủ ngày dd/mm/yy và giờ hh:mm.');
 const [,day,month,year]=match,local=new Date(`20${year}-${month}-${day}T${time}:00Z`);
 if(!Number.isFinite(local.getTime())||local.getUTCDate()!==Number(day)||local.getUTCMonth()+1!==Number(month))throw Error('Ngày không hợp lệ.');
 return new Date(local.getTime()-7*60*60*1000).toISOString();
}
