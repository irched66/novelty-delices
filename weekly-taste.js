(()=>{
'use strict';
const API='https://novelty-delices-api.irched2521.workers.dev/api/';
const $=id=>document.getElementById(id);
const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function init(){
 const section=$('weeklyTaste'); if(!section)return;
 try{
  const [settingsResponse,productsResponse]=await Promise.all([fetch(API+'settings'),fetch(API+'products')]);
  if(!settingsResponse.ok||!productsResponse.ok)return;
  const settingsData=await settingsResponse.json(),productsData=await productsResponse.json();
  const settings=settingsData.settings||{}, product=(productsData.items||[]).find(p=>String(p.id)===String(settings.weekly_product_id)&&Number(p.active)!==0);
  if(!product)return;
  $('weeklyTasteName').textContent=product.name_ar||'منتج NOVELTY';
  $('weeklyTasteDescription').textContent=settings.weekly_description||product.description||'اختيار مميز من حلويات NOVELTY DÉLICES لهذا الأسبوع.';
  const prices=[['بالقطعة',product.piece??product.price],['بالكيلوغرام',product.kg],['نصف الجملة',product.half_wholesale],['الجملة',product.wholesale]].filter(x=>x[1]!==null&&x[1]!==undefined&&x[1]!=='' ).map(x=>'<span>'+x[0]+': <b>'+safe(Number(x[1]).toLocaleString('fr-FR'))+' دج</b></span>');
  $('weeklyTastePrices').innerHTML=prices.join('');
  const image=$('weeklyTasteImage'); if(product.image_url){image.src=product.image_url;image.hidden=false;}else{image.hidden=true;}
  const order=$('weeklyTasteOrder');order.href='/#catalog';order.addEventListener('click',()=>{try{const card=[...document.querySelectorAll('#productGrid .product-card')].find(el=>el.textContent.includes(product.name_ar));card?.scrollIntoView({behavior:'smooth',block:'center'});}catch{}});
  section.hidden=false;
 }catch(error){console.warn('Weekly taste unavailable:',error);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
