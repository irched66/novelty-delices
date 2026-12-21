const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const wilayas=['أدرار','الشلف','الأغواط','أم البواقي','باتنة','بجاية','بسكرة','بشار','البليدة','البويرة','تمنراست','تبسة','تلمسان','تيارت','تيزي وزو','الجزائر','الجلفة','جيجل','سطيف','سعيدة','سكيكدة','سيدي بلعباس','عنابة','قالمة','قسنطينة','المدية','مستغانم','المسيلة','معسكر','ورقلة','وهران','البيض','إليزي','برج بوعريريج','بومرداس','الطارف','تندوف','تيسمسيلت','الوادي','خنشلة','سوق أهراس','تيبازة','ميلة','عين الدفلى','النعامة','عين تموشنت','غرداية','غليزان','تيميمون','برج باجي مختار','أولاد جلال','بني عباس','عين صالح','عين قزام','تقرت','جانت','المغير','المنيعة','أفلو','بريكة','القنطرة','بئر العاتر','العريشة','قصر الشلالة','عين وسارة','مسعد','قصر البخاري','بوسعادة','الأبيض سيدي الشيخ'];
const translations={
ar:{tagline:'حلويات ومرطبات وعجائن',navHome:'الرئيسية',navCatalog:'المنتجات',navOccasions:'المناسبات',navDelivery:'التوصيل',navContact:'اتصل بنا',heroEyebrow:'ذوق يليق بأجمل لحظاتكم',heroTitle:'حلاوة التفاصيل…<br><em>وفرحة المناسبات</em>',heroText:'تشكيلة من الحلويات التقليدية والعصرية، والمرطبات والمملحات والعجائن، تُحضّر بعناية لتناسب مختلف المناسبات والطلبات الخاصة.',explore:'اكتشفوا تشكيلتنا',customOrder:'اطلبوا للمناسبات',trust1:'تحضير بعناية',trust2:'طلبات حسب المناسبة',trust3:'قسنطينة وكل الجزائر',catalogEyebrow:'اختاروا ما يطيب لكم',catalogTitle:'تشكيلة NOVELTY',catalogDesc:'تصفّحوا الأصناف، واختاروا ما يناسب ذوقكم ومناسبتكم.',all:'الكل',traditional:'تقليدية',modern:'عصرية',pastry:'مرطبات',savory:'مملحات',dough:'عجائن',occasionEyebrow:'لكل فرحة حكاية',occasionTitle:'نُزيّن مناسباتكم<br><em>بأحلى الاختيارات</em>',occasionText:'تشكيلات قابلة للتنسيق حسب عدد الضيوف، نوع المناسبة والميزانية.',weddings:'الأعراس',weddingsDesc:'علب وتشكيلات راقية لضيافة لا تُنسى.',celebrations:'الختان والتخرج',celebrationsDesc:'حلويات ومملحات بتنسيق يليق بالفرحة.',family:'المناسبات العائلية',familyDesc:'طلبات خاصة ولمّات بطعم جميل.',mediaEyebrow:'هوية محلية من قسنطينة',mediaTitle:'قسنطينة في ألبوم NOVELTY',mediaDesc:'لقطة مختارة من مدينة قسنطينة، موطن NOVELTY DÉLICES.',deliveryEyebrow:'من قسنطينة إلى كل ولاية',deliveryTitle:'فرحتكم توصلنا<br><em>وين ما تكونوا</em>',deliveryText:'مقر النشاط قسنطينة، ونستقبل طلبات الاستفسار من جميع ولايات الجزائر. يتم تأكيد إمكانية التوصيل والتكلفة قبل تثبيت الطلب.',wilayas:'ولاية جزائرية',deliverySmall:'التوصيل حسب المنطقة والاتفاق المسبق',ourAddress:'عنواننا وموقعنا',addressTitle:'زورونا في NOVELTY DÉLICES',businessAddress:'حي عدل CSCEC، مسكن 1288، العمارة A3، رقم 31، علي منجلي، الخروب، ولاية قسنطينة، الجزائر.',directions:'📍 افتح GPS للوصول إلينا',directionsNote:'يفتح Google Maps ليحدد مسارك من موقعك الحالي إلى عنواننا.',contactEyebrow:'يسعدنا تواصلكم',contactTitle:'للطلب والاستفسار',contactText:'أرسلوا تفاصيل طلبكم، وسنعاود التواصل معكم لتأكيد السعر والتوفر والتوصيل.',yourName:'الاسم الكامل',phone:'رقم الهاتف',wilaya:'الولاية',daira:'الدائرة',commune:'البلدية',postalCode:'الرمز البريدي',details:'تفاصيل الطلب',sendRequest:'إرسال طلب الاستفسار',formNote:'هذا طلب استفسار أولي، ولا يُعدّ تأكيداً للحجز أو السعر.',detectLocation:'📍 تحديد موقعي تلقائياً',locationHelp:'لن نستخدم موقعك إلا بعد ضغطك على الزر وموافقتك في المتصفح.',cartTitle:'سلة الطلبات',continueOrder:'متابعة الطلب'},
fr:{tagline:'Pâtisseries, douceurs et pâtes',navHome:'Accueil',navCatalog:'Produits',navOccasions:'Occasions',navDelivery:'Livraison',navContact:'Contact',heroEyebrow:'Le goût des beaux instants',heroTitle:'La beauté du détail…<br><em>la joie de célébrer</em>',heroText:'Une sélection de pâtisseries traditionnelles et modernes, de douceurs, de salés et de pâtes, préparée avec soin pour vos événements et demandes personnalisées.',explore:'Découvrir la collection',customOrder:'Commande événementielle',trust1:'Préparé avec soin',trust2:'Sur commande',trust3:'Constantine et Algérie',catalogEyebrow:'Choisissez vos envies',catalogTitle:'La collection NOVELTY',catalogDesc:'Découvrez nos catégories et composez votre sélection.',all:'Tout',traditional:'Traditionnel',modern:'Moderne',pastry:'Pâtisserie',savory:'Salé',dough:'Pâtes',occasionEyebrow:'À chaque joie son histoire',occasionTitle:'Sublimez vos fêtes<br><em>avec élégance</em>',occasionText:'Des assortiments adaptés à vos invités, votre événement et votre budget.',weddings:'Mariages',weddingsDesc:'Coffrets et assortiments raffinés.',celebrations:'Circoncision et réussite',celebrationsDesc:'Douceurs et salés pour vos célébrations.',family:'Fêtes familiales',familyDesc:'Commandes personnalisées et moments partagés.',mediaEyebrow:'Une identité ancrée à Constantine',mediaTitle:'Constantine dans l’univers NOVELTY',mediaDesc:'Une vue choisie de Constantine, ville d’origine de NOVELTY DÉLICES.',deliveryEyebrow:'De Constantine à chaque wilaya',deliveryTitle:'Votre fête nous rapproche<br><em>où que vous soyez</em>',deliveryText:'Activité basée à Constantine. Les demandes sont ouvertes dans toutes les wilayas. Disponibilité et frais confirmés avant validation.',wilayas:'wilayas algériennes',deliverySmall:'Livraison selon zone et accord préalable',ourAddress:'Notre adresse et localisation',addressTitle:'Rendez-nous visite chez NOVELTY DÉLICES',businessAddress:'Cité AADL CSCEC, logement 1288, bâtiment A3, n° 31, Ali Mendjeli, El Khroub, Constantine, Algérie.',directions:'📍 Itinéraire GPS vers nous',directionsNote:'Google Maps calcule votre itinéraire depuis votre position actuelle.',contactEyebrow:'Restons en contact',contactTitle:'Commande et renseignements',contactText:'Envoyez votre demande pour confirmer disponibilité, prix et livraison.',yourName:'Nom complet',phone:'Téléphone',wilaya:'Wilaya',daira:'Daïra',commune:'Commune',postalCode:'Code postal',details:'Détails de la demande',sendRequest:'Envoyer la demande',formNote:'Demande indicative, sans confirmation de réservation ni de prix.',detectLocation:'📍 Utiliser ma position GPS',locationHelp:'Votre position ne sera demandée qu’après votre clic et votre autorisation.',cartTitle:'Panier',continueOrder:'Continuer',},
en:{tagline:'Pastries, sweets & dough',navHome:'Home',navCatalog:'Products',navOccasions:'Occasions',navDelivery:'Delivery',navContact:'Contact',heroEyebrow:'A taste for your finest moments',heroTitle:'Beautiful details…<br><em>joyful occasions</em>',heroText:'A selection of traditional and modern pastries, desserts, savory items and dough, carefully prepared for events and special requests.',explore:'Explore the collection',customOrder:'Event orders',trust1:'Made with care',trust2:'Made to order',trust3:'Constantine & Algeria',catalogEyebrow:'Find your favorites',catalogTitle:'The NOVELTY collection',catalogDesc:'Browse our categories and choose what suits your occasion.',all:'All',traditional:'Traditional',modern:'Modern',pastry:'Pastries',savory:'Savory',dough:'Dough',occasionEyebrow:'Every celebration has a story',occasionTitle:'Make your moments<br><em>beautifully memorable</em>',occasionText:'Custom assortments for your guests, occasion and budget.',weddings:'Weddings',weddingsDesc:'Elegant boxes and assortments.',celebrations:'Celebrations',celebrationsDesc:'Sweet and savory selections for special days.',family:'Family gatherings',familyDesc:'Personalized orders for sharing.',mediaEyebrow:'A local identity from Constantine',mediaTitle:'Constantine in the NOVELTY story',mediaDesc:'A selected view of Constantine, home of NOVELTY DÉLICES.',deliveryEyebrow:'From Constantine to every region',deliveryTitle:'Your celebration, delivered<br><em>wherever possible</em>',deliveryText:'Based in Constantine, accepting inquiries from all Algerian wilayas. Delivery availability and fees are confirmed before order approval.',wilayas:'Algerian wilayas',deliverySmall:'Delivery by area and prior agreement',ourAddress:'Our address & location',addressTitle:'Visit NOVELTY DÉLICES',businessAddress:'AADL CSCEC district, residence 1288, building A3, no. 31, Ali Mendjeli, El Khroub, Constantine, Algeria.',directions:'📍 Get GPS directions',directionsNote:'Google Maps will guide you from your current location to our address.',contactEyebrow:'We would love to hear from you',contactTitle:'Orders & inquiries',contactText:'Send your request and we will confirm availability, pricing and delivery.',yourName:'Full name',phone:'Phone number',wilaya:'Wilaya',daira:'District',commune:'Municipality',postalCode:'Postal code',details:'Order details',sendRequest:'Send inquiry',formNote:'This is an initial inquiry, not a confirmed booking or price.',detectLocation:'📍 Use my GPS location',locationHelp:'Your location is requested only after you tap and grant browser permission.',cartTitle:'Your cart',continueOrder:'Continue'}
};
let lang='ar',products=JSON.parse(localStorage.getItem('noveltyProducts')||'[]'),cart=JSON.parse(localStorage.getItem('noveltyCart')||'[]'),media=JSON.parse(localStorage.getItem('noveltyMedia')||'[]'),settings=JSON.parse(localStorage.getItem('noveltySettings')||'{}');if(!settings.whatsapp)settings.whatsapp='213674769301';
function toast(s){let t=$('#toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}
function persist(){localStorage.setItem('noveltyProducts',JSON.stringify(products));localStorage.setItem('noveltyCart',JSON.stringify(cart));localStorage.setItem('noveltyMedia',JSON.stringify(media));}
let adminData=[];
const localizedName=(item)=>lang==='fr'?item.nom_fr:lang==='en'?item.nom_en:item.nom_ar;
async function renderWilayas(){
 const s=$('#wilayaSelect');
 try{
  const response=await fetch('/data/algeria-admin.json',{cache:'force-cache'});
  if(!response.ok) throw new Error('dataset unavailable');
  const data=await response.json();
  adminData=data.wilayas||[];
  s.innerHTML='<option value="">'+(lang==='fr'?'Choisir la wilaya':lang==='en'?'Select wilaya':'اختر الولاية')+'</option>';
  adminData.forEach(w=>{const o=document.createElement('option');o.value=String(w.wilaya_num);o.textContent=String(w.code)+' — '+localizedName(w);s.append(o)});
 }catch(error){
  s.innerHTML='<option value="">'+(lang==='fr'?'Liste indisponible':lang==='en'?'List unavailable':'تعذر تحميل قائمة الولايات')+'</option>';
  toast('تعذر تحميل بيانات العناوين. أعد تحميل الصفحة.');
 }
}
function renderDairas(){
 const w=adminData.find(x=>String(x.wilaya_num)===$('#wilayaSelect').value);
 const s=$('#dairaSelect'),c=$('#communeSelect');
 s.innerHTML='<option value="">'+(lang==='fr'?'Choisir la daïra':lang==='en'?'Select district':'اختر الدائرة')+'</option>';
 c.innerHTML='<option value="">'+(lang==='fr'?'Choisir la commune':lang==='en'?'Select municipality':'اختر البلدية')+'</option>';
 c.disabled=true;$('#postalCode').value='';
 (w?.dairas||[]).forEach((d,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=localizedName(d);s.append(o)});
 s.disabled=!w;
}
function renderCommunes(){
 const w=adminData.find(x=>String(x.wilaya_num)===$('#wilayaSelect').value);
 const d=w?.dairas?.[Number($('#dairaSelect').value)];
 const s=$('#communeSelect');
 s.innerHTML='<option value="">'+(lang==='fr'?'Choisir la commune':lang==='en'?'Select municipality':'اختر البلدية')+'</option>';
 (d?.communes||[]).forEach((c,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=localizedName(c);s.append(o)});
 s.disabled=!d;$('#postalCode').value='';
}
function fillPostalCode(){
 const w=adminData.find(x=>String(x.wilaya_num)===$('#wilayaSelect').value);
 const d=w?.dairas?.[Number($('#dairaSelect').value)];
 const c=d?.communes?.[Number($('#communeSelect').value)];
 $('#postalCode').value=c?.code_postal||'';
}
function renderProducts(cat='all'){
 const grid=$('#productGrid'),list=cat==='all'?products:products.filter(p=>p.category===cat);
 grid.innerHTML='';
 if(!list.length){grid.innerHTML='<div class="empty-state">لا توجد منتجات منشورة حالياً. ستظهر التشكيلة هنا بعد إضافتها من لوحة الإدارة.</div>';return}
 const labels=lang==='fr'?['À la pièce','Au kilo','Demi-gros','Gros']:lang==='en'?['Per piece','Per kilogram','Semi-wholesale','Wholesale']:['بالقطعة','بالكيلوغرام','نصف الجملة','الجملة'];
 list.forEach(p=>{
  const card=document.createElement('article');card.className='product-card';
  const prices=[['piece',p.piece],['kg',p.kg],['half',p.half],['wholesale',p.wholesale]].filter(x=>x[1]!==''&&x[1]!=null&&Number.isFinite(Number(x[1]))&&Number(x[1])>=0);
  card.innerHTML='<div class="product-photo">'+(p.image?'<img alt="">':'NOVELTY ✧ DÉLICES')+'</div><div class="product-info"><h3></h3><p></p><div class="price-lines"></div><label class="price-choice-label"></label><select class="price-choice"></select><button type="button"></button></div>';
  if(p.image)card.querySelector('.product-photo img').src=p.image;
  card.querySelector('h3').textContent=p.title;card.querySelector('p').textContent=p.description||'';
  const priceLines=card.querySelector('.price-lines');
  prices.forEach(([key,value])=>{const idx=['piece','kg','half','wholesale'].indexOf(key),line=document.createElement('span');line.textContent=labels[idx]+': '+Number(value).toLocaleString('fr-DZ')+' دج';priceLines.append(line)});
  const select=card.querySelector('.price-choice'),label=card.querySelector('.price-choice-label'),add=card.querySelector('button');
  label.textContent=lang==='fr'?'Tarif souhaité':lang==='en'?'Choose a price type':'اختر طريقة التسعير';
  prices.forEach(([key,value])=>{const o=document.createElement('option');o.value=key;o.textContent=labels[['piece','kg','half','wholesale'].indexOf(key)]+' — '+Number(value).toLocaleString('fr-DZ')+' دج';select.append(o)});
  if(!prices.length){select.disabled=true;const o=document.createElement('option');o.textContent=lang==='fr'?'Prix sur demande':lang==='en'?'Price on request':'السعر عند الاستفسار';select.append(o)}
  add.textContent=lang==='fr'?'Ajouter à la demande':lang==='en'?'Add to request':'أضف إلى الطلب';
  add.onclick=()=>{const chosen=prices.find(x=>x[0]===select.value);cart.push({title:p.title,price:chosen?Number(chosen[1]):0,priceType:chosen?labels[['piece','kg','half','wholesale'].indexOf(chosen[0])]:'السعر عند الاستفسار'});persist();renderCart();toast(lang==='fr'?'Ajouté à votre demande':lang==='en'?'Added to your request':'أُضيف المنتج إلى قائمة الطلب')};
  grid.append(card);
 });
}
function renderCart(){
 $('#cartCount').textContent=cart.length;const host=$('#cartItems');host.innerHTML='';
 if(!cart.length){host.textContent=lang==='fr'?'Votre demande est vide.':lang==='en'?'Your request is empty.':'لم تضف أي منتج بعد.';return}
 cart.forEach((x,i)=>{const row=document.createElement('div');row.className='cart-row';const name=document.createElement('span');name.textContent=x.title+' · '+(x.priceType||'السعر عند الاستفسار');const price=document.createElement('b');price.textContent=Number(x.price)>0?Number(x.price).toLocaleString('fr-DZ')+' دج':(lang==='fr'?'Sur demande':lang==='en'?'On request':'السعر عند الاستفسار');const remove=document.createElement('button');remove.textContent=lang==='fr'?'Supprimer':lang==='en'?'Remove':'حذف';remove.dataset.remove=String(i);row.append(name,price,remove);host.append(row)});
 host.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{cart.splice(Number(b.dataset.remove),1);persist();renderCart()});
}
function renderMedia(){let g=$('#mediaGrid');if(!media.length)return;g.innerHTML='';media.forEach(m=>{let d=document.createElement('div');d.className='media-tile';d.innerHTML=m.type.startsWith('video')?'<video controls playsinline src="'+m.url+'"></video>':'<img src="'+m.url+'" alt="NOVELTY DÉLICES">';g.append(d)})}
function renderAdmin(){let el=$('#adminProductList');el.innerHTML=products.map((p,i)=>'<div class="admin-product-row"><span>'+escapeHtml(p.title)+'</span><button data-del="'+i+'">حذف</button></div>').join('');el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{products.splice(+b.dataset.del,1);persist();renderAdmin();renderProducts();toast('تم حذف المنتج من هذا الجهاز')});$('#adminMediaList').innerHTML=media.map((m,i)=>'<div class="admin-product-row"><span>'+escapeHtml(m.name)+'</span><button data-med="'+i+'">حذف</button></div>').join('');$('#adminMediaList').querySelectorAll('[data-med]').forEach(b=>b.onclick=()=>{media.splice(+b.dataset.med,1);persist();renderMedia();renderAdmin()})}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function setLanguage(v){lang=v;document.documentElement.lang=v;document.documentElement.dir=v==='ar'?'rtl':'ltr';$$('[data-i18n]').forEach(el=>{let k=el.dataset.i18n;if(translations[v][k])el.innerHTML=translations[v][k]});$('#language').value=v;$$('.filter').forEach(b=>{let k=b.dataset.category;b.textContent=translations[v][k]||translations[v].all});}
$('#detectLocation').addEventListener('click',()=>{const status=$('#locationStatus'),btn=$('#detectLocation');if(!navigator.geolocation){status.textContent=lang==='fr'?'La géolocalisation n’est pas disponible sur cet appareil.':lang==='en'?'Geolocation is not available on this device.':'تحديد الموقع غير متاح على هذا الجهاز.';return}btn.disabled=true;status.textContent=lang==='fr'?'Recherche de votre position…':lang==='en'?'Finding your location…':'جارٍ تحديد موقعك…';navigator.geolocation.getCurrentPosition(pos=>{const lat=pos.coords.latitude.toFixed(6),lon=pos.coords.longitude.toFixed(6),coords=lat+', '+lon;$('#geoCoords').value=coords;const map=$('#mapLink');map.href='https://www.google.com/maps?q='+lat+','+lon;map.hidden=false;map.textContent=lang==='fr'?'Voir ma position sur la carte':lang==='en'?'View my location on map':'عرض موقعي على الخريطة';status.textContent=(lang==='fr'?'Position obtenue (précision ':lang==='en'?'Location found (accuracy ':'تم تحديد الموقع (دقة ')+Math.round(pos.coords.accuracy)+' m).';btn.disabled=false},err=>{status.textContent=err.code===1?(lang==='fr'?'Autorisation refusée. Vous pouvez saisir votre adresse manuellement.':lang==='en'?'Permission denied. You can enter your address manually.':'تم رفض الإذن. يمكنك إدخال العنوان يدوياً.'):(lang==='fr'?'Position introuvable. Vérifiez le GPS et réessayez.':lang==='en'?'Could not get location. Check GPS and try again.':'تعذر تحديد الموقع. تحقق من GPS ثم أعد المحاولة.');btn.disabled=false},{enableHighAccuracy:true,timeout:15000,maximumAge:60000})});
$('#wilayaSelect').addEventListener('change',renderDairas);$('#dairaSelect').addEventListener('change',renderCommunes);$('#communeSelect').addEventListener('change',fillPostalCode);$('#language').onchange=e=>{setLanguage(e.target.value);renderWilayas().then(()=>{if($('#wilayaSelect').value)renderDairas()})};$('#filters').onclick=e=>{let b=e.target.closest('[data-category]');if(!b)return;$$('.filter').forEach(x=>x.classList.toggle('active',x===b));renderProducts(b.dataset.category)};
$('#menuBtn').onclick=()=>$('#mainNav').classList.toggle('open');$$('#mainNav a').forEach(a=>a.onclick=()=>$('#mainNav').classList.remove('open'));
$('#openCart').onclick=()=>$('#cartOverlay').classList.add('open');$('#adminOpen').onclick=()=>{$('#adminOverlay').classList.add('open');renderAdmin()};$$('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).classList.remove('open'));$('#cartToContact').onclick=()=>{$('#cartOverlay').classList.remove('open');location.hash='#contact';if(cart.length)$('#orderForm [name=details]').value=cart.map(x=>x.title).join('، ')};
$$('.admin-tabs button').forEach(b=>b.onclick=()=>{$$('.admin-tabs button').forEach(x=>x.classList.toggle('active',x===b));$$('.admin-panel').forEach(p=>p.classList.toggle('hidden',p.id!==b.dataset.tab))});
$('#productForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),file=f.get('image'),p={title:f.get('title'),category:f.get('category'),description:f.get('description'),piece:f.get('piece'),kg:f.get('kg'),half:f.get('half'),wholesale:f.get('wholesale'),image:''};if(file&&file.size){let r=new FileReader();r.onload=()=>{p.image=r.result;products.push(p);persist();renderProducts();renderAdmin();e.target.reset();toast('أضيف المنتج محلياً')};r.readAsDataURL(file)}else{products.push(p);persist();renderProducts();renderAdmin();e.target.reset();toast('أضيف المنتج محلياً')}};
$('#mediaUpload').onchange=e=>{[...e.target.files].forEach(file=>{let r=new FileReader();r.onload=()=>{media.push({name:file.name,type:file.type,url:r.result});persist();renderMedia();renderAdmin()};r.readAsDataURL(file)})};
$('#saveSettings').onclick=()=>{settings={whatsapp:$('#whatsappSetting').value,email:$('#emailSetting').value,delivery:$('#deliverySetting').value};localStorage.setItem('noveltySettings',JSON.stringify(settings));toast('حُفظت الإعدادات على هذا الجهاز')};
$('#orderForm').onsubmit=e=>{
 e.preventDefault();
 const form=e.target, f=new FormData(form), submit=form.querySelector('[type="submit"]');
 const wilayaOption=$('#wilayaSelect').selectedOptions[0], dairaOption=$('#dairaSelect').selectedOptions[0], communeOption=$('#communeSelect').selectedOptions[0];
 const cartText=cart.map(x=>x.title+' — '+(x.priceType||'السعر عند الاستفسار')+(Number(x.price)>0?' ('+Number(x.price).toLocaleString('fr-DZ')+' دج)':'')).join('، ');
 const lines=[
  'طلب استفسار — NOVELTY DÉLICES',
  'الاسم: '+String(f.get('name')||'').trim(),
  'الهاتف: '+String(f.get('phone')||'').trim(),
  'الولاية: '+(wilayaOption?.textContent||''),
  'الدائرة: '+(dairaOption?.textContent||''),
  'البلدية: '+(communeOption?.textContent||''),
  'الرمز البريدي: '+String(f.get('postalCode')||''),
  String(f.get('geoCoords')||'')?'GPS: '+String(f.get('geoCoords')):'',
  'التفاصيل: '+String(f.get('details')||''),
  cartText?'المنتجات المختارة: '+cartText:''
 ].filter(Boolean);
 if(!settings.whatsapp){
  toast('رقم واتساب غير مضبوط. افتح إعدادات الموقع وأضف الرقم الدولي.');
  return;
 }
 if(submit){submit.disabled=true;submit.textContent=lang==='fr'?'Ouverture de WhatsApp…':lang==='en'?'Opening WhatsApp…':'جارٍ فتح واتساب…'}
 const url='https://wa.me/'+String(settings.whatsapp).replace(/[^0-9]/g,'')+'?text='+encodeURIComponent(lines.join('\n'));
 toast('سيتم إرسال طلب الاستفسار عبر واتساب. لم يُسجّل في قاعدة بيانات حالياً.');
 window.location.href=url;
 if(submit){submit.disabled=false;submit.textContent=translations[lang].sendRequest||'إرسال طلب الاستفسار'}
};

// NOVA virtual shop assistant: answers from the products and settings available on this device.
function novaAddMessage(text,who='bot',htmlMode=false){const host=$('#novaMessages');const item=document.createElement('div');item.className='nova-message '+(who==='user'?'nova-user':'nova-bot');if(htmlMode)item.innerHTML=text;else item.textContent=text;host.append(item);host.scrollTop=host.scrollHeight;}
function novaReply(question){const q=String(question||'').toLowerCase();const address='حي عدل CSCEC، مسكن 1288، العمارة A3، رقم 31، علي منجلي، الخروب، ولاية قسنطينة، الجزائر';const phone=String(settings.whatsapp||'213674769301').replace(/[^0-9]/g,'');
 const matches=products.filter(p=>q.includes(String(p.title||'').toLowerCase())||String(p.title||'').toLowerCase().split(/\s+/).some(w=>w.length>3&&q.includes(w)));
 if(/عنوان|العنوان|وين|موقع|adresse|address|location/.test(q)){return 'عنواننا: '+address+'\\n<a href="https://www.google.com/maps/dir/?api=1&destination=NOVELTY%20D%C3%89LICES%2C%20Cit%C3%A9%20AADL%20CSCEC%2C%20Ali%20Mendjeli%2C%20El%20Khroub%2C%20Constantine%2C%20Algeria" target="_blank" rel="noopener">افتحي Google Maps للوصول إلينا</a><br>يمكنك أيضاً الاتصال أو مراسلتنا مباشرة: <a href="tel:+213674769301">0674 76 93 01</a> · <a href="https://wa.me/'+phone+'" target="_blank" rel="noopener">واتساب</a>';}
 if(/هاتف|رقم|اتصال|واتساب|whatsapp|telephone|phone|contact/.test(q)){return 'يسعدنا تواصلك! 🌷<br><a href="tel:+213674769301">اتصلي بنا: 0674 76 93 01</a><br><a href="https://wa.me/'+phone+'" target="_blank" rel="noopener">افتحي محادثة واتساب</a>';}
 if(/منتج|منتجات|أسعار|السعر|ثمن|كم|price|product|catalogue|prix/.test(q)||matches.length){if(!products.length)return 'قائمة المنتجات والأسعار لم تُنشر بعد. أخبريني باسم الحلوى التي تريدينها وسأساعدك في إرسال استفسار للمتجر، أو تواصلي معنا عبر <a href="https://wa.me/'+phone+'" target="_blank" rel="noopener">واتساب</a>.';const list=matches.length?matches:products;return 'هذه المعلومات المسجلة لدينا حالياً 🌸<br>'+list.slice(0,8).map(p=>'<b>'+escapeHtml(p.title)+'</b> — '+[['piece','بالقطعة'],['kg','بالكيلوغرام'],['half','نصف الجملة'],['wholesale','الجملة']].filter(([k])=>p[k]!==''&&p[k]!=null).map(([k,n])=>n+': '+Number(p[k]).toLocaleString('fr-DZ')+' دج').join(' · ')||'السعر عند الاستفسار').join('<br>')+'<br>هل تريدين إضافة صنف إلى طلبك؟';}
 if(/كيلو|كغ|kg|كمية|كبير|جملة|تخفيض|خصم|remise|gros|bulk|discount/.test(q)){return 'للكميات الكبيرة نراجع سعر الجملة حسب الصنف والكمية. 🌸 لا أريد إعطاءك تخفيضاً غير مؤكد؛ اكتبي اسم الحلوى والكمية المطلوبة وسأجهز لك رسالة مباشرة للمتجر.';}
 if(/توصيل|livraison|delivery|ولاية/.test(q)){return 'نستقبل الاستفسارات من جميع ولايات الجزائر، لكن إمكانية التوصيل وتكلفته تُؤكّدان حسب منطقتك قبل تثبيت الطلب.';}
 return 'بكل سرور! 🌸 اسأليني عن اسم الحلوى أو السعر أو الكمية أو التوصيل. وإذا لم تكن المعلومة مسجلة، أوصلك مباشرة بالمتجر حتى لا أعطيك جواباً غير مؤكد.';
}
function novaSend(question){const value=String(question||'').trim();if(!value)return;novaAddMessage(value,'user');$('#novaInput').value='';const reply=novaReply(value);const safe=reply.replace(/\\n/g,'<br>');novaAddMessage(safe,'bot',true);}
$('#novaLauncher').onclick=()=>{const panel=$('#novaPanel'),open=panel.hidden;panel.hidden=!open;$('#novaLauncher').setAttribute('aria-expanded',String(open));if(open)$('#novaInput').focus()};$('#novaClose').onclick=()=>{$('#novaPanel').hidden=true;$('#novaLauncher').setAttribute('aria-expanded','false')};$('#novaForm').onsubmit=e=>{e.preventDefault();novaSend($('#novaInput').value)};$('[data-nova-quick]').forEach(b=>b.onclick=()=>novaSend(b.dataset.novaQuick));

$('#year').textContent=new Date().getFullYear();renderWilayas();renderProducts();renderCart();renderMedia();if(settings.whatsapp)$('#whatsappSetting').value=settings.whatsapp;if(settings.email)$('#emailSetting').value=settings.email;if(settings.delivery)$('#deliverySetting').value=settings.delivery;
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));


