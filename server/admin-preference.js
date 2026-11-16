// A preference only orders already-authorized memberships; it grants no access.
// Read app_metadata maintained by the server, never user-editable user_metadata.
export function orderedAdminMemberships(memberships, user) {
 const preferred=user?.app_metadata?.admin_default_profile;
 return [...memberships].sort((a,b)=>Number(b.profile_id===preferred)-Number(a.profile_id===preferred)||a.profile_id.localeCompare(b.profile_id));
}
