import test from 'node:test';
import assert from 'node:assert/strict';
import { wishDisplayTimestamp } from '../src/admin/wish-time.js';
test('admin wish display time validates the calendar and converts Vietnam time independent of device timezone',()=>{
 assert.equal(wishDisplayTimestamp('19/11/26','09:30'),'2026-11-19T02:30:00.000Z');
 assert.equal(wishDisplayTimestamp('01/01/26','00:15'),'2025-12-31T17:15:00.000Z');
 assert.equal(wishDisplayTimestamp('29/02/28','23:59'),'2028-02-29T16:59:00.000Z');
 assert.equal(wishDisplayTimestamp(),null);
 for(const [date,time] of [['31/02/26','09:30'],['29/02/26','09:30'],['19/11/26','24:00'],['19/11/26',''],['','09:30'],['1/1/26','09:30']])assert.throws(()=>wishDisplayTimestamp(date,time));
});
