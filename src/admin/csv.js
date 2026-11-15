export function exportCsv(rows) {
 const field=value=>{let s=String(value??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 return '\ufeff'+rows.map(r=>r.map(field).join(',')).join('\r\n');
}