// NOVA quality and interaction fixes (2026-12-21).
function novaNormalise(value){
 return String(value||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'')
  .replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
  .replace(/ة/g,'ه').replace(/[^\\p{L}\\p{N}]+/gu,' ').trim();
}
function novaReply(question){
 const raw=String(question||'').trim(), q=novaNormalise(raw);
 const address='حي عدل CSCEC، مسكن 1288، العمارة A3، رقم 31، علي منجلي، الخروب، ولاية قسنطينة، الجزائر';
 const phone=String(settings.whatsapp||'').replace(/[^0-9]/g,'');
 const phoneDisplay=phone.startsWith('213')?'0'+phone.slice(3):phone;
 const mapUrl='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(address);
 const waUrl=phone?'https://wa.me/'+phone:'';
 const contactLink=phone?'<a href="tel:+'+phone+'">اتصال: '+escapeHtml(phoneDisplay)+'</a> · <a href="'+waUrl+'" target="_blank" rel="noopener">واتساب</a>':'يرجى ضبط رقم التواصل من إعدادات الإدارة.';
 const addressIntent=/(عنوان|العنوان|وين|موقع|مكان|adresse|address|location|where)/.test(q);
 const contactIntent=/(هاتف|رقم|اتصال|اتصل|واتساب|whatsapp|telephone|phone|contact)/.test(q);
 const deliveryIntent=/(توصيل|توصيل|livraison|delivery|ولاية)/.test(q);
 const bulkIntent=/(كيلو|كغ|kg|كمية|كبير|جمله|نصف الجمله|تخفيض|خصم|remise|gros|bulk|discount|بالجمله)/.test(q);
 const words=q.split(' ').filter(w=>w.length>2);
 const matches=products.filter(p=>{
  const title=novaNormalise(p.title);
  return title && (q.includes(title)||title.split(' ').some(w=>w.length>2&&words.includes(w)));
 });
 if(addressIntent) return 'عنواننا: '+address+'<br><a href="'+mapUrl+'" target="_blank" rel="noopener">افتحي Google Maps للوصول إلينا</a><br>'+contactLink;
 if(contactIntent) return 'يسعدنا تواصلك! 🌷<br>'+contactLink;
 if(deliveryIntent) return 'نستقبل الاستفسارات من جميع ولايات الجزائر. إمكانية التوصيل وتكلفته تُؤكّدان حسب منطقتك قبل تثبيت الطلب. 🌸';
 if(bulkIntent){
  if(matches.length){
   const p=matches[0], tiers=[['piece','بالقطعة'],['kg','بالكيلوغرام'],['half','نصف الجملة'],['wholesale','الجملة']]
    .filter(([key])=>p[key]!==''&&p[key]!=null&&Number.isFinite(Number(p[key]))&&Number(p[key])>=0)
    .map(([key,label])=>label+': '+Number(p[key]).toLocaleString('fr-DZ')+' دج');
   return 'بالنسبة إلى '+escapeHtml(p.title)+' 🌸'+(tiers.length?'<br>'+tiers.join('<br>'):'<br>السعر غير مسجل حالياً.')
    +'<br>الكميات الكبيرة قد يكون لها سعر خاص، لكن التخفيض والهدية لا يُؤكّدان إلا بعد مراجعة المتجر للكمية المطلوبة.';
  }
  return 'بكل سرور! 🌸 اكتبي اسم الحلوى والكمية المطلوبة (مثلاً: 2 كيلو مقرود)، وسأعرض لك الأسعار المسجلة. أي تخفيض أو هدية يؤكدهما المتجر قبل الطلب.';
 }
 if(/منتج|منتجات|اسعار|السعر|ثمن|كم|price|product|catalogue|prix/.test(q)||matches.length){
  if(!products.length) return 'قائمة المنتجات والأسعار لم تُنشر بعد. يمكنك مراسلتنا مباشرة عبر '+(waUrl?'<a href="'+waUrl+'" target="_blank" rel="noopener">واتساب</a>':'إعدادات التواصل')+'.';
  const list=matches.length?matches:products;
  return 'هذه الأسعار المسجلة لدينا حالياً 🌸<br>'+list.slice(0,8).map(p=>{
   const prices=[['piece','بالقطعة'],['kg','بالكيلوغرام'],['half','نصف الجملة'],['wholesale','الجملة']]
    .filter(([key])=>p[key]!==''&&p[key]!=null&&Number.isFinite(Number(p[key]))&&Number(p[key])>=0)
    .map(([key,label])=>label+': '+Number(p[key]).toLocaleString('fr-DZ')+' دج').join(' · ');
   return '<b>'+escapeHtml(p.title)+'</b> — '+(prices||'السعر عند الاستفسار');
  }).join('<br>')+'<br>السعر والتوفر النهائي يؤكدهما المتجر.';
 }
 return 'أهلاً بك 🌸 اسأليني عن اسم الحلوى أو السعر أو الكمية أو التوصيل. وإذا لم تكن المعلومة مسجلة، سأوجهك للمتجر حتى لا أعطيك جواباً غير مؤكد.';
}
function novaSend(question){
 const value=String(question||'').trim(); if(!value)return;
 novaAddMessage(escapeHtml(value),'user',true);
 $('#novaInput').value='';
 novaAddMessage(novaReply(value),'bot',true);
}
const novaLauncherButton=$('#novaLauncher');
if(novaLauncherButton){
 novaLauncherButton.onclick=()=>{
  novaLauncherButton.classList.remove('nova-tapped');
  void novaLauncherButton.offsetWidth;
  novaLauncherButton.classList.add('nova-tapped');
  window.setTimeout(()=>novaLauncherButton.classList.remove('nova-tapped'),1500);
  const panel=$('#novaPanel'),open=panel.hidden;
  panel.hidden=!open;
  novaLauncherButton.setAttribute('aria-expanded',String(open));
  if(open)$('#novaInput').focus();
 };
}


