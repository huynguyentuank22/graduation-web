import test from 'node:test';
import assert from 'node:assert/strict';
import {validateSummary,ratioLabel,releaseSummary} from '../src/admin/summary.js';

const zero=()=>({total:0,active:0,activeSent:0,sent:0,unsent:0,opened:0,invitation:0,completed:0,yes:0,maybe:0,no:0,sentRsvp:{base:0,yes:0,maybe:0,no:0},anonymous:{visits:0,invitation:0,completed:0,yes:0,maybe:0,no:0,openedRsvp:{base:0,yes:0,maybe:0,no:0}}});
test('V5 validates populations and never treats missing fields or invalid counts as zero',()=>{
 assert.equal(validateSummary(zero()).total,0);assert.equal(ratioLabel(0,0),'—');assert.equal(ratioLabel(1,3),'33,3%');
 const invalid=[null,{}, {...zero(),sentRsvp:undefined}, {...zero(),total:1}, {...zero(),total:'0'}, {...zero(),opened:-1}, {...zero(),active:0.5}, {...zero(),sentRsvp:{base:0,yes:1,maybe:0,no:0}}, {...zero(),anonymous:{...zero().anonymous,openedRsvp:{base:1,yes:0,maybe:0,no:0}}}];
 for(const data of invalid)assert.throws(()=>validateSummary(data),/V5/);
 const legacy=zero();legacy.yes=100;legacy.anonymous.yes=100;
 assert.equal(validateSummary(legacy),legacy,'legacy RSVP is not used as a replacement for scoped RSVP');
});
test('dashboard uses only release counts and never falls back to historical progress',()=>{
 const old=zero();old.total=10;old.unsent=10;old.opened=8;
 assert.throws(()=>releaseSummary(old),/V5/);
 const result=releaseSummary({...old,statisticsStartedAt:'2026-11-16T16:52:00Z',sinceRelease:{...zero(),total:10,unsent:10,opened:2}});
 assert.equal(result.opened,2);assert.equal(result.total,10);
 const partial={...zero()};delete partial.opened;
 assert.throws(()=>releaseSummary({...old,statisticsStartedAt:'2026-11-16T16:52:00Z',sinceRelease:partial}),/V5/,'missing release count cannot reuse the old count');
});
