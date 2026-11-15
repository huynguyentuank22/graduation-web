import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('OOXML importer resolves direct/shared references instead of stale cached values',()=>{
 const code = `import importlib.util, tempfile, zipfile, pathlib
spec=importlib.util.spec_from_file_location('importer','scripts/import-dialogue-workbook.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
with tempfile.TemporaryDirectory() as folder:
 p=pathlib.Path(folder)/'fixture.xlsm'
 with zipfile.ZipFile(p,'w') as z:
  names=['friend','senior','junior','Xưng hô']
  z.writestr('xl/workbook.xml','<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+''.join('<sheet name="'+n+'" sheetId="'+str(i)+'" r:id="r'+str(i)+'"/>' for i,n in enumerate(names))+'</sheets></workbook>')
  z.writestr('xl/_rels/workbook.xml.rels','<Relationships>'+''.join('<Relationship Id="r'+str(i)+'" Target="worksheets/s'+str(i)+'.xml"/>' for i in range(4))+'</Relationships>')
  for i in range(4):
   z.writestr('xl/worksheets/s'+str(i)+'.xml','<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="E1" t="inlineStr"><is><t>horizontal</t></is></c><c r="H1"><f t="shared" si="1" ref="H1:I1">D1</f><v>stale</v></c><c r="I1"><f t="shared" si="1"/><v>wrong</v></c><c r="D1" t="inlineStr"><is><t>first</t></is></c><c r="F1"><f t="shared" si="0" ref="F1:F2">D1</f><v>stale</v></c><c r="G1"><f>$D$1</f><v>wrong</v></c></row><row r="2"><c r="D2" t="inlineStr"><is><t>second</t></is></c><c r="F2"><f t="shared" si="0"/><v>wrong</v></c></row></sheetData></worksheet>')
 sheets=m.read_sheets(p)
 assert sheets['friend']['F1']=='first'
 assert sheets['friend']['F2']=='second'
 assert sheets['friend']['G1']=='first'
 assert sheets['friend']['I1']=='horizontal'
 assert m.text_tokens('Em hello.','senior','speaker')==m.text_tokens('<em> hello.','senior','speaker')
assert m.text_tokens('<anh/chị> sẽ đến','junior','option',confirm=True)=='{{recipient.self}} sẽ đến'
def person(kind,d,e,f,g):
 return m.registry(dict(A8='huy',B8='test',C8='Test',D8=d,E8=e,F8=f,G8=g,H8=kind))['profiles']['huy']['test']
assert person('friend','tao','mày','mày','tao')['recipientSelf']=='tao'
assert person('friend','tui','ông','ông','tui')['recipientAddress']=='ông'
assert person('friend','con','mẹ','mẹ','con')['recipientSelf']=='mẹ'
assert person('senior','em','chị','chị','em')['recipientSelf']=='chị'
assert person('junior','chị','em','em','chị')['recipientSelf']=='em'
`;
 const result=spawnSync('python',['-B','-X','utf8','-c',code],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);
});
