(()=> {
'use strict';
const API='https://novelty-delices-api.irched2521.workers.dev/api/ads';
const section=document.getElementById('advertisingSection'),grid=document.getElementById('advertisingGrid');
if(!section||!grid)return;
const text=(item,key)=>String(item[key]||'').trim();
const language=()=>document.getElementById('language')?.value||'ar';
const safeUrl=value=>{try{const u=new URL(String(value||''),location.origin);return ['https:'].includes(u.protocol)?u.href:'';}catch{return '';}};
function render(items){
 const lang=language();grid.replaceChildren();
 const valid=items.filter(x=>safeUrl(x.media_url));
 for(const item of valid){
  const card=document.createElement('article');card.className='advertising-card';
  const mediaUrl=safeUrl(item.media_url);
  let media;
  if(item.media_type==='video'){media=document.createElement('video');media.controls=true;media.playsInline=true;media.preload='metadata';}
  else{media=document.createElement('img');media.alt=text(item,'title_'+lang)||'NOVELTY DÉLICES';media.loading='lazy';}
  media.className='advertising-card-media';media.src=mediaUrl;card.append(media);
  const copy=document.createElement('div');copy.className='advertising-card-copy';
  const title=document.createElement('h2');title.textContent=text(item,'title_'+lang)||text(item,'title_ar');copy.append(title);
  const body=text(item,'body_'+lang)||text(item,'body_ar');
  if(body){const p=document.createElement('p');p.textContent=body;copy.append(p);}
  const target=safeUrl(item.target_url);
  if(target){const link=document.createElement('a');link.className='advertising-card-cta';link.href=target;link.target='_blank';link.rel='noopener noreferrer';link.textContent=lang==='fr'?'En savoir plus':lang==='en'?'Learn more':'اكتشف المزيد';copy.append(link);}
  card.append(copy);grid.append(card);
 }
 section.hidden=valid.length===0;
}
let ads=[];
async function load(){try{const r=await fetch(API,{headers:{accept:'application/json'},cache:'no-store'});if(!r.ok)throw new Error('ads unavailable');const data=await r.json();ads=Array.isArray(data.items)?data.items:[];render(ads);}catch(_){section.hidden=true;}}
document.getElementById('language')?.addEventListener('change',()=>render(ads));
load();
})();