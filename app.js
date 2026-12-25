const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const wilayas=['أدرار','الشلف','الأغواط','أم البواقي','باتنة','بجاية','بسكرة','بشار','البليدة','البويرة','تمنراست','تبسة','تلمسان','تيارت','تيزي وزو','الجزائر','الجلفة','جيجل','سطيف','سعيدة','سكيكدة','سيدي بلعباس','عنابة','قالمة','قسنطينة','المدية','مستغانم','المسيلة','معسكر','ورقلة','وهران','البيض','إليزي','برج بوعريريج','بومرداس','الطارف','تندوف','تيسمسيلت','الوادي','خنشلة','سوق أهراس','تيبازة','ميلة','عين الدفلى','النعامة','عين تموشنت','غرداية','غليزان','تيميمون','برج باجي مختار','أولاد جلال','بني عباس','عين صالح','عين قزام','تقرت','جانت','المغير','المنيعة','أفلو','بريكة','القنطرة','بئر العاتر','العريشة','قصر الشلالة','عين وسارة','مسعد','قصر البخاري','بوسعادة','الأبيض سيدي الشيخ'];
const translations={
ar:{tagline:'حلويات ومرطبات وعجائن',navHome:'الرئيسية',navCatalog:'المنتجات',navOccasions:'المناسبات',navDelivery:'التوصيل',navContact:'اتصل بنا',heroEyebrow:'ذوق يليق بأجمل لحظاتكم',heroTitle:'حلاوة التفاصيل…<br><em>وفرحة المناسبات</em>',heroText:'تشكيلة من الحلويات التقليدية والعصرية، والمرطبات والمملحات والعجائن، تُحضّر بعناية لتناسب مختلف المناسبات والطلبات الخاصة.',explore:'اكتشفوا تشكيلتنا',customOrder:'اطلبوا للمناسبات',trust1:'تحضير بعناية',trust2:'طلبات حسب المناسبة',trust3:'قسنطينة وكل الجزائر',catalogEyebrow:'اختاروا ما يطيب لكم',catalogTitle:'تشكيلة NOVELTY',catalogDesc:'تصفّحوا الأصناف، واختاروا ما يناسب ذوقكم ومناسبتكم.',all:'الكل',traditional:'تقليدية',modern:'عصرية',pastry:'مرطبات',savory:'مملحات',dough:'عجائن',occasionEyebrow:'لكل فرحة حكاية',occasionTitle:'نُزيّن مناسباتكم<br><em>بأحلى الاختيارات</em>',occasionText:'تشكيلات قابلة للتنسيق حسب عدد الضيوف، نوع المناسبة والميزانية.',weddings:'الأعراس',weddingsDesc:'علب وتشكيلات راقية لضيافة لا تُنسى.',celebrations:'الختان والتخرج',celebrationsDesc:'حلويات ومملحات بتنسيق يليق بالفرحة.',family:'المناسبات العائلية',familyDesc:'طلبات خاصة ولمّات بطعم جميل.',mediaEyebrow:'هوية محلية من قسنطينة',mediaTitle:'قسنطينة في ألبوم NOVELTY',mediaDesc:'لقطة مختارة من مدينة قسنطينة، موطن NOVELTY DÉLICES.',deliveryEyebrow:'من قسنطينة إلى كل ولاية',deliveryTitle:'فرحتكم توصلنا<br><em>وين ما تكونوا</em>',deliveryText:'مقر النشاط قسنطينة، ونستقبل طلبات الاستفسار من جميع ولايات الجزائر. يتم تأكيد إمكانية التوصيل والتكلفة قبل تثبيت الطلب.',wilayas:'ولاية جزائرية',deliverySmall:'التوصيل حسب المنطقة والاتفاق المسبق',ourAddress:'عنواننا وموقعنا',addressTitle:'زورونا في NOVELTY DÉLICES',businessAddress:'حي عدل CSCEC، مسكن 1288، العمارة A3، رقم 31، علي منجلي، الخروب، ولاية قسنطينة، الجزائر.',directions:'📍 افتح GPS للوصول إلينا',directionsNote:'يفتح Google Maps ليحدد مسارك من موقعك الحالي إلى عنواننا.',contactEyebrow:'يسعدنا تواصلكم',contactTitle:'للطلب والاستفسار',contactText:'أرسلوا تفاصيل طلبكم، وسنعاود التواصل معكم لتأكيد السعر والتوفر والتوصيل.',yourName:'الاسم الكامل',phone:'رقم الهاتف',wilaya:'الولاية',daira:'الدائرة',commune:'البلدية',postalCode:'الرمز البريدي',details:'تفاصيل الطلب',sendRequest:'إرسال طلب الاستفسار',formNote:'هذا طلب استفسار أولي، ولا يُعدّ تأكيداً للحجز أو السعر.',detectLocation:'📍 تحديد موقعي تلقائياً',locationHelp:'لن نستخدم موقعك إلا بعد ضغطك على الزر وموافقتك في المتصفح.',cartTitle:'سلة الطلبات',continueOrder:'متابعة الطلب',installApp:'تثبيت التطبيق',statVisitors:'عدد الزوار',statDownloads:'مرات تثبيت التطبيق'},
fr:{tagline:'Pâtisseries, douceurs et pâtes',navHome:'Accueil',navCatalog:'Produits',navOccasions:'Occasions',navDelivery:'Livraison',navContact:'Contact',heroEyebrow:'Le goût des beaux instants',heroTitle:'La beauté du détail…<br><em>la joie de célébrer</em>',heroText:'Une sélection de pâtisseries traditionnelles et modernes, de douceurs, de salés et de pâtes, préparée avec soin pour vos événements et demandes personnalisées.',explore:'Découvrir la collection',customOrder:'Commande événementielle',trust1:'Préparé avec soin',trust2:'Sur commande',trust3:'Constantine et Algérie',catalogEyebrow:'Choisissez vos envies',catalogTitle:'La collection NOVELTY',catalogDesc:'Découvrez nos catégories et composez votre sélection.',all:'Tout',traditional:'Traditionnel',modern:'Moderne',pastry:'Pâtisserie',savory:'Salé',dough:'Pâtes',occasionEyebrow:'À chaque joie son histoire',occasionTitle:'Sublimez vos fêtes<br><em>avec élégance</em>',occasionText:'Des assortiments adaptés à vos invités, votre événement et votre budget.',weddings:'Mariages',weddingsDesc:'Coffrets et assortiments raffinés.',celebrations:'Circoncision et réussite',celebrationsDesc:'Douceurs et salés pour vos célébrations.',family:'Fêtes familiales',familyDesc:'Commandes personnalisées et moments partagés.',mediaEyebrow:'Une identité ancrée à Constantine',mediaTitle:'Constantine dans l’univers NOVELTY',mediaDesc:'Une vue choisie de Constantine, ville d’origine de NOVELTY DÉLICES.',deliveryEyebrow:'De Constantine à chaque wilaya',deliveryTitle:'Votre fête nous rapproche<br><em>où que vous soyez</em>',deliveryText:'Activité basée à Constantine. Les demandes sont ouvertes dans toutes les wilayas. Disponibilité et frais confirmés avant validation.',wilayas:'wilayas algériennes',deliverySmall:'Livraison selon zone et accord préalable',ourAddress:'Notre adresse et localisation',addressTitle:'Rendez-nous visite chez NOVELTY DÉLICES',businessAddress:'Cité AADL CSCEC, logement 1288, bâtiment A3, n° 31, Ali Mendjeli, El Khroub, Constantine, Algérie.',directions:'📍 Itinéraire GPS vers nous',directionsNote:'Google Maps calcule votre itinéraire depuis votre position actuelle.',contactEyebrow:'Restons en contact',contactTitle:'Commande et renseignements',contactText:'Envoyez votre demande pour confirmer disponibilité, prix et livraison.',yourName:'Nom complet',phone:'Téléphone',wilaya:'Wilaya',daira:'Daïra',commune:'Commune',postalCode:'Code postal',details:'Détails de la demande',sendRequest:'Envoyer la demande',formNote:'Demande indicative, sans confirmation de réservation ni de prix.',detectLocation:'📍 Utiliser ma position GPS',locationHelp:'Votre position ne sera demandée qu’après votre clic et votre autorisation.',cartTitle:'Panier',continueOrder:'Continuer',installApp:'Installer l’application',statVisitors:'Visiteurs',statDownloads:'Installations de l’application',},
en:{tagline:'Pastries, sweets & dough',navHome:'Home',navCatalog:'Products',navOccasions:'Occasions',navDelivery:'Delivery',navContact:'Contact',heroEyebrow:'A taste for your finest moments',heroTitle:'Beautiful details…<br><em>joyful occasions</em>',heroText:'A selection of traditional and modern pastries, desserts, savory items and dough, carefully prepared for events and special requests.',explore:'Explore the collection',customOrder:'Event orders',trust1:'Made with care',trust2:'Made to order',trust3:'Constantine & Algeria',catalogEyebrow:'Find your favorites',catalogTitle:'The NOVELTY collection',catalogDesc:'Browse our categories and choose what suits your occasion.',all:'All',traditional:'Traditional',modern:'Modern',pastry:'Pastries',savory:'Savory',dough:'Dough',occasionEyebrow:'Every celebration has a story',occasionTitle:'Make your moments<br><em>beautifully memorable</em>',occasionText:'Custom assortments for your guests, occasion and budget.',weddings:'Weddings',weddingsDesc:'Elegant boxes and assortments.',celebrations:'Celebrations',celebrationsDesc:'Sweet and savory selections for special days.',family:'Family gatherings',familyDesc:'Personalized orders for sharing.',mediaEyebrow:'A local identity from Constantine',mediaTitle:'Constantine in the NOVELTY story',mediaDesc:'A selected view of Constantine, home of NOVELTY DÉLICES.',deliveryEyebrow:'From Constantine to every region',deliveryTitle:'Your celebration, delivered<br><em>wherever possible</em>',deliveryText:'Based in Constantine, accepting inquiries from all Algerian wilayas. Delivery availability and fees are confirmed before order approval.',wilayas:'Algerian wilayas',deliverySmall:'Delivery by area and prior agreement',ourAddress:'Our address & location',addressTitle:'Visit NOVELTY DÉLICES',businessAddress:'AADL CSCEC district, residence 1288, building A3, no. 31, Ali Mendjeli, El Khroub, Constantine, Algeria.',directions:'📍 Get GPS directions',directionsNote:'Google Maps will guide you from your current location to our address.',contactEyebrow:'We would love to hear from you',contactTitle:'Orders & inquiries',contactText:'Send your request and we will confirm availability, pricing and delivery.',yourName:'Full name',phone:'Phone number',wilaya:'Wilaya',daira:'District',commune:'Municipality',postalCode:'Postal code',details:'Order details',sendRequest:'Send inquiry',formNote:'This is an initial inquiry, not a confirmed booking or price.',detectLocation:'📍 Use my GPS location',locationHelp:'Your location is requested only after you tap and grant browser permission.',cartTitle:'Your cart',continueOrder:'Continue',installApp:'Install app',statVisitors:'Visitors',statDownloads:'App installs'}
};
let lang='ar',products=[],cart=JSON.parse(localStorage.getItem('noveltyCart')||'[]'),media=[],settings=JSON.parse(localStorage.getItem('noveltySettings')||'{}');if(!settings.whatsapp)settings.whatsapp='213674769301';
function toast(s){let t=$('#toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}
function persist(){localStorage.setItem('noveltyCart',JSON.stringify(cart));}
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
  add.onclick=()=>{const chosen=prices.find(x=>x[0]===select.value);cart.push({product_id:p.id||'',title:p.title,price:chosen?Number(chosen[1]):0,price_key:chosen?({piece:'piece',kg:'kg',half:'half_wholesale',wholesale:'wholesale'}[chosen[0]]):'custom',priceType:chosen?labels[['piece','kg','half','wholesale'].indexOf(chosen[0])]:'السعر عند الاستفسار',quantity:1});persist();renderCart();toast(lang==='fr'?'Ajouté à votre demande':lang==='en'?'Added to your request':'أُضيف المنتج إلى قائمة الطلب')};
  grid.append(card);
 });
}
function renderCart(){
 $('#cartCount').textContent=cart.length;const host=$('#cartItems');host.innerHTML='';
 if(!cart.length){host.textContent=lang==='fr'?'Votre demande est vide.':lang==='en'?'Your request is empty.':'لم تضف أي منتج بعد.';return}
 cart.forEach((x,i)=>{const row=document.createElement('div');row.className='cart-row';const name=document.createElement('span');name.textContent=x.title+' · '+(x.priceType||'السعر عند الاستفسار');const price=document.createElement('b');price.textContent=Number(x.price)>0?Number(x.price).toLocaleString('fr-DZ')+' دج':(lang==='fr'?'Sur demande':lang==='en'?'On request':'السعر عند الاستفسار');const remove=document.createElement('button');remove.textContent=lang==='fr'?'Supprimer':lang==='en'?'Remove':'حذف';remove.dataset.remove=String(i);row.append(name,price,remove);host.append(row)});
 host.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{cart.splice(Number(b.dataset.remove),1);persist();renderCart()});
}
function renderMedia(){const g=$('#mediaGrid');if(!g)return;let host=g.querySelector('.media-dynamic');if(!host){host=document.createElement('div');host.className='media-dynamic';host.style.display='contents';g.append(host)}host.innerHTML='';media.forEach(m=>{const d=document.createElement('div');d.className='media-tile';if(String(m.type).startsWith('video')){const v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='metadata';v.src=m.url;d.append(v)}else{const img=document.createElement('img');img.src=m.url;img.alt='NOVELTY DÉLICES';img.loading='lazy';d.append(img)}host.append(d)})}
function renderAdmin(){const el=$('#adminProductList'),host=$('#adminMediaList');if(el)el.innerHTML='';if(host)host.innerHTML='';}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function setLanguage(v){lang=v;document.documentElement.lang=v;document.documentElement.dir=v==='ar'?'rtl':'ltr';$$('[data-i18n]').forEach(el=>{let k=el.dataset.i18n;if(translations[v][k])el.innerHTML=translations[v][k]});$('#language').value=v;products=products.map(p=>({...p,title:v==='fr'?(p.name_fr||p.name_ar||p.title):v==='en'?(p.name_en||p.name_ar||p.title):(p.name_ar||p.title)}));renderProducts();renderCart();$('.filter').forEach(b=>{let k=b.dataset.category;b.textContent=translations[v][k]||translations[v].all});}
$('#detectLocation').addEventListener('click',()=>{const status=$('#locationStatus'),btn=$('#detectLocation');if(!navigator.geolocation){status.textContent=lang==='fr'?'La géolocalisation n’est pas disponible sur cet appareil.':lang==='en'?'Geolocation is not available on this device.':'تحديد الموقع غير متاح على هذا الجهاز.';return}btn.disabled=true;status.textContent=lang==='fr'?'Recherche de votre position…':lang==='en'?'Finding your location…':'جارٍ تحديد موقعك…';navigator.geolocation.getCurrentPosition(pos=>{const lat=pos.coords.latitude.toFixed(6),lon=pos.coords.longitude.toFixed(6),coords=lat+', '+lon;$('#geoCoords').value=coords;const map=$('#mapLink');map.href='https://www.google.com/maps?q='+lat+','+lon;map.hidden=false;map.textContent=lang==='fr'?'Voir ma position sur la carte':lang==='en'?'View my location on map':'عرض موقعي على الخريطة';status.textContent=(lang==='fr'?'Position obtenue (précision ':lang==='en'?'Location found (accuracy ':'تم تحديد الموقع (دقة ')+Math.round(pos.coords.accuracy)+' m).';btn.disabled=false},err=>{status.textContent=err.code===1?(lang==='fr'?'Autorisation refusée. Vous pouvez saisir votre adresse manuellement.':lang==='en'?'Permission denied. You can enter your address manually.':'تم رفض الإذن. يمكنك إدخال العنوان يدوياً.'):(lang==='fr'?'Position introuvable. Vérifiez le GPS et réessayez.':lang==='en'?'Could not get location. Check GPS and try again.':'تعذر تحديد الموقع. تحقق من GPS ثم أعد المحاولة.');btn.disabled=false},{enableHighAccuracy:true,timeout:15000,maximumAge:60000})});
$('#wilayaSelect').addEventListener('change',renderDairas);$('#dairaSelect').addEventListener('change',renderCommunes);$('#communeSelect').addEventListener('change',fillPostalCode);$('#language').onchange=e=>{setLanguage(e.target.value);renderWilayas().then(()=>{if($('#wilayaSelect').value)renderDairas()})};$('#filters').onclick=e=>{let b=e.target.closest('[data-category]');if(!b)return;$$('.filter').forEach(x=>x.classList.toggle('active',x===b));renderProducts(b.dataset.category)};
$('#menuBtn').onclick=()=>$('#mainNav').classList.toggle('open');$$('#mainNav a').forEach(a=>a.onclick=()=>$('#mainNav').classList.remove('open'));
$('#openCart').onclick=()=>$('#cartOverlay').classList.add('open');$('#adminOpen').onclick=()=>{$('#adminOverlay').classList.add('open');renderAdmin()};$$('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).classList.remove('open'));$('#cartToContact').onclick=()=>{$('#cartOverlay').classList.remove('open');location.hash='#contact';if(cart.length)$('#orderForm [name=details]').value=cart.map(x=>x.title).join('، ')};
$$('.admin-tabs button').forEach(b=>b.onclick=()=>{$$('.admin-tabs button').forEach(x=>x.classList.toggle('active',x===b));$$('.admin-panel').forEach(p=>p.classList.toggle('hidden',p.id!==b.dataset.tab))});
$('#productForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),file=f.get('image'),p={title:f.get('title'),category:f.get('category'),description:f.get('description'),piece:f.get('piece'),kg:f.get('kg'),half:f.get('half'),wholesale:f.get('wholesale'),image:''};if(file&&file.size){let r=new FileReader();r.onload=()=>{p.image=r.result;products.push(p);persist();renderProducts();renderAdmin();e.target.reset();toast('أضيف المنتج محلياً')};r.readAsDataURL(file)}else{products.push(p);persist();renderProducts();renderAdmin();e.target.reset();toast('أضيف المنتج محلياً')}};
$('#mediaUpload').onchange=e=>{[...e.target.files].forEach(file=>{let r=new FileReader();r.onload=()=>{media.push({name:file.name,type:file.type,url:r.result});persist();renderMedia();renderAdmin()};r.readAsDataURL(file)})};
$('#saveSettings').onclick=()=>{settings={whatsapp:$('#whatsappSetting').value,email:$('#emailSetting').value,delivery:$('#deliverySetting').value};localStorage.setItem('noveltySettings',JSON.stringify(settings));toast('حُفظت الإعدادات على هذا الجهاز')};
$('#orderForm').onsubmit=async e=>{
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
 if(submit){submit.disabled=true;submit.textContent=lang==='fr'?'Enregistrement…':lang==='en'?'Saving request…':'جارٍ تسجيل الطلب…'}
 const url=settings.whatsapp?'https://wa.me/'+String(settings.whatsapp).replace(/[^0-9]/g,'')+'?text='+encodeURIComponent(lines.join('\n')):'';
 try {
  const result=await window.NOVELTY_API.request('/api/orders',{method:'POST',body:JSON.stringify({
   customer_name:String(f.get('name')||'').trim(),phone:String(f.get('phone')||'').trim(),
   address:[String(f.get('daira')||''),String(f.get('commune')||''),String(f.get('postalCode')||'')].filter(Boolean).join(' · '),
   wilaya:wilayaOption?.textContent||'',commune:communeOption?.textContent||'',district:dairaOption?.textContent||'',postal_code:String(f.get('postalCode')||''),
   items:cart.length?cart.map(x=>({product_id:x.product_id||null,title:x.title,price:x.price,price_key:x.price_key||'custom',quantity:x.quantity||1,notes:String(f.get('details')||'')})):
    [{title:String(f.get('details')||'Demande personnalisée'),price:0,price_key:'custom',quantity:1}],
   total:cart.reduce((sum,x)=>sum+Number(x.price||0)*Number(x.quantity||1),0)
  })});
  toast(lang==='fr'?'Demande enregistrée avec succès.':lang==='en'?'Your request was saved successfully.':'تم تسجيل طلبكم بنجاح في قاعدة البيانات.');
  cart=[];persist();renderCart();form.reset();
 } catch(err) {
  if(url){toast(lang==='fr'?'Enregistrement impossible. WhatsApp va s’ouvrir.':lang==='en'?'Could not save. Opening WhatsApp instead.':'تعذر حفظ الطلب الآن. سيتم فتح واتساب كبديل.');window.location.href=url;}
  else toast(lang==='fr'?'Échec de l’enregistrement. Contactez-nous par téléphone.':lang==='en'?'Could not save. Please contact us by phone.':'تعذر تسجيل الطلب. يرجى التواصل هاتفياً.');
 }
 if(submit){submit.disabled=false;submit.textContent=translations[lang].sendRequest||'إرسال طلب الاستفسار'}
};
$('#year').textContent=new Date().getFullYear();renderWilayas();renderProducts();renderCart();renderMedia();if(settings.whatsapp)$('#whatsappSetting').value=settings.whatsapp;if(settings.email)$('#emailSetting').value=settings.email;if(settings.delivery)$('#deliverySetting').value=settings.delivery;
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));