// Progressive Web App installation button (Chrome/Android and supported browsers).
let noveltyInstallPrompt=null;
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();
 noveltyInstallPrompt=event;
 const button=document.querySelector('#installApp');
 if(button){button.hidden=false;button.classList.add('install-ready');button.textContent='⬇ تثبيت التطبيق';}
});
window.addEventListener('appinstalled',()=>{
 noveltyInstallPrompt=null;
 const button=document.querySelector('#installApp');
 if(button){button.textContent='✓ تم التثبيت';button.classList.remove('install-ready');}
 if(typeof toast==='function')toast('تم تثبيت NOVELTY DÉLICES بنجاح 🌸');
});
const noveltyInstallButton=document.querySelector('#installApp');
if(noveltyInstallButton){
 noveltyInstallButton.addEventListener('click',async()=>{
  if(noveltyInstallPrompt){
   noveltyInstallPrompt.prompt();
   const choice=await noveltyInstallPrompt.userChoice;
   noveltyInstallPrompt=null;
   if(choice&&choice.outcome==='accepted'){noveltyInstallButton.textContent='✓ جارٍ التثبيت';}
   else if(typeof toast==='function')toast('يمكنك تثبيت الموقع لاحقاً من قائمة Chrome.');
   return;
  }
  const standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  if(standalone){if(typeof toast==='function')toast('التطبيق مثبت بالفعل على جهازك.');return;}
  if(typeof toast==='function')toast('من Chrome افتح ⋮ ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».');
 });
}
