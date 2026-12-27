// Keep the public storefront separate from the authenticated administrator area.
// Capture the footer action before the legacy drawer handler can open a local-only panel.
const adminEntryButton=document.getElementById('adminOpen');
adminEntryButton?.addEventListener('click',event=>{
  event.preventDefault();
  event.stopImmediatePropagation();
  window.location.assign('/admin-login.html');
},{capture:true});
