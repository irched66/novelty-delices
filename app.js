const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const wilayas=['أدرار','الشلف','الأغواط','أم البواقي','باتنة','بجاية','بسكرة','بشار','البليدة','البويرة','تمنراست','تبسة','تلمسان','تيارت','تيزي وزو','الجزائر','الجلفة','جيجل','سطيف','سعيدة','سكيكدة','سيدي بلعباس','عنابة','قالمة','قسنطينة','المدية','مستغانم','المسيلة','معسكر','ورقلة','وهران','البيض','إليزي','برج بوعريريج','بومرداس','الطارف','تندوف','تيسمسيلت','الوادي','خنشلة','سوق أهراس','تيبازة','ميلة','عين الدفلى','النعامة','عين تموشنت','غرداية','غليزان','تيميمون','برج باجي مختار','أولاد جلال','بني عباس','عين صالح','عين قزام','تقرت','جانت','المغير','المنيعة','أفلو','بريكة','القنطرة','بئر العاتر','العريشة','قصر الشلالة','عين وسارة','مسعد','قصر البخاري','بوسعادة','الأبيض سيدي الشيخ'];
const translations={
ar:{tagline:'حلويات ومرطبات وعجائن',navHome:'الرئيسية',navCatalog:'المنتجات',navOccasions:'المناسبات',navDelivery:'التوصيل',navContact:'اتصل بنا',heroEyebrow:'ذوق يليق بأجمل لحظاتكم',heroTitle:'حلاوة التفاصيل…<br><em>وفرحة المناسبات</em>',heroText:'تشكيلة من الحلويات التقليدية والعصرية، والمرطبات والمملحات والعجائن، تُحضّر بعناية لتناسب مختلف المناسبات والطلبات الخاصة.',explore:'اكتشفوا تشكيلتنا',customOrder:'اطلبوا للمناسبات',trust1:'تحضير بعناية',trust2:'طلبات حسب المناسبة',trust3:'قسنطينة وكل الجزائر',catalogEyebrow:'اختاروا ما يطيب لكم',catalogTitle:'تشكيلة NOVELTY',catalogDesc:'تصفّحوا الأصناف، واختاروا ما يناسب ذوقكم ومناسبتكم.',all:'الكل',traditional:'تقليدية',modern:'عصرية',pastry:'مرطبات',savory:'مملحات',dough:'عجائن',occasionEyebrow:'لكل فرحة حكاية',occasionTitle:'نُزيّن مناسباتكم<br><em>بأحلى الاختيارات</em>',occasionText:'تشكيلات قابلة للتنسيق حسب عدد الضيوف، نوع المناسبة والميزانية.',weddings:'الأعراس',weddingsDesc:'علب وتشكيلات راقية لضيافة لا تُنسى.',celebrations:'الختان والتخرج',celebrationsDesc:'حلويات ومملحات بتنسيق يليق بالفرحة.',family:'المناسبات العائلية',familyDesc:'طلبات خاصة ولمّات بطعم جميل.',mediaEyebrow:'هوية محلية من قسنطينة',mediaTitle:'قسنطينة في ألبوم NOVELTY',mediaDesc:'لقطة مختارة من مدينة قسنطينة، موطن NOVELTY DÉLICES.',deliveryEyebrow:'من قسنطينة إلى كل ولاية',deliveryTitle:'فرحتكم توصلنا<br><em>وين ما تكونوا</em>',deliveryText:'مقر النشاط قسنطينة، ونستقبل طلبات الاستفسار من جميع ولايات الجزائر. يتم تأكيد إمكانية التوصيل والتكلفة قبل تثبيت الطلب.',wilayas:'ولاية جزائرية',deliverySmall:'التوصيل حسب المنطقة والاتفاق المسبق',ourAddress:'عنواننا وموقعنا',addressTitle:'زورونا في NOVELTY DÉLICES',businessAddress:'حي عدل CSCEC، مسكن 1288، العمارة A3، رقم 31، علي منجلي، الخروب، ولاية قسنطينة، الجزائر.',directions:'📍 افتح GPS للوصول إلينا',directionsNote:'يفتح Google Maps ليحدد مسارك من موقعك الحالي إلى عنواننا.',contactEyebrow:'يسعدنا تواصلكم',contactTitle:'للطلب والاستفسار',contactText:'أرسلوا تفاصيل طلبكم، وسنعاود التواصل معكم لتأكيد السعر والتوفر والتوصيل.',yourName:'الاسم الكامل',phone:'رقم الهاتف',wilaya:'الولاية',daira:'الدائرة',commune:'البلدية',postalCode:'الرمز البريدي',details:'تفاصيل الطلب',sendRequest:'إرسال طلب الاستفسار',formNote:'هذا طلب استفسار أولي، ولا يُعدّ تأكيداً للحجز أو السعر.',detectLocation:'📍 تحديد موقعي تلقائياً',locationHelp:'لن نستخدم موقعك إلا بعد ضغطك على الزر وموافقتك في المتصفح.',cartTitle:'سلة الطلبات',continueOrder:'متابعة الطلب'},
fr:{tagline:'Pâtisseries, douceurs et pâtes',navHome:'Accueil',navCatalog:'Produits',navOccasions:'Occasions',navDelivery:'Livraison',navContact:'Contact',heroEyebrow:'Le goût des beaux instants',heroTitle:'La beauté du détail…<br><em>la joie de célébrer</em>',heroText:'Une sélection de pâtisseries traditionnelles et modernes, de douceurs, de salés et de pâtes, préparée avec soin pour vos événements et demandes personnalisées.',explore:'Découvrir la collection',customOrder:'Commande événementielle',trust1:'Préparé avec soin',trust2:'Sur commande',trust3:'Constantine et Algérie',catalogEyebrow:'Choisissez vos envies',catalogTitle:'La collection NOVELTY',catalogDesc:'Découvrez nos catégories et composez votre sélection.',all:'Tout',traditional:'Traditionnel',modern:'Moderne',pastry:'Pâtisserie',savory:'Salé',dough:'Pâtes',occasionEyebrow:'À chaque joie son histoire',occasionTitle:'Sublimez vos fêtes<br><em>avec élégance</em>',occasionText:'Des assortiments adaptés à vos invités, votre événement et votre budget.',weddings:'Mariages',weddingsDesc:'Coffrets et assortiments raffinés.',celebrations:'Circoncision et réussite',celebrationsDesc:'Douceurs et salés pour vos célébrations.',family:'Fêtes familiales',familyDesc:'Commandes personnalisées et moments partagés.',mediaEyebrow:'Une identité ancrée à Constantine',mediaTitle:'Constantine dans l’univers NOVELTY',mediaDesc:'Une vue choisie de Constantine, ville d’origine de NOVELTY DÉLICES.',deliveryEyebrow:'De Constantine à chaque wilaya',deliveryTitle:'Votre fête nous rapproche<br><em>où que vous soyez</em>',deliveryText:'Activité basée à Constantine. Les demandes sont ouvertes dans toutes les wilayas. Disponibilité et frais confirmés avant validation.',wilayas:'wilayas algériennes',deliverySmall:'Livraison selon zone et accord préalable',ourAddress:'Notre adresse et localisation',addressTitle:'Rendez-nous visite chez NOVELTY DÉLICES',businessAddress:'Cité AADL CSCEC, logement 1288, bâtiment A3, n° 31, Ali Mendjeli, El Khroub, Constantine, Algérie.',directions:'📍 Itinéraire GPS vers nous',directionsNote:'Google Maps calcule votre itinéraire depuis votre position actuelle.',contactEyebrow:'Restons en contact',contactTitle:'Commande et renseignements',contactText:'Envoyez votre demande pour confirmer disponibilité, prix et livraison.',yourName:'Nom complet',phone:'Téléphone',wilaya:'Wilaya',daira:'Daïra',commune:'Commune',postalCode:'Code postal',details:'Détails de la demande',sendRequest:'Envoyer la demande',formNote:'Demande indicative, sans confirmation de réservation ni de prix.',detectLocation:'📍 Utiliser ma position GPS',locationHelp:'Votre position ne sera demandée qu’après votre clic et votre autorisation.',cartTitle:'Panier',continueOrder:'Continuer',},
en:{tagline:'Pastries, sweets & dough',navHome:'Home',navCatalog:'Products',navOccasions:'Occasions',navDelivery:'Delivery',navContact:'Contact',heroEyebrow:'A taste for your finest moments',heroTitle:'Beautiful details…<br><em>joyful occasions</em>',heroText:'A selection of traditional and modern pastries, desserts, savory items and dough, carefully prepared for events and special requests.',explore:'Explore the collection',customOrder:'Event orders',trust1:'Made with care',trust2:'Made to order',trust3:'Constantine & Algeria',catalogEyebrow:'Find your favorites',catalogTitle:'The NOVELTY collection',catalogDesc:'Browse our categories and choose what suits your occasion.',all:'All',traditional:'Traditional',modern:'Modern',pastry:'Pastries',savory:'Savory',dough:'Dough',occasionEyebrow:'Every celebration has a story',occasionTitle:'Make your moments<br><em>beautifully memorable</em>',occasionText:'Custom assortments for your guests, occasion and budget.',weddings:'Weddings',weddingsDesc:'Elegant boxes and assortments.',celebrations:'Celebrations',celebrationsDesc:'Sweet and savory selections for special days.',family:'Family gatherings',familyDesc:'Personalized orders for sharing.',mediaEyebrow:'A local identity from Constantine',mediaTitle:'Constantine in the NOVELTY story',mediaDesc:'A selected view of Constantine, home of NOVELTY DÉLICES.',deliveryEyebrow:'From Constantine to every region',deliveryTitle:'Your celebration, delivered<br><em>wherever possible</em>',deliveryText:'Based in Constantine, accepting inquiries from all Algerian wilayas. Delivery availability and fees are confirmed before order approval.',wilayas:'Algerian wilayas',deliverySmall:'Delivery by area and prior agreement',ourAddress:'Our address & location',addressTitle:'Visit NOVELTY DÉLICES',businessAddress:'AADL CSCEC district, residence 1288, building A3, no. 31, Ali Mendjeli, El Khroub, Constantine, Algeria.',directions:'📍 Get GPS directions',directionsNote:'Google Maps will guide you from your current location to our address.',contactEyebrow:'We would love to hear from you',contactTitle:'Orders & inquiries',contactText:'Send your request and we will confirm availability, pricing and delivery.',yourName:'Full name',phone:'Phone number',wilaya:'Wilaya',daira:'District',commune:'Municipality',postalCode:'Postal code',details:'Order details',sendRequest:'Send inquiry',formNote:'This is an initial inquiry, not a confirmed booking or price.',detectLocation:'📍 Use my GPS location',locationHelp:'Your location is requested only after you tap and grant browser permission.',cartTitle:'Your cart',continueOrder:'Continue'}
};
let lang='ar',products=JSON.parse(localStorage.getItem('noveltyProducts')||'[]'),cart=JSON.parse(localStorage.getItem('noveltyCart')||'[]'),media=JSON.parse(localStorage.getItem('noveltyMedia')||'[]'),settings=JSON.parse(localStorage.getItem('noveltySettings')||'{}');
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
  const prices=[['piece',p.piece],['kg',p.kg],['half_wholesale',p.half],['wholesale',p.wholesale]].filter(x=>x[1]!==''&&x[1]!=null&&Number.isFinite(Number(x[1]))&&Number(x[1])>=0);
  card.innerHTML='<div class="product-photo">'+(p.image?'<img alt="">':'NOVELTY ✧ DÉLICES')+'</div><div class="product-info"><h3></h3><p></p><div class="price-lines"></div><label class="price-choice-label"></label><select class="price-choice"></select><button type="button"></button></div>';
  if(p.image)card.querySelector('.product-photo img').src=p.image;
  card.querySelector('h3').textContent=p.title;card.querySelector('p').textContent=p.description||'';
  const priceLines=card.querySelector('.price-lines');
  prices.forEach(([key,value])=>{const idx=['piece','kg','half_wholesale','wholesale'].indexOf(key),line=document.createElement('span');line.textContent=labels[idx]+': '+Number(value).toLocaleString('fr-DZ')+' دج';priceLines.append(line)});
  const select=card.querySelector('.price-choice'),label=card.querySelector('.price-choice-label'),add=card.querySelector('button');
  label.textContent=lang==='fr'?'Tarif souhaité':lang==='en'?'Choose a price type':'اختر طريقة التسعير';
  prices.forEach(([key,value])=>{const o=document.createElement('option');o.value=key;o.textContent=labels[['piece','kg','half_wholesale','wholesale'].indexOf(key)]+' — '+Number(value).toLocaleString('fr-DZ')+' دج';select.append(o)});
  if(!prices.length){select.disabled=true;const o=document.createElement('option');o.textContent=lang==='fr'?'Prix sur demande':lang==='en'?'Price on request':'السعر عند الاستفسار';select.append(o)}
  add.textContent=lang==='fr'?'Ajouter à la demande':lang==='en'?'Add to request':'أضف إلى الطلب';
  add.onclick=()=>{const chosen=prices.find(x=>x[0]===select.value);cart.push({productId:p.id||null,title:p.title,price:chosen?Number(chosen[1]):0,priceKey:chosen?chosen[0]:'custom',priceType:chosen?labels[['piece','kg','half_wholesale','wholesale'].indexOf(chosen[0])]:'السعر عند الاستفسار'});persist();renderCart();toast(lang==='fr'?'Ajouté à votre demande':lang==='en'?'Added to your request':'أُضيف المنتج إلى قائمة الطلب')};
  grid.append(card);
 });
}
function renderCart(){
 $('#cartCount').textContent=cart.length;const host=$('#cartItems');host.innerHTML='';
 if(!cart.length){host.textContent=lang==='fr'?'Votre demande est vide.':lang==='en'?'Your request is empty.':'لم تضف أي منتج بعد.';return}
 cart.forEach((x,i)=>{const row=document.createElement('div');row.className='cart-row';const name=document.createElement('span');name.textContent=x.title+' · '+(x.priceType||'السعر عند الاستفسار');const price=document.createElement('b');price.textContent=Number(x.price)>0?Number(x.price).toLocaleString('fr-DZ')+' دج':(lang==='fr'?'Sur demande':lang==='en'?'On request':'السعر عند الاستفسار');const remove=document.createElement('button');remove.textContent=lang==='fr'?'Supprimer':lang==='en'?'Remove':'حذف';remove.dataset.remove=String(i);row.append(name,price,remove);host.append(row)});
 host.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{cart.splice(Number(b.dataset.remove),1);persist();renderCart()});
}
function renderMedia(){let g=$('#mediaGrid');g.innerHTML='';if(!media.length)return;media.forEach(m=>{let d=document.createElement('div');d.className='media-tile';d.innerHTML=m.type.startsWith('video')?'<video controls playsinline src="'+m.url+'"></video>':'<img src="'+m.url+'" alt="NOVELTY DÉLICES">';g.append(d)})}
function renderAdmin(){let el=$('#adminProductList');el.innerHTML=products.map((p,i)=>'<div class="admin-product-row"><span>'+escapeHtml(p.title)+'</span><button data-del="'+i+'">حذف</button></div>').join('');el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{products.splice(+b.dataset.del,1);persist();renderAdmin();renderProducts();toast('تم حذف المنتج من هذا الجهاز')});$('#adminMediaList').innerHTML=media.map((m,i)=>'<div class="admin-product-row"><span>'+escapeHtml(m.name)+'</span><button data-med="'+i+'">حذف</button></div>').join('');$('#adminMediaList').querySelectorAll('[data-med]').forEach(b=>b.onclick=()=>{media.splice(+b.dataset.med,1);persist();renderMedia();renderAdmin()})}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function setLanguage(v){lang=v;document.documentElement.lang=v;document.documentElement.dir=v==='ar'?'rtl':'ltr';$$('[data-i18n]').forEach(el=>{let k=el.dataset.i18n;if(translations[v][k])el.innerHTML=translations[v][k]});$('#language').value=v;$$('.filter').forEach(b=>{let k=b.dataset.category;b.textContent=translations[v][k]||translations[v].all});}
$('#detectLocation').addEventListener('click',()=>{const status=$('#locationStatus'),btn=$('#detectLocation');if(!navigator.geolocation){status.textContent=lang==='fr'?'La géolocalisation n’est pas disponible sur cet appareil.':lang==='en'?'Geolocation is not available on this device.':'تحديد الموقع غير متاح على هذا الجهاز.';return}btn.disabled=true;status.textContent=lang==='fr'?'Recherche de votre position…':lang==='en'?'Finding your location…':'جارٍ تحديد موقعك…';navigator.geolocation.getCurrentPosition(pos=>{const lat=pos.coords.latitude.toFixed(6),lon=pos.coords.longitude.toFixed(6),coords=lat+', '+lon;$('#geoCoords').value=coords;const map=$('#mapLink');map.href='https://www.google.com/maps?q='+lat+','+lon;map.hidden=false;map.textContent=lang==='fr'?'Voir ma position sur la carte':lang==='en'?'View my location on map':'عرض موقعي على الخريطة';status.textContent=(lang==='fr'?'Position obtenue (précision ':lang==='en'?'Location found (accuracy ':'تم تحديد الموقع (دقة ')+Math.round(pos.coords.accuracy)+' m).';btn.disabled=false},err=>{status.textContent=err.code===1?(lang==='fr'?'Autorisation refusée. Vous pouvez saisir votre adresse manuellement.':lang==='en'?'Permission denied. You can enter your address manually.':'تم رفض الإذن. يمكنك إدخال العنوان يدوياً.'):(lang==='fr'?'Position introuvable. Vérifiez le GPS et réessayez.':lang==='en'?'Could not get location. Check GPS and try again.':'تعذر تحديد الموقع. تحقق من GPS ثم أعد المحاولة.');btn.disabled=false},{enableHighAccuracy:true,timeout:15000,maximumAge:60000})});
$('#wilayaSelect').addEventListener('change',renderDairas);$('#dairaSelect').addEventListener('change',renderCommunes);$('#communeSelect').addEventListener('change',fillPostalCode);$('#language').onchange=e=>{setLanguage(e.target.value);renderWilayas().then(()=>{if($('#wilayaSelect').value)renderDairas()})};$('#filters').onclick=e=>{let b=e.target.closest('[data-category]');if(!b)return;$$('.filter').forEach(x=>x.classList.toggle('active',x===b));renderProducts(b.dataset.category)};
$('#menuBtn').onclick=()=>$('#mainNav').classList.toggle('open');$$('#mainNav a').forEach(a=>a.onclick=()=>$('#mainNav').classList.remove('open'));
$('#openCart').onclick=()=>$('#cartOverlay').classList.add('open');$('#adminOpen').onclick=()=>{$('#adminOverlay').classList.add('open');renderAdmin()};$$('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).classList.remove('open'));$('#cartToContact').onclick=()=>{$('#cartOverlay').classList.remove('open');location.hash='#contact';if(cart.length)$('#orderForm [name=details]').value=cart.map(x=>x.title).join('، ')};
$$('.admin-tabs button').forEach(b=>b.onclick=()=>{$$('.admin-tabs button').forEach(x=>x.classList.toggle('active',x===b));$$('.admin-panel').forEach(p=>p.classList.toggle('hidden',p.id!==b.dataset.tab))});
$('#productForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),file=f.get('image'),p={title:f.get('title'),category:f.get('category'),description:f.get('description'),piece:f.get('piece'),kg:f.get('kg'),half:f.get('half'),wholesale:f.get('wholesale'),image:f.get('image_url')||''};if(file&&file.size){let r=new FileReader();r.onload=()=>{p.image=r.result;products.push(p);persist();renderProducts();renderAdmin();e.target.reset();toast('أضيف المنتج محلياً')};r.readAsDataURL(file)}else{products.push(p);persist();renderProducts();renderAdmin();e.target.reset();toast('أضيف المنتج محلياً')}};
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
$('#year').textContent=new Date().getFullYear();renderWilayas();renderProducts();renderCart();renderMedia();if(settings.whatsapp)$('#whatsappSetting').value=settings.whatsapp;if(settings.email)$('#emailSetting').value=settings.email;if(settings.delivery)$('#deliverySetting').value=settings.delivery;
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

/* NOVELTY API integration patch */
const NOVELTY_API = location.hostname.endsWith('.novelty-delices.pages.dev') && location.hostname !== 'novelty-delices.pages.dev'
  ? 'https://novelty-delices-api-staging.irched2521.workers.dev'
  : 'https://novelty-delices-api.irched2521.workers.dev';
let noveltyToken = sessionStorage.getItem('noveltyAdminToken') || '';
let noveltyBusy = false;
function apiHeaders(json=true){const h={};if(json)h['content-type']='application/json';if(noveltyToken)h.authorization='Bearer '+noveltyToken;return h;}
async function api(path, options={}) {
  const isForm=typeof FormData!=='undefined'&&options.body instanceof FormData;
  const res=await fetch(NOVELTY_API+path,{...options,headers:{...apiHeaders(options.body!==undefined&&!isForm),...(options.headers||{})},cache:'no-store'});
  const data=await res.json().catch(()=>({error:'استجابة غير صالحة من الخادم'}));
  if(!res.ok) throw new Error(data.error||('HTTP '+res.status));
  return data;
}
async function uploadMediaFile(file){
  if(!file||!file.size) throw new Error("اختر ملفاً صالحاً");
  const isImage=/^image\/(jpeg|png|webp|gif)$/.test(file.type);
  const isVideo=/^video\/(mp4|webm|quicktime)$/.test(file.type);
  if(!isImage&&!isVideo) throw new Error("الصيغ المدعومة: JPG وPNG وWEBP وGIF وMP4 وWEBM وMOV");
  const limit=isImage?10:50;
  if(file.size>limit*1024*1024) throw new Error("الحد الأقصى لهذا الملف هو "+limit+" ميغابايت");
  const auth=await api('/api/admin/media/auth',{method:'POST',body:JSON.stringify({})});
  const data=new FormData();
  data.append('file',file);data.append('fileName',file.name);data.append('publicKey',auth.publicKey);
  data.append('signature',auth.signature);data.append('expire',String(auth.expire));data.append('token',auth.token);
  data.append('folder','/novelty-delices');
  const response=await fetch(auth.uploadUrl,{method:'POST',body:data});
  const uploaded=await response.json().catch(()=>({}));
  if(!response.ok||!uploaded.fileId||!uploaded.url) throw new Error(uploaded.message||uploaded.help||"فشل رفع الملف إلى التخزين");
  const type=isVideo?'video':'image';
  const saved=await api('/api/admin/media',{method:'POST',body:JSON.stringify({file_id:uploaded.fileId,url:uploaded.url,name:uploaded.name||file.name,media_type:type})});
  return {id:saved.id,name:saved.name||file.name,type:saved.type||type,url:saved.url||uploaded.url};
}
function decodeProduct(p){
  let desc=p.description||'', meta={};
  if(desc.startsWith('NOVELTY_META:')){try{meta=JSON.parse(desc.slice(13));desc=meta.description||'';}catch{}}
  return {id:p.id,title:p.name_ar||p.name_fr||p.name_en||'منتج',category:meta.category||p.category||'traditional',description:desc,piece:p.piece??p.price_piece??meta.piece??(p.price??''),kg:p.kg??p.price_kg??meta.kg??'',half:p.half_wholesale??p.half??p.price_half_wholesale??p.price_half??meta.half??'',wholesale:p.wholesale??p.price_wholesale??meta.wholesale??'',image:p.image_url||''};
}
function encodeProduct(p){
  const prices={piece:p.piece??'',kg:p.kg??'',half:p.half??'',wholesale:p.wholesale??''};
  const primary=[prices.piece,prices.kg,prices.half,prices.wholesale].find(v=>v!==''&&v!=null);
  return {name_ar:p.title,name_fr:p.title,name_en:p.title,description:'NOVELTY_META:'+JSON.stringify({description:p.description||'',category:p.category||'traditional'}),prices,price:primary===''||primary==null?0:Number(primary),image_url:p.image||null,active:true};
}
async function loadPublicData(){
  try{const r=await api('/api/products');products=(r.items||[]).map(decodeProduct);renderProducts();}
  catch(e){console.error('products API',e);toast('تعذر تحميل المنتجات من الخادم: '+e.message);}
  try{const r=await api('/api/settings');settings={...settings,...(r.settings||{})};if(settings.whatsapp)$('#whatsappSetting').value=settings.whatsapp;if(settings.email)$('#emailSetting').value=settings.email;if(settings.delivery_fee)$('#deliverySetting').value=settings.delivery_fee;}
  catch(e){console.warn('settings API',e);}
  try{const r=await api('/api/media');media=(r.items||[]).map(x=>({id:x.id,name:x.name||String(x.file_key||'').split('/').pop()||'وسيط',type:x.type||x.media_type||'image',url:x.url}));renderMedia();}
  catch(e){console.warn('media API',e);}
}
function activateAdminTab(id){
  $$('.admin-panel').forEach(panel=>{panel.hidden=panel.id!==id;panel.classList.toggle('hidden',panel.id!==id);});
  $$('.admin-tabs button').forEach(button=>button.classList.toggle('active',button.dataset.tab===id));
}
function setAdminState(authed){
  const login=$('#noveltyAuth'), tabs=$$('.admin-tabs'), panels=$$('.admin-panel');
  if(login)login.hidden=authed;
  tabs.forEach(x=>{x.hidden=!authed;x.style.display=authed?'':'none';});
  panels.forEach(x=>{x.hidden=true;x.classList.add('hidden');});
  const warning=$('#noveltyAdminStatus');if(warning)warning.textContent=authed?'تم تسجيل الدخول إلى الإدارة الآمنة.':'يلزم تسجيل الدخول لإدارة المنتجات والطلبات.';
  if(authed)activateAdminTab('productsAdmin');
}
$$('.admin-tabs button').forEach(button=>button.addEventListener('click',()=>activateAdminTab(button.dataset.tab)));
async function loadAdminOrders(){
  const box=$('#adminOrdersList');if(!box||!noveltyToken)return;
  box.textContent='جارٍ تحميل الطلبات…';
  try{
    const result=await api('/api/admin/orders'),orders=result.items||[];
    box.innerHTML='';
    if(!orders.length){box.textContent='لا توجد طلبات مسجلة حالياً.';return;}
    const statuses=[['pending','قيد الانتظار'],['confirmed','مؤكد'],['preparing','قيد التحضير'],['completed','مكتمل'],['cancelled','ملغى']];
    orders.forEach(order=>{
      const card=document.createElement('article');card.className='admin-order';
      const heading=document.createElement('h4');heading.textContent=(order.customer_name||'زبون')+' · '+(order.phone||'');
      const address=document.createElement('p');address.textContent=[order.wilaya,order.commune,order.address].filter(Boolean).join(' — ');
      const date=document.createElement('small');date.textContent=order.created_at||'';
      const items=document.createElement('p');let parsed=[];try{parsed=JSON.parse(order.items_json||'[]');}catch{}
      items.textContent=parsed.map(item=>(item.title||'منتج')+' × '+Number(item.quantity||1)+(item.price_key==='custom'?'':' — '+Number(item.line_total??item.unit_price??0).toLocaleString('fr-DZ')+' دج')).join('، ')||'تفاصيل الطلب غير متاحة';
      const total=document.createElement('strong');total.textContent='الإجمالي المسجل: '+Number(order.total||0).toLocaleString('fr-DZ')+' دج';
      const label=document.createElement('label');label.textContent='حالة الطلب ';
      const select=document.createElement('select');
      statuses.forEach(([value,title])=>{const option=document.createElement('option');option.value=value;option.textContent=title;select.append(option);});
      select.value=statuses.some(([value])=>value===order.status)?order.status:'pending';
      select.addEventListener('change',async()=>{select.disabled=true;try{await api('/api/admin/orders/'+encodeURIComponent(order.id),{method:'PATCH',body:JSON.stringify({status:select.value})});toast('تم تحديث حالة الطلب.');}catch(error){toast('تعذر تحديث حالة الطلب: '+error.message);select.value=order.status||'pending';}finally{select.disabled=false;}});
      label.append(select);card.append(heading,address,items,total,date,label);box.append(card);
    });
  }catch(error){box.textContent='تعذر تحميل الطلبات: '+error.message;}
}
async function refreshAdmin(){
  if(!noveltyToken)return;
  try{
    const r=await api('/api/admin/products');products=(r.items||[]).map(decodeProduct);renderProducts();renderAdmin();
    await loadAdminOrders();
  }catch(e){noveltyToken='';sessionStorage.removeItem('noveltyAdminToken');setAdminState(false);toast('انتهت الجلسة أو تعذر التحقق: '+e.message);}
}
const authForm=$('#noveltyLoginForm');
if(authForm)authForm.onsubmit=async e=>{e.preventDefault();const f=new FormData(authForm),b=authForm.querySelector('button[type=submit]');b.disabled=true;try{const r=await api('/api/auth/login',{method:'POST',body:JSON.stringify({email:f.get('email'),password:f.get('password')})});noveltyToken=r.token;sessionStorage.setItem('noveltyAdminToken',noveltyToken);setAdminState(true);await refreshAdmin();toast('تم تسجيل الدخول بنجاح');}catch(err){toast('تعذر الدخول: '+err.message);}finally{b.disabled=false;}};
const noveltyAuthViews=['noveltyLoginForm','noveltyForgotForm','noveltyResetForm'];
function showNoveltyAuth(view){noveltyAuthViews.forEach(id=>{const el=$('#'+id);if(el)el.hidden=id!==view;});}
$('#noveltyForgotOpen')?.addEventListener('click',()=>showNoveltyAuth('noveltyForgotForm'));
$('#noveltyForgotBack')?.addEventListener('click',()=>showNoveltyAuth('noveltyLoginForm'));
$('#noveltyForgotForm')?.addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget,data=new FormData(form),button=form.querySelector('button[type=submit]');
 const email=String(data.get('email')||'').trim().toLowerCase();
 if(!email){toast('أدخل البريد الإلكتروني أولاً');return;}
 button.disabled=true;
 try{
  await api('/api/auth/forgot-password',{method:'POST',body:JSON.stringify({email})});
  $('#noveltyResetForm').elements.email.value=email;
  showNoveltyAuth('noveltyResetForm');
  toast('إذا كان البريد هو البريد الرسمي، فسيصلك رمز من 6 أرقام صالح لمدة 10 دقائق.');
 }catch(err){toast('تعذر إرسال رمز التحقق: '+err.message);}
 finally{button.disabled=false;}
});
$('#noveltyResendCode')?.addEventListener('click',async()=>{
 const form=$('#noveltyResetForm'),email=form.elements.email.value,button=$('#noveltyResendCode');
 button.disabled=true;
 try{await api('/api/auth/forgot-password',{method:'POST',body:JSON.stringify({email})});toast('تم طلب رمز جديد. تحقق من بريدك.');}
 catch(err){toast('تعذر إعادة إرسال الرمز: '+err.message);}
 finally{button.disabled=false;}
});
$('#noveltyResetForm')?.addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget,data=new FormData(form),button=form.querySelector('button[type=submit]');
 const password=String(data.get('password')||''),confirmation=String(data.get('confirmPassword')||''),code=String(data.get('code')||'').trim();
 if(!/^\\d{6}$/.test(code)){toast('أدخل رمز التحقق المكوّن من 6 أرقام.');return;}
 if(password.length<12||password.length>200){toast('كلمة المرور يجب أن تكون بين 12 و200 حرفاً.');return;}
 if(password!==confirmation){toast('كلمتا المرور غير متطابقتين.');return;}
 button.disabled=true;
 try{
  await api('/api/auth/reset-password',{method:'POST',body:JSON.stringify({email:data.get('email'),code,password,confirmPassword:confirmation})});
  form.reset();showNoveltyAuth('noveltyLoginForm');toast('تم تغيير كلمة المرور بنجاح. سجّل الدخول بالكلمة الجديدة.');
 }catch(err){toast('تعذر تغيير كلمة المرور: '+err.message);}
 finally{button.disabled=false;}
});
const logoutBtn=$('#noveltyLogout');
if(logoutBtn)logoutBtn.onclick=()=>{noveltyToken='';sessionStorage.removeItem('noveltyAdminToken');setAdminState(false);toast('تم تسجيل الخروج');};
$('#adminOpen').onclick=()=>{$('#adminOverlay').classList.add('open');setAdminState(!!noveltyToken);if(noveltyToken)refreshAdmin();};
$('#productForm').onsubmit=async e=>{
 e.preventDefault();if(!noveltyToken){toast('سجّل الدخول أولاً');return;}
 const f=new FormData(e.target),file=f.get('image');
 const p={title:f.get('title'),category:f.get('category'),description:f.get('description'),piece:f.get('piece'),kg:f.get('kg'),half:f.get('half'),wholesale:f.get('wholesale'),image:String(f.get('image_url')||'').trim()};
 const b=e.target.querySelector('button[type=submit]');b.disabled=true;
 try{
  if(file&&file.size){toast('جارٍ رفع صورة المنتج…');const uploaded=await uploadMediaFile(file);p.image=uploaded.url;media.unshift(uploaded);renderMedia();}
  const editingId=editingProductId;
  await api(editingId?'/api/admin/products/'+encodeURIComponent(editingId):'/api/admin/products',{method:editingId?'PUT':'POST',body:JSON.stringify(encodeProduct(p))});
  editingProductId='';e.target.reset();b.textContent='إضافة المنتج';await refreshAdmin();toast(editingId?'تم تحديث المنتج وحفظ الأسعار.':'تم حفظ المنتج والأسعار في قاعدة البيانات.');
 }catch(err){toast('تعذر حفظ المنتج: '+err.message);}finally{b.disabled=false;}
};
let editingProductId='';
function renderAdmin(){
 const el=$('#adminProductList');if(!el)return;
 el.innerHTML=products.map(p=>'<div class="admin-product-row"><span>'+escapeHtml(p.title)+'</span><button type="button" data-edit="'+escapeHtml(p.id||'')+'">تعديل</button><button type="button" data-del="'+escapeHtml(p.id||'')+'" '+(!p.id?'disabled':'')+'>حذف</button></div>').join('');
 el.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{
  const p=products.find(x=>x.id===b.dataset.edit);if(!p)return;
  const form=$('#productForm');editingProductId=p.id;
  for(const [key,value] of Object.entries({title:p.title,category:p.category,description:p.description,piece:p.piece,kg:p.kg,half:p.half,wholesale:p.wholesale,image_url:p.image}))if(form.elements[key])form.elements[key].value=value??'';
  form.elements.image.value='';form.querySelector('[type=submit]').textContent='حفظ التعديل';form.scrollIntoView({behavior:'smooth',block:'start'});
 });
 el.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(!b.dataset.del)return;if(!confirm('هل تريد حذف هذا المنتج نهائياً؟'))return;b.disabled=true;try{await api('/api/admin/products/'+encodeURIComponent(b.dataset.del),{method:'DELETE'});await refreshAdmin();toast('تم حذف المنتج من قاعدة البيانات.');}catch(err){toast('تعذر الحذف: '+err.message);b.disabled=false;}});
 const mediaHost=$('#adminMediaList');
 if(mediaHost){
  mediaHost.innerHTML=media.map(m=>'<div class="admin-product-row"><span>'+escapeHtml(m.name)+' · '+(m.type==='video'?'فيديو':'صورة')+'</span><a href="'+escapeHtml(m.url)+'" target="_blank" rel="noopener">معاينة</a><button type="button" data-media-del="'+escapeHtml(m.id||'')+'">حذف</button></div>').join('')||'<p class="form-note">لم تتم إضافة صور أو فيديوهات بعد.</p>';
  mediaHost.querySelectorAll('[data-media-del]').forEach(b=>b.onclick=async()=>{if(!confirm('حذف هذا الملف نهائياً من مكتبة NOVELTY؟'))return;b.disabled=true;try{await api('/api/admin/media/'+encodeURIComponent(b.dataset.mediaDel),{method:'DELETE'});media=media.filter(m=>m.id!==b.dataset.mediaDel);renderMedia();renderAdmin();toast('تم حذف الملف.');}catch(err){toast('تعذر حذف الملف: '+err.message);b.disabled=false;}});
 }
}
$('#mediaUpload').onchange=async e=>{
 const files=[...e.target.files||[]];if(!files.length)return;
 const input=e.target;input.disabled=true;
 try{for(let i=0;i<files.length;i++){toast('رفع الملف '+(i+1)+' من '+files.length+'…');const item=await uploadMediaFile(files[i]);media.unshift(item);renderMedia();}await refreshAdmin();toast('تم رفع وحفظ جميع الملفات.');}
 catch(err){toast('توقف رفع الوسائط: '+err.message);}
 finally{input.value='';input.disabled=false;}
};
$('#saveSettings').onclick=async()=>{if(!noveltyToken){toast('سجّل الدخول أولاً');return;}const payload={whatsapp:$('#whatsappSetting').value,email:$('#emailSetting').value,delivery_fee:$('#deliverySetting').value};try{await api('/api/admin/settings',{method:'PUT',body:JSON.stringify(payload)});settings={...settings,...payload};toast('تم حفظ الإعدادات في قاعدة البيانات.');}catch(e){toast('تعذر حفظ الإعدادات: '+e.message);}};
$('#orderForm').onsubmit=async e=>{
 e.preventDefault();const form=e.target,f=new FormData(form),submit=form.querySelector('[type=submit]');
 const chosenWilaya=$('#wilayaSelect').selectedOptions[0]?.textContent||'',chosenDaira=$('#dairaSelect').selectedOptions[0]?.textContent||'',chosenCommune=$('#communeSelect').selectedOptions[0]?.textContent||'';
 const items=cart.map(x=>({product_id:x.productId||null,title:x.title,price_key:x.productId?(x.priceKey||'piece'):'custom',quantity:1,price:0,notes:''}));
 const details=String(f.get('details')||'').trim();
 const wa=String(settings.whatsapp||'').replace(/\D/g,'');
 if(!wa){toast('رقم واتساب غير مضبوط. يرجى التواصل هاتفياً أو إعادة المحاولة بعد ضبط الرقم من إعدادات المشرف. لم يُسجّل الطلب.');return;}
 const payload={customer_name:String(f.get('name')||'').trim(),phone:String(f.get('phone')||'').trim(),address:[chosenDaira,chosenCommune,'الرمز البريدي: '+String(f.get('postalCode')||''),details,String(f.get('geoCoords')||'')].filter(Boolean).join(' | '),wilaya:chosenWilaya,district:chosenDaira,commune:chosenCommune,postal_code:String(f.get('postalCode')||''),items:[...items,{product_id:null,title:'تفاصيل الطلب',price_key:'custom',quantity:1,price:0,notes:details}],total:0};
 submit.disabled=true;submit.textContent='جارٍ تسجيل الطلب…';
 try{
  const saved=await api('/api/orders',{method:'POST',body:JSON.stringify(payload)});
  const lines=['طلب استفسار NOVELTY DÉLICES','رقم الطلب: '+saved.id,'الاسم: '+payload.customer_name,'الهاتف: '+payload.phone,'الولاية: '+chosenWilaya,'الدائرة: '+chosenDaira,'البلدية: '+chosenCommune,'التفاصيل: '+details,(saved.items||[]).map(x=>x.title+' × '+x.quantity+(x.price_key==='custom'?'':' — '+Number(x.unit_price).toLocaleString('fr-DZ')+' دج')).join('، '),'الإجمالي المسجل: '+Number(saved.total||0).toLocaleString('fr-DZ')+' دج'].filter(Boolean);
  window.open('https://wa.me/'+wa+'?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');
  cart=[];persist();renderCart();form.reset();renderDairas();toast('تم تسجيل الطلب بنجاح. رقم الطلب: '+saved.id);
 }catch(err){toast('لم يُسجّل الطلب. '+err.message+' — لم نفتح واتساب حتى لا يضيع الطلب.');}
 finally{submit.disabled=false;submit.textContent=translations[lang].sendRequest||'إرسال طلب الاستفسار';}
};
if(noveltyToken)setAdminState(true);else setAdminState(false);
loadPublicData();
