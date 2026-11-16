import test from 'node:test';
import assert from 'node:assert/strict';
import { orderedAdminMemberships } from '../server/admin-preference.js';

test('admin default is server preference among authorized profiles only',()=>{
 const memberships=[{profile_id:'huy',role:'owner'},{profile_id:'lina',role:'owner'}];
 assert.deepEqual(orderedAdminMemberships(memberships,{app_metadata:{admin_default_profile:'lina'}}).map(x=>x.profile_id),['lina','huy']);
 assert.deepEqual(orderedAdminMemberships(memberships,{user_metadata:{admin_default_profile:'lina'}}),memberships);
 assert.deepEqual(orderedAdminMemberships(memberships.slice(0,1),{app_metadata:{admin_default_profile:'lina'}}),memberships.slice(0,1));
 assert.equal(memberships[0].profile_id,'huy');
});