/* NOVELTY DÉLICES — shared Cloudflare API integration */
(()=>{
 const API_BASE='https://novelty-delices-api.irched2521.workers.dev';
 const PREVIEW_HOST=location.hostname.toLowerCase().endsWith('.novelty-delices.pages.dev') && location.hostname.toLowerCase()!=='novelty-delices.pages.dev';
 if(PREVIEW_HOST){
  const banner=document.createElement('div');
  banner.setAttribute('role','status');
  banner.textContent=lang==='fr'?'Aperçu sécurisé : catalogue en lecture seule. Administration et commandes désactivées.':lang==='en'?'Safe preview: catalogue is read-only. Admin and orders are disabled.':'نسخة معاينة آمنة: عرض المنتجات فقط. الإدارة والطلبات معطّلة.';
  banner.style.cssText='position:relative;z-index:9999;padding:10px 14px;text-align:center;background:#fff1d6;color:#704214;font-weight:700;border-bottom:1px solid #e5c78c';
  document.body.prepend(banner);
  const adminButton=$('#adminOpen');if(adminButton){adminButton.hidden=true;adminButton.style.display='none';}
  const adminPanel=$('.admin-drawer');if(adminPanel){adminPanel.hidden=true;adminPanel.style.display='none';}
  document.addEventListener('submit',event=>{
   const id=event.target&&event.target.id;
   if(id==='orderForm'||id==='publicReviewForm'){
    event.preventDefault();event.stopImmediatePropagation();
    toast(lang==='fr'?'Action désactivée dans l’aperçu.':lang==='en'?'This action is disabled in preview.':'هذه العملية معطّلة في نسخة المعاينة.');
   }
  },true);
 }
 const tokenKey='noveltyAdminToken';
 const api={
  async request(path,options={}){
   const isForm=typeof FormData!=='undefined' && options.body instanceof FormData;
   const method=String(options.method||'GET').toUpperCase();
   if(PREVIEW_HOST && (method!=='GET'||!['/api/products','/api/media','/api/settings','/api/reviews'].includes(path)))
    throw new Error('This preview is read-only. Administration and submissions are disabled.');
   const headers={...(isForm?{}:{'content-type':'application/json'}),...(options.headers||{})};
   const token=sessionStorage.getItem(tokenKey);if(token)headers.authorization='Bearer '+token;
   let res;
   try{res=await fetch(API_BASE+path,{...options,headers});}
   catch(error){throw new Error('تعذر الاتصال بخادم الإدارة. تحقق من نشر Cloudflare Worker novelty-delices-api وضبط CORS للموقع. ('+(error?.message||'Network error')+')');}
   const data=await res.json().catch(()=>({error:'استجابة الخادم غير صالحة'}));
   if(!res.ok)throw new Error(data.error||('HTTP '+res.status));
   return data;
  }
 };
 api.upload=async(path,file,mediaType)=>{const form=new FormData();form.append('file',file);if(mediaType)form.append('media_type',mediaType);return api.request(path,{method:'POST',body:form});};
 window.NOVELTY_API=api;
 const fromRow=p=>({id:p.id,title:(lang==='fr'?(p.name_fr||p.name_ar):lang==='en'?(p.name_en||p.name_ar):p.name_ar)||'NOVELTY',name_ar:p.name_ar,name_fr:p.name_fr,name_en:p.name_en,category:p.category||'traditional',description:p.description||'',piece:p.piece??p.price??'',kg:p.kg??'',half:p.half_wholesale??'',wholesale:p.wholesale??'',image:p.image_url||''});
 async function loadPublicProducts(){
  try{const data=await api.request('/api/products');products=data.items.map(fromRow);renderProducts();}catch(err){products=[];renderProducts();console.warn('NOVELTY API products:',err.message);}
 }
 async function loadPublicMedia(){
  try{const data=await api.request('/api/media');media=data.items.map(x=>({id:x.id,name:x.url||x.file_key,type:x.media_type,url:x.url||x.file_key}));renderMedia();}catch(err){media=[];renderMedia();console.warn('NOVELTY API media:',err.message);}
 }
 const adminDrawer=$('.admin-drawer');
 if(adminDrawer && !PREVIEW_HOST){
  const auth=document.createElement('div');auth.id='noveltyAdminAuth';auth.style.cssText='padding:14px;margin:12px 0;border:1px solid #d8c6b3;border-radius:12px;display:grid;gap:8px';
  auth.innerHTML=
   '<form id="noveltyAdminLogin" style="display:grid;gap:8px"><strong>دخول الإدارة الآمنة</strong><label>البريد الإلكتروني<input name="email" type="email" value="irched2521@gmail.com" readonly autocomplete="username" required></label><label>كلمة المرور<input name="password" type="password" autocomplete="current-password" required></label><button class="btn primary" type="submit">دخول</button><button class="btn ghost" id="noveltyShowForgot" type="button">نسيت كلمة المرور؟</button></form>'+
   '<form id="noveltyAdminBootstrap" hidden style="display:grid;gap:8px"><strong>إعداد حساب المشرف الأول</strong><p>يظهر هذا الإعداد مرة واحدة فقط عند عدم وجود حساب مشرف. أرسل رمز تحقق إلى البريد الرسمي، ثم أدخله لاختيار كلمة المرور.</p><label>البريد الرسمي<input name="email" type="email" value="irched2521@gmail.com" readonly></label><button class="btn ghost" id="noveltyBootstrapSendCode" type="button">إرسال رمز التحقق إلى البريد</button><label>رمز التحقق من البريد<input name="code" type="text" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" autocomplete="one-time-code" required></label><label>كلمة المرور الجديدة<input name="password" type="password" minlength="12" maxlength="128" autocomplete="new-password" required></label><label>إعادة كتابة كلمة المرور<input name="confirmPassword" type="password" minlength="12" maxlength="128" autocomplete="new-password" required></label><button class="btn primary" type="submit">إنشاء حساب المشرف</button></form>'+
   '<form id="noveltyAdminForgot" hidden style="display:grid;gap:8px"><strong>استعادة كلمة المرور</strong><p>أدخل بريد المشرف الرسمي، وسنرسل إليه رمز تحقق من 6 أرقام.</p><label>البريد الإلكتروني للمشرف<input name="email" type="email" value="irched2521@gmail.com" readonly autocomplete="username" required></label><button class="btn primary" type="submit">إرسال رمز التحقق</button><button class="btn ghost" id="noveltyBackLogin" type="button">العودة لتسجيل الدخول</button></form>'+
   '<form id="noveltyAdminReset" hidden style="display:grid;gap:8px"><strong>تعيين كلمة مرور جديدة</strong><p>أدخل الرمز المكوّن من 6 أرقام الذي وصلك في البريد، ثم اختر كلمة مرور جديدة وأعد كتابتها للتأكيد.</p><label>رمز التحقق من البريد<input name="code" type="text" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" autocomplete="one-time-code" required></label><label>البريد الإلكتروني<input name="email" type="email" value="irched2521@gmail.com" readonly></label><label>كلمة المرور الجديدة<input name="password" type="password" minlength="12" maxlength="128" autocomplete="new-password" required></label><label>تأكيد كلمة المرور<input name="confirmPassword" type="password" minlength="12" maxlength="128" autocomplete="new-password" required></label><button class="btn primary" type="submit">تأكيد الرمز وتغيير كلمة المرور</button><button class="btn ghost" id="noveltyResendCode" type="button">إعادة إرسال رمز جديد</button></form>'+
   '<form id="noveltyAdminChange" hidden style="display:grid;gap:8px"><strong>تغيير كلمة المرور</strong><label>كلمة المرور الحالية<input name="currentPassword" type="password" autocomplete="current-password" required></label><label>كلمة المرور الجديدة<input name="password" type="password" minlength="12" maxlength="128" autocomplete="new-password" required></label><label>إعادة كتابة كلمة المرور الجديدة<input name="confirmPassword" type="password" minlength="12" maxlength="128" autocomplete="new-password" required></label><button class="btn primary" type="submit">تأكيد تغيير كلمة المرور</button></form>'+
   '<small id="noveltyAdminStatus" role="status">الدخول مخصص للبريد الرسمي للمشرف.</small><button type="button" id="noveltyAdminLogout" class="btn ghost">تسجيل الخروج</button>';
  adminDrawer.insertBefore(auth,adminDrawer.children[1]||null);
  const authViews=['noveltyAdminLogin','noveltyAdminBootstrap','noveltyAdminForgot','noveltyAdminReset','noveltyAdminChange'];
  const showAuthView=id=>authViews.forEach(view=>{const el=$('#'+view);if(el)el.hidden=view!==id;});
  const authStatus=$('#noveltyAdminStatus');
  const adminEmail='irched2521@gmail.com';
  const tokenExists=()=>!!sessionStorage.getItem(tokenKey);
  $('#noveltyAdminLogin').onsubmit=async e=>{
   e.preventDefault();const f=new FormData(e.target),b=e.target.querySelector('[type=submit]');b.disabled=true;
   try{const d=await api.request('/api/auth/login',{method:'POST',body:JSON.stringify({email:adminEmail,password:f.get('password')})});sessionStorage.setItem(tokenKey,d.token);showAuthView('noveltyAdminChange');authStatus.textContent='تم تسجيل الدخول. يمكنك إدارة المنصة وتغيير كلمة المرور عند الحاجة.';await loadAdmin();}
   catch(err){authStatus.textContent='تعذر الدخول: '+err.message;}
   finally{b.disabled=false;}
  };
  $('#noveltyBootstrapSendCode').onclick=async()=>{
   const b=$('#noveltyBootstrapSendCode');b.disabled=true;
   try{await api.request('/api/auth/bootstrap-request',{method:'POST',body:JSON.stringify({email:adminEmail})});authStatus.textContent='إذا كان البريد الرسمي صحيحاً، سيصلك رمز التحقق خلال لحظات. صلاحيته 10 دقائق.';}
   catch(err){authStatus.textContent='تعذر إرسال رمز التحقق: '+err.message;}
   finally{b.disabled=false;}
  };
  $('#noveltyAdminBootstrap').onsubmit=async e=>{
   e.preventDefault();const f=new FormData(e.target),b=e.target.querySelector('[type=submit]');b.disabled=true;
   if(f.get('password')!==f.get('confirmPassword')){authStatus.textContent='كلمتا المرور غير متطابقتين.';b.disabled=false;return;}
   try{await api.request('/api/auth/bootstrap',{method:'POST',body:JSON.stringify({email:adminEmail,code:String(f.get('code')||'').trim(),password:f.get('password'),confirmPassword:f.get('confirmPassword')})});e.target.reset();showAuthView('noveltyAdminLogin');authStatus.textContent='تم إنشاء حساب المشرف بعد التحقق من البريد. سجّل الدخول الآن.';}
   catch(err){authStatus.textContent='تعذر إنشاء الحساب: '+err.message;}
   finally{b.disabled=false;}
  };
  $('#noveltyShowForgot').onclick=()=>showAuthView('noveltyAdminForgot');
  $('#noveltyBackLogin').onclick=()=>showAuthView('noveltyAdminLogin');
  $('#noveltyAdminForgot').onsubmit=async e=>{
   e.preventDefault();const f=new FormData(e.target),b=e.target.querySelector('[type=submit]');
   const email=String(f.get('email')||'').trim().toLowerCase();
   if(!email){authStatus.textContent='أدخل البريد الإلكتروني أولاً.';return;}
   b.disabled=true;
   try{
    await api.request('/api/auth/forgot-password',{method:'POST',body:JSON.stringify({email})});
    $('#noveltyAdminReset').elements.email.value=email;
    showAuthView('noveltyAdminReset');authStatus.textContent='إذا كان هذا هو البريد الرسمي، فسيصلك رمز من 6 أرقام. أدخله خلال 10 دقائق.';
   }catch(err){authStatus.textContent='تعذر إرسال الرمز: '+err.message;}
   finally{b.disabled=false;}
  };
  $('#noveltyResendCode').onclick=async()=>{
   const email=$('#noveltyAdminReset').elements.email.value;
   const b=$('#noveltyResendCode');b.disabled=true;
   try{await api.request('/api/auth/forgot-password',{method:'POST',body:JSON.stringify({email})});authStatus.textContent='تم طلب رمز جديد. تحقق من بريدك خلال 10 دقائق.';}
   catch(err){authStatus.textContent='تعذر إعادة إرسال الرمز: '+err.message;}
   finally{b.disabled=false;}
  };
  $('#noveltyAdminReset').onsubmit=async e=>{
   e.preventDefault();const f=new FormData(e.target),b=e.target.querySelector('[type=submit]');b.disabled=true;
   if(f.get('password')!==f.get('confirmPassword')){authStatus.textContent='كلمتا المرور غير متطابقتين.';b.disabled=false;return;}
   try{const result=await api.request('/api/auth/reset-password',{method:'POST',body:JSON.stringify({email:f.get('email'),code:String(f.get('code')||'').trim(),password:f.get('password'),confirmPassword:f.get('confirmPassword')})});e.target.reset();showAuthView('noveltyAdminLogin');authStatus.textContent=result.notificationSent?'تم تغيير كلمة المرور بنجاح، وأرسلنا رسالة تأكيد إلى بريدك الرسمي. سجّل الدخول بالكلمة الجديدة.':'تم تغيير كلمة المرور، لكن تعذر إرسال رسالة التأكيد. تحقق من إعداد Gmail.';}
   catch(err){authStatus.textContent='تعذر تحديث كلمة المرور: '+err.message;}
   finally{b.disabled=false;}
  };
  $('#noveltyAdminChange').onsubmit=async e=>{
   e.preventDefault();const f=new FormData(e.target),b=e.target.querySelector('[type=submit]');b.disabled=true;
   if(f.get('password')!==f.get('confirmPassword')){authStatus.textContent='كلمتا المرور الجديدتان غير متطابقتين.';b.disabled=false;return;}
   try{await api.request('/api/auth/change-password',{method:'POST',body:JSON.stringify({currentPassword:f.get('currentPassword'),password:f.get('password'),confirmPassword:f.get('confirmPassword')})});sessionStorage.removeItem(tokenKey);e.target.reset();showAuthView('noveltyAdminLogin');authStatus.textContent='تم تغيير كلمة المرور. أعد تسجيل الدخول بالكلمة الجديدة.';}
   catch(err){authStatus.textContent='تعذر تغيير كلمة المرور: '+err.message;}
   finally{b.disabled=false;}
  };
  $('#noveltyAdminLogout').onclick=()=>{sessionStorage.removeItem(tokenKey);showAuthView('noveltyAdminLogin');authStatus.textContent='تم تسجيل الخروج.';};
  if(tokenExists())showAuthView('noveltyAdminChange');
  else api.request('/api/health').then(data=>{if(Number(data.adminCount)===0){showAuthView('noveltyAdminBootstrap');authStatus.textContent='لا يوجد حساب مشرف بعد. أنشئ الحساب الرسمي الأول عبر رمز يصل إلى بريدك.';}else showAuthView('noveltyAdminLogin');}).catch(()=>showAuthView('noveltyAdminLogin'));

 }
 let editingProductId=null, cancelEditButton=null;
 async function loadAdmin(){
  if(!sessionStorage.getItem(tokenKey))return;
  const status=$('#noveltyAdminStatus');
  const requests=await Promise.allSettled([
   api.request('/api/admin/products'),
   api.request('/api/admin/orders'),
   api.request('/api/admin/reviews'),
   api.request('/api/admin/media')
  ]);
  const [p,o,r,m]=requests.map(x=>x.status==='fulfilled'?x.value:null);
  renderAdmin();

  if(p){
   products=p.items.map(fromRow);renderProducts();
   const productHost=$('#adminProductList');
   p.items.forEach(item=>{
    const row=document.createElement('div');row.className='admin-product-row';
    const label=document.createElement('span');label.textContent=item.name_ar||item.name_fr||item.name_en||'Produit';
    const edit=document.createElement('button');edit.type='button';edit.textContent='تعديل';
    edit.onclick=()=>{
     const form=$('#productForm');if(!form)return;
     editingProductId=item.id;
     form.elements.title.value=item.name_ar||'';
     form.elements.title_fr.value=item.name_fr||'';
     form.elements.title_en.value=item.name_en||'';
     form.elements.category.value=item.category||'traditional';
     form.elements.description.value=item.description||'';
     form.elements.piece.value=item.piece??item.price??'';
     form.elements.kg.value=item.kg??'';
     form.elements.half.value=item.half_wholesale??'';
     form.elements.wholesale.value=item.wholesale??'';
     form.elements.image_url.value=item.image_url||'';
     const submit=form.querySelector('[type="submit"]');if(submit)submit.textContent='حفظ تعديلات المنتج';
     if(cancelEditButton)cancelEditButton.hidden=false;
     form.scrollIntoView({behavior:'smooth',block:'center'});
    };
    const del=document.createElement('button');del.type='button';del.textContent='أرشفة';
    del.onclick=async()=>{
     if(!confirm('أرشفة هذا المنتج؟ سيختفي من المتجر ولن تُحذف بياناته.'))return;
     try{await api.request('/api/admin/products/'+encodeURIComponent(item.id),{method:'DELETE'});await loadAdmin();toast('تمت أرشفة المنتج.');}
     catch(err){toast('تعذر الأرشفة: '+err.message);}
    };
    row.append(label,edit,del);productHost.append(row);
   });
  }

  if(m){
   const mediaHost=$('#adminMediaList');
   const mediaForm=document.createElement('form');mediaForm.style.cssText='display:grid;gap:8px;margin:10px 0';
   mediaForm.innerHTML='<label>رفع صورة أو فيديو من الهاتف<input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"></label><label>أو رابط عام جاهز (اختياري)<input name="url" type="url" placeholder="https://..."></label><label>النوع<select name="type"><option value="image">صورة</option><option value="video">فيديو</option></select></label><button class="btn primary" type="submit">رفع وإضافة إلى المعرض</button><small>الصور حتى 10 MB، والفيديوهات حتى 50 MB.</small>';
   mediaForm.onsubmit=async ev=>{ev.preventDefault();const fd=new FormData(mediaForm),file=fd.get('file'),type=fd.get('type');try{if(file&&file.size)await api.upload('/api/admin/media/upload',file,type);else if(fd.get('url'))await api.request('/api/admin/media',{method:'POST',body:JSON.stringify({file_key:fd.get('url'),media_type:type})});else throw new Error('اختر ملفاً أو أدخل رابطاً عاماً.');mediaForm.reset();await loadAdmin();await loadPublicMedia();toast('تم رفع الوسائط وحفظها على الخادم.');}catch(err){toast('تعذر رفع الوسائط: '+err.message);}};
   mediaHost.append(mediaForm);
   m.items.forEach(item=>{
    const row=document.createElement('div');row.className='admin-product-row';
    const label=document.createElement('span');label.textContent=item.media_type+' · '+item.file_key;
    const del=document.createElement('button');del.type='button';del.textContent='حذف';
    del.onclick=async()=>{
     if(!confirm('حذف رابط الوسائط من المعرض؟'))return;
     try{await api.request('/api/admin/media/'+encodeURIComponent(item.id),{method:'DELETE'});await loadAdmin();await loadPublicMedia();}
     catch(err){toast('تعذر الحذف: '+err.message);}
    };
    row.append(label,del);mediaHost.append(row);
   });
  }

  if(o){
   const orderPanel=document.createElement('section');orderPanel.id='noveltyOrdersPanel';
   orderPanel.innerHTML='<h3>الطلبات المسجلة</h3>';
   o.items.forEach(order=>{
    const row=document.createElement('article');row.className='admin-product-row';
    const info=document.createElement('div');
    info.textContent=(order.customer_name||'')+' · '+(order.phone||'')+' · '+(order.status||'')+' · '+Number(order.total||0).toLocaleString('fr-DZ')+' دج';
    let orderItems=[];
    try{orderItems=JSON.parse(order.items_json||'[]');}catch{}
    const details=document.createElement('small');
    details.textContent=orderItems.map(item=>(item.title||item.product_name||'طلب خاص')+' × '+Number(item.quantity||1)+' — '+Number(item.line_total??(Number(item.unit_price||item.price||0)*Number(item.quantity||1))).toLocaleString('fr-DZ')+' دج'+(item.notes?' · '+item.notes:'')).join(' | ')||'لا توجد تفاصيل أصناف محفوظة لهذا الطلب.';
    const state=document.createElement('select');
    [['pending','قيد الانتظار'],['confirmed','مؤكد'],['preparing','قيد التحضير'],['completed','مكتمل'],['cancelled','ملغى']].forEach(([v,label])=>{const option=document.createElement('option');option.value=v;option.textContent=label;state.append(option)});
    state.value=order.status;
    state.onchange=async()=>{
     try{await api.request('/api/admin/orders/'+encodeURIComponent(order.id),{method:'PATCH',body:JSON.stringify({status:state.value})});toast('تم تحديث حالة الطلب.');}
     catch(err){toast('تعذر تحديث الطلب: '+err.message);state.value=order.status;}
    };
    row.append(info,details,state);orderPanel.append(row);
   });
   const prior=$('#noveltyOrdersPanel');if(prior)prior.replaceWith(orderPanel);else adminDrawer.append(orderPanel);
  }

  if(r){
   const reviewPanel=document.createElement('section');reviewPanel.id='noveltyReviewsPanel';reviewPanel.innerHTML='<h3>تقييمات الزبائن</h3>';
   r.items.forEach(review=>{
    const row=document.createElement('article');row.className='admin-product-row';
    const label=document.createElement('span');label.textContent=review.customer_name+' · '+review.rating+'/5 · '+review.comment;row.append(label);
    if(review.status==='pending'){
     [['approved','قبول'],['rejected','رفض']].forEach(([state,labelText])=>{
      const btn=document.createElement('button');btn.type='button';btn.textContent=labelText;
      btn.onclick=async()=>{try{await api.request('/api/admin/reviews/'+encodeURIComponent(review.id),{method:'PATCH',body:JSON.stringify({status:state})});await loadAdmin();}catch(err){toast('تعذر تحديث التقييم: '+err.message);}};
      row.append(btn);
     });
    }
    reviewPanel.append(row);
   });
   const prior=$('#noveltyReviewsPanel');if(prior)prior.replaceWith(reviewPanel);else adminDrawer.append(reviewPanel);
  }

  const labels=['المنتجات','الطلبات','التقييمات','الوسائط'];
  const counts=[p?.items.length,o?.items.length,r?.items.length,m?.items.length];
  const errors=requests.map((x,i)=>x.status==='rejected'?labels[i]+': '+x.reason.message:null).filter(Boolean);
  if(status)status.textContent='اتصال الإدارة: '+counts.map((n,i)=>n===undefined?labels[i]+': تعذر التحميل':labels[i]+': '+n).join(' · ')+(errors.length?' — '+errors.join('؛'):' · جميع الأقسام المتاحة حُمّلت.');
 } const originalOpen=$('#adminOpen').onclick;
 $('#adminOpen').onclick=async()=>{if(originalOpen)originalOpen();await loadAdmin();};
 const productForm=$('#productForm');
 if(productForm){
  cancelEditButton=document.createElement('button');cancelEditButton.type='button';cancelEditButton.textContent='إلغاء التعديل';cancelEditButton.hidden=true;cancelEditButton.className='btn ghost';
  productForm.append(cancelEditButton);
  cancelEditButton.onclick=()=>{editingProductId=null;productForm.reset();cancelEditButton.hidden=true;const submit=productForm.querySelector('[type="submit"]');if(submit)submit.textContent='إضافة المنتج';};
 }
 if(productForm)productForm.onsubmit=async e=>{
  e.preventDefault();if(!sessionStorage.getItem(tokenKey)){toast('سجّل الدخول إلى الإدارة أولاً.');return;}
  const f=new FormData(productForm),file=f.get('image');
  const payload={name_ar:String(f.get('title')||''),name_fr:String(f.get('title_fr')||''),name_en:String(f.get('title_en')||''),description:String(f.get('description')||''),category:String(f.get('category')||'traditional'),image_url:String(f.get('image_url')||''),piece:f.get('piece'),kg:f.get('kg'),half_wholesale:f.get('half'),wholesale:f.get('wholesale'),active:true};
  try{
   if(file&&file.size){const uploaded=await api.upload('/api/admin/uploads',file);payload.image_url=uploaded.url;}
   const path=editingProductId?'/api/admin/products/'+encodeURIComponent(editingProductId):'/api/admin/products';
   await api.request(path,{method:editingProductId?'PUT':'POST',body:JSON.stringify(payload)});
   editingProductId=null;productForm.reset();if(cancelEditButton)cancelEditButton.hidden=true;
   const submit=productForm.querySelector('[type="submit"]');if(submit)submit.textContent='إضافة المنتج';
   await loadAdmin();toast('تم حفظ المنتج والأسعار على الخادم.');
  }catch(err){toast('تعذر حفظ المنتج: '+err.message);}
 };
 const save=$('#saveSettings');
 if(save)save.onclick=async()=>{
  if(!sessionStorage.getItem(tokenKey)){toast('سجّل الدخول إلى الإدارة أولاً.');return;}
  try{await api.request('/api/admin/settings',{method:'PUT',body:JSON.stringify({whatsapp:$('#whatsappSetting').value,email:$('#emailSetting').value,delivery_fee:$('#deliverySetting').value})});toast('تم حفظ الإعدادات على الخادم.');}
  catch(err){toast('تعذر حفظ الإعدادات: '+err.message);}
 };
 const mediaInput=$('#mediaUpload');
 if(mediaInput){mediaInput.disabled=false;mediaInput.accept='image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime';}
 loadPublicProducts();loadPublicMedia();
 api.request('/api/settings').then(data=>{settings={...settings,...data.settings};if(settings.whatsapp)$('#whatsappSetting').value=settings.whatsapp;if(settings.email)$('#emailSetting').value=settings.email;if(settings.delivery_fee!==undefined)$('#deliverySetting').value=settings.delivery_fee;}).catch(err=>console.warn('NOVELTY settings:',err.message));
 if(sessionStorage.getItem(tokenKey))loadAdmin();

 // Algeria local clock and privacy-preserving shared counters.
 const analyticsApi=API_BASE;
 function updateAlgeriaClock(){
  const locale=lang==='fr'?'fr-DZ':lang==='en'?'en-DZ':'ar-DZ';
  const now=new Date();
  const time=new Intl.DateTimeFormat(locale,{timeZone:'Africa/Algiers',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(now);
  const date=new Intl.DateTimeFormat(locale,{timeZone:'Africa/Algiers',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now);
  const t=$('#siteClockTime'),d=$('#siteClockDate');if(t)t.textContent=time;if(d)d.textContent=date;
 }
 function refreshAnalytics(){
  fetch(analyticsApi+'/api/analytics',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
   if(!data)return;
   const locale=lang==='ar'?'ar-DZ':'en-US';
   const visitors=$('#visitorCount'),downloads=$('#downloadCount');
   if(visitors)visitors.textContent=Number(data.total_visitors||0).toLocaleString(locale);
   if(downloads)downloads.textContent=Number(data.total_downloads||0).toLocaleString(locale);
  }).catch(()=>{});
 }
 function recordVisit(){
  try{
   let visitorId=localStorage.getItem('noveltyVisitorId');
   if(!visitorId){visitorId=crypto.randomUUID();localStorage.setItem('noveltyVisitorId',visitorId);}
   if(sessionStorage.getItem('noveltyVisitRecorded'))return;
   fetch(analyticsApi+'/api/analytics/visit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({visitor_id:visitorId})})
    .then(r=>{if(r.ok)sessionStorage.setItem('noveltyVisitRecorded','1');refreshAnalytics();}).catch(()=>{});
  }catch(_){}
 }
 updateAlgeriaClock();setInterval(updateAlgeriaClock,1000);if(!PREVIEW_HOST){refreshAnalytics();recordVisit();}

})();


/* NOVA: floating dancing shop assistant, connected to shared API data. */
function novaNormalise(value){
 return String(value||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
  .replace(/ة/g,'ه').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function novaAddMessage(html,who='bot'){
 const host=$('#novaMessages');if(!host)return;
 const item=document.createElement('div');
 item.className='nova-message '+(who==='user'?'nova-user':'nova-bot');
 item.innerHTML=html;host.append(item);host.scrollTop=host.scrollHeight;
}
function novaReply(question){
 const q=novaNormalise(question), language=['ar','fr','en'].includes(lang)?lang:'ar';
 const words={
  ar:{address:'عنواننا',map:'افتحي Google Maps للوصول إلينا',call:'اتصال',whatsapp:'واتساب',noPhone:'رقم التواصل غير مضبوط حالياً.',delivery:'نستقبل الاستفسارات من جميع ولايات الجزائر. إمكانية التوصيل وتكلفته تؤكّدان حسب منطقتك قبل تثبيت الطلب. 🌸',bulk:'أي تخفيض أو هدية يؤكدهما المتجر بعد مراجعة الكمية.',askBulk:'اكتبي اسم الحلوى والكمية المطلوبة (مثلاً: 2 كيلو مقرود)، وسأعرض الأسعار المسجلة. أي تخفيض أو هدية يؤكدهما المتجر قبل الطلب.',noProducts:'قائمة المنتجات والأسعار غير متاحة حالياً.',prices:'هذه الأسعار المسجلة لدينا حالياً 🌸',priceUnknown:'السعر عند الاستفسار',final:'السعر والتوفر النهائي يؤكدهما المتجر.',hello:'أهلاً بك 🌸 اسأليني عن اسم الحلوى أو السعر أو الكمية أو التوصيل. وإذا لم تكن المعلومة مسجلة، سأوجهك للمتجر حتى لا أعطيك جواباً غير مؤكد.',piece:'بالقطعة',kg:'بالكيلوغرام',half:'نصف الجملة',wholesale:'الجملة',notRegistered:'السعر غير مسجل حالياً.'},
  fr:{address:'Notre adresse',map:'Ouvrir Google Maps',call:'Appeler',whatsapp:'WhatsApp',noPhone:'Le numéro de contact n’est pas encore configuré.',delivery:'Nous recevons les demandes de toutes les wilayas d’Algérie. La disponibilité et le coût de livraison sont confirmés selon votre région avant validation.',bulk:'Toute remise ou tout cadeau doit être confirmé par la boutique après vérification de la quantité.',askBulk:'Indiquez le produit et la quantité souhaitée (ex. : 2 kg de makroud) pour consulter les tarifs enregistrés. Toute remise ou cadeau doit être confirmé par la boutique.',noProducts:'Le catalogue et les tarifs ne sont pas disponibles pour le moment.',prices:'Voici les tarifs actuellement enregistrés 🌸',priceUnknown:'Prix sur demande',final:'Le prix final et la disponibilité sont confirmés par la boutique.',hello:'Bienvenue 🌸 Demandez-moi un produit, son prix, une quantité ou la livraison. Si une information manque, je vous orienterai vers la boutique.',piece:'À la pièce',kg:'Au kilogramme',half:'Demi-gros',wholesale:'Gros',notRegistered:'Aucun prix enregistré.'},
  en:{address:'Our address',map:'Open Google Maps',call:'Call',whatsapp:'WhatsApp',noPhone:'The contact number is not configured yet.',delivery:'We accept enquiries from every Algerian wilaya. Delivery availability and cost are confirmed for your area before an order is accepted.',bulk:'Any discount or gift must be confirmed by the shop after checking the requested quantity.',askBulk:'Tell me the product and quantity (for example, 2 kg of makroud) and I’ll show the listed prices. Any discount or gift must be confirmed by the shop.',noProducts:'The product catalogue and prices are not available right now.',prices:'These are the prices currently listed 🌸',priceUnknown:'Price on request',final:'The shop confirms final price and availability.',hello:'Welcome 🌸 Ask me about a product, its price, quantity or delivery. If information is missing, I’ll direct you to the shop.',piece:'Per piece',kg:'Per kilogram',half:'Semi-wholesale',wholesale:'Wholesale',notRegistered:'No price is listed.'}
 };
 const t=words[language], phone=String(settings.whatsapp||'').replace(/[^0-9]/g,'');
 const display=phone.startsWith('213')?'0'+phone.slice(3):phone;
 const wa=phone?'https://wa.me/'+phone:'';
 const contact=phone?'<a href="tel:+'+phone+'">'+t.call+': '+escapeHtml(display)+'</a> · <a target="_blank" rel="noopener" href="'+wa+'">'+t.whatsapp+'</a>':t.noPhone;
 const address='حي عدل CSCEC، مسكن 1288، العمارة A3، رقم 31، علي منجلي، الخروب، ولاية قسنطينة، الجزائر';
 const map='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(address);
 const addressIntent=/(عنوان|العنوان|وين|موقع|مكان|adresse|address|location|where)/.test(q);
 const contactIntent=/(هاتف|رقم|اتصال|اتصل|واتساب|whatsapp|telephone|phone|contact|appeler|numero)/.test(q);
 const deliveryIntent=/(توصيل|livraison|delivery|ولايه|wilaya|ship)/.test(q);
 const bulkIntent=/(كيلو|كغ|kg|كميه|كبير|جمله|نصف الجمله|تخفيض|خصم|remise|gros|bulk|discount|بالجمله|quantite|quantity|wholesale|prix de gros)/.test(q);
 const matches=products.filter(p=>{
  const names=[p.name_ar,p.name_fr,p.name_en,p.title].map(n=>novaNormalise(n)).filter(Boolean);
  return names.some(name=>q.includes(name)||name.split(' ').some(w=>w.length>2&&q.split(' ').includes(w)));
 });
 const priceLines=p=>[['piece',t.piece],['kg',t.kg],['half',t.half],['wholesale',t.wholesale]]
  .filter(([key])=>p[key]!==''&&p[key]!=null&&Number.isFinite(Number(p[key]))&&Number(p[key])>=0)
  .map(([key,label])=>label+': '+Number(p[key]).toLocaleString('fr-DZ')+(language==='en'?' DZD':language==='fr'?' DZD':' دج'));
 const videoIntent=/(فيديو|فيديوهات|مقطع|مقاطع|video|videos|film|films)/.test(q);
 const mediaIntent=videoIntent||/(صور|صوره|صورة|اعلان|إعلان|اشهار|إشهار|معرض|photo|image|advert|publicite|publicité)/.test(q);
 if(mediaIntent){
  const items=media.filter(item=>item.url&&(!videoIntent||item.type==='video')).slice(0,6);
  if(!items.length)return language==='fr'?'Aucun média publié pour le moment.':language==='en'?'No media has been published yet.':'لا توجد صور أو فيديوهات منشورة حالياً.';
  return (language==='fr'?'Médias publiés :':language==='en'?'Published media:':'هذه الوسائط المنشورة حالياً:')+'<br>'+items.map(item=>'<a target="_blank" rel="noopener" href="'+escapeHtml(item.url)+'">'+(item.type==='video'?'▶ ':'▧ ')+escapeHtml(item.name||item.type)+'</a>').join('<br>');
 }
 if(addressIntent)return t.address+': '+escapeHtml(address)+'<br><a target="_blank" rel="noopener" href="'+map+'">'+t.map+'</a><br>'+contact;
 if(contactIntent)return contact;
 if(deliveryIntent)return t.delivery;
 if(bulkIntent){if(matches.length){const p=matches[0],prices=priceLines(p);return escapeHtml(p.name_ar||p.name_fr||p.name_en||p.title)+' 🌸<br>'+(prices.join('<br>')||t.notRegistered)+'<br>'+t.bulk;}return t.askBulk;}
 if(/منتج|منتجات|اسعار|السعر|ثمن|كم|price|product|catalogue|prix|products|cost/.test(q)||matches.length){
  if(!products.length)return t.noProducts+(wa?' <a target="_blank" rel="noopener" href="'+wa+'">'+t.whatsapp+'</a>':'');
  const list=matches.length?matches:products;
  return t.prices+'<br>'+list.slice(0,8).map(p=>'<b>'+escapeHtml((language==='fr'?p.name_fr:language==='en'?p.name_en:p.name_ar)||p.name_ar||p.title)+'</b> — '+(priceLines(p).join(' · ')||t.priceUnknown)).join('<br>')+'<br>'+t.final;
 }
 return t.hello;
}
function novaSend(question){
 const value=String(question||'').trim();if(!value)return;
 novaAddMessage(escapeHtml(value),'user');$('#novaInput').value='';
 novaAddMessage(novaReply(value),'bot');
}
const novaLauncher=$('#novaLauncher');
if(novaLauncher){
 const novaWidget=$('#novaWidget'),novaPanel=$('#novaPanel');
 let novaDrag=null,novaDragged=false,novaSuppressClick=false;
 novaLauncher.addEventListener('pointerdown',event=>{
  if(!novaPanel.hidden||event.isPrimary===false)return;
  const rect=novaWidget.getBoundingClientRect();
  novaDrag={id:event.pointerId,x:event.clientX,y:event.clientY,left:rect.left,top:rect.top};
  novaDragged=false;
  try{novaLauncher.setPointerCapture(event.pointerId)}catch(_){}
 });
 novaLauncher.addEventListener('pointermove',event=>{
  if(!novaDrag||event.pointerId!==novaDrag.id)return;
  const dx=event.clientX-novaDrag.x,dy=event.clientY-novaDrag.y;
  if(!novaDragged&&Math.hypot(dx,dy)<7)return;
  novaDragged=true;
  const maxLeft=Math.max(8,window.innerWidth-novaWidget.offsetWidth-8);
  const maxTop=Math.max(8,window.innerHeight-novaLauncher.offsetHeight-8);
  novaWidget.style.insetInlineEnd='auto';novaWidget.style.right='auto';
  novaWidget.style.left=Math.max(8,Math.min(maxLeft,novaDrag.left+dx))+'px';
  novaWidget.style.top=Math.max(8,Math.min(maxTop,novaDrag.top+dy))+'px';
  novaWidget.style.bottom='auto';
 });
 const finishNovaDrag=event=>{
  if(!novaDrag||event.pointerId!==novaDrag.id)return;
  if(novaDragged){novaSuppressClick=true;setTimeout(()=>{novaSuppressClick=false},0);}
  novaDrag=null;
 };
 novaLauncher.addEventListener('pointerup',finishNovaDrag);
 novaLauncher.addEventListener('pointercancel',finishNovaDrag);
 novaLauncher.onclick=()=>{
  if(novaSuppressClick)return;
  novaLauncher.classList.remove('nova-tapped');void novaLauncher.offsetWidth;novaLauncher.classList.add('nova-tapped');
  const open=novaPanel.hidden;novaPanel.hidden=!open;
  if(open){
   const rect=novaWidget.getBoundingClientRect();
   const above=rect.top>window.innerHeight*.52;
   novaPanel.style.top=above?'auto':'78px';
   novaPanel.style.bottom=above?'78px':'auto';
   $('#novaInput').focus();
  }
  novaLauncher.setAttribute('aria-expanded',String(open));
 };
 $('#novaClose').onclick=()=>{$('#novaPanel').hidden=true;novaLauncher.setAttribute('aria-expanded','false')};
 $('#novaForm').onsubmit=e=>{e.preventDefault();novaSend($('#novaInput').value)};
 $$('[data-nova-quick]').forEach(button=>button.onclick=()=>novaSend(button.dataset.novaQuick));
}


/* PUBLIC CUSTOMER REVIEWS — moderated before publication. */
(()=>{
 const form=document.querySelector('#publicReviewForm');
 const list=document.querySelector('#publicReviewList');
 const status=document.querySelector('#reviewFormStatus');
 if(!form||!list||!status)return;
 const copy={
  ar:{eyebrow:'آراء زبائننا',title:'تجاربكم تهمنا',intro:'يسعدنا سماع رأيكم في تجربتكم مع NOVELTY DÉLICES.',name:'الاسم',email:'البريد الإلكتروني (اختياري)',rating:'التقييم',comment:'رأيكم',submit:'إرسال التقييم',loading:'جارٍ تحميل التقييمات…',empty:'لا توجد تقييمات منشورة بعد. كونوا أول من يشارك تجربته.',pending:'شكراً لكم! وصل تقييمكم، وسيظهر بعد مراجعته من الإدارة.',sendError:'تعذر إرسال التقييم الآن. حاولوا مجدداً لاحقاً.',loadError:'تعذر تحميل التقييمات حالياً.',date:'ar-DZ'},
  fr:{eyebrow:'Avis de nos clients',title:'Votre expérience compte',intro:'Nous serions ravis de connaître votre expérience avec NOVELTY DÉLICES.',name:'Nom',email:'E-mail (facultatif)',rating:'Note',comment:'Votre avis',submit:'Envoyer mon avis',loading:'Chargement des avis…',empty:'Aucun avis publié pour le moment. Soyez le premier à partager votre expérience.',pending:'Merci ! Votre avis a été reçu et sera publié après validation par notre équipe.',sendError:'Impossible d’envoyer votre avis pour le moment. Réessayez plus tard.',loadError:'Les avis sont momentanément indisponibles.',date:'fr-DZ'},
  en:{eyebrow:'Customer reviews',title:'Your experience matters',intro:'We would love to hear about your experience with NOVELTY DÉLICES.',name:'Name',email:'Email (optional)',rating:'Rating',comment:'Your review',submit:'Submit review',loading:'Loading reviews…',empty:'No reviews have been published yet. Be the first to share your experience.',pending:'Thank you! Your review was received and will appear after moderation.',sendError:'Your review could not be sent. Please try again later.',loadError:'Reviews are temporarily unavailable.',date:'en-DZ'}
 };
 const current=()=>copy[document.querySelector('#language')?.value||'ar']||copy.ar;
 function translate(){
  const t=current();
  document.querySelectorAll('[data-review-key]').forEach(el=>{const key=el.dataset.reviewKey;if(t[key])el.textContent=t[key]});
  const email=form.elements.email; if(email)email.placeholder=t.email;
 }
 function showMessage(message,isError=false){status.textContent=message;status.classList.toggle('error',!!isError)}
 async function load(){
  const t=current();list.replaceChildren();
  const loading=document.createElement('p');loading.textContent=t.loading;list.append(loading);
  try{
   const api=window.NOVELTY_API;if(!api?.request)throw new Error('API unavailable');
   const data=await api.request('/api/reviews');list.replaceChildren();
   if(!Array.isArray(data.items)||!data.items.length){const empty=document.createElement('p');empty.className='review-empty';empty.textContent=current().empty;list.append(empty);return}
   for(const item of data.items){
    const card=document.createElement('article');card.className='review-card';
    const top=document.createElement('div');top.className='review-card-head';
    const name=document.createElement('strong');name.textContent=String(item.customer_name||'زبون NOVELTY');
    const stars=document.createElement('span');stars.className='review-stars';stars.textContent='★'.repeat(Math.max(0,Math.min(5,Number(item.rating)||0)));
    stars.setAttribute('aria-label',String(item.rating||0)+'/5');
    top.append(name,stars);
    const comment=document.createElement('p');comment.textContent=String(item.comment||'');
    card.append(top,comment);
    if(item.created_at){const date=new Date(item.created_at);if(!Number.isNaN(date.getTime())){const time=document.createElement('small');time.textContent=date.toLocaleDateString(current().date);card.append(time)}}
    list.append(card);
   }
  }catch(_){list.replaceChildren();const error=document.createElement('p');error.className='review-empty';error.textContent=current().loadError;list.append(error)}
 }
 form.addEventListener('submit',async event=>{
  event.preventDefault();const t=current(),button=form.querySelector('[type="submit"]');button.disabled=true;
  const values=new FormData(form);
  try{
   const api=window.NOVELTY_API;if(!api?.request)throw new Error('API unavailable');
   await api.request('/api/reviews',{method:'POST',body:JSON.stringify({customer_name:String(values.get('customer_name')||'').trim(),email:String(values.get('email')||'').trim(),rating:Number(values.get('rating')),comment:String(values.get('comment')||'').trim()})});
   form.reset();showMessage(current().pending);await load();
  }catch(_){showMessage(t.sendError,true)}
  finally{button.disabled=false}
 });
 document.querySelector('#language')?.addEventListener('change',()=>{translate();load()});
 translate();load();
})();
