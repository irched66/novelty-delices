const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const wilayas=['أدرار','الشلف','الأغواط','أم البواقي','باتنة','بجاية','بسكرة','بشار','البليدة','البويرة','تمنراست','تبسة','تلمسان','تيارت','تيزي وزو','الجزائر','الجلفة','جيجل','سطيف','سعيدة','سكيكدة','سيدي بلعباس','عنابة','قالمة','قسنطينة','المدية','مستغانم','المسيلة','معسكر','ورقلة','وهران','البيض','إليزي','برج بوعريريج','بومرداس','الطارف','تندوف','تيسمسيلت','الوادي','خنشلة','سوق أهراس','تيبازة','ميلة','عين الدفلى','النعامة','عين تموشنت','غرداية','غليزان','تيميمون','برج باجي مختار','أولاد جلال','بني عباس','عين صالح','عين قزام','تقرت','جانت','المغير','المنيعة','أفلو','بريكة','القنطرة','بئر العاتر','العريشة','قصر الشلالة','عين وسارة','مسعد','قصر البخاري','بوسعادة','الأبيض سيدي الشيخ'];
const translations={
ar:{tagline:'حلويات ومرطبات وعجائن',navHome:'الرئيسية',navCatalog:'المنتجات',navOccasions:'المناسبات',navDelivery:'التوصيل',navContact:'اتصل بنا',heroEyebrow:'ذوق يليق بأجمل لحظاتكم',heroTitle:'حلاوة التفاصيل…<br><em>وفرحة المناسبات</em>',heroText:'حلويات تقليدية وعصرية، مرطبات ومملحات تُحضّر بعناية لترافق لحظاتكم الجميلة.',explore:'اكتشفوا تشكيلتنا',customOrder:'اطلبوا للمناسبات',trust1:'تحضير بعناية',trust2:'طلبات حسب المناسبة',trust3:'قسنطينة وكل الجزائر',catalogEyebrow:'اختاروا ما يطيب لكم',catalogTitle:'تشكيلة NOVELTY',catalogDesc:'تصفّحوا الأصناف، واختاروا ما يناسب ذوقكم ومناسبتكم.',all:'الكل',traditional:'تقليدية',modern:'عصرية',pastry:'مرطبات',savory:'مملحات',dough:'عجائن',occasionEyebrow:'لكل فرحة حكاية',occasionTitle:'نُزيّن مناسباتكم<br><em>بأحلى الاختيارات</em>',occasionText:'تشكيلات قابلة للتنسيق حسب عدد الضيوف، نوع المناسبة والميزانية.',weddings:'الأعراس',weddingsDesc:'علب وتشكيلات راقية لضيافة لا تُنسى.',celebrations:'الختان والتخرج',celebrationsDesc:'حلويات ومملحات بتنسيق يليق بالفرحة.',family:'المناسبات العائلية',familyDesc:'طلبات خاصة ولمّات بطعم جميل.',mediaEyebrow:'من المطبخ إلى مناسباتكم',mediaTitle:'معرض الصور والفيديو',mediaDesc:'تُضاف صور وفيديوهات المنتجات من لوحة الإدارة.',deliveryEyebrow:'من قسنطينة إلى كل ولاية',deliveryTitle:'فرحتكم توصلنا<br><em>وين ما تكونوا</em>',deliveryText:'مقر النشاط قسنطينة، ونستقبل طلبات الاستفسار من جميع ولايات الجزائر. يتم تأكيد إمكانية التوصيل والتكلفة قبل تثبيت الطلب.',wilayas:'ولاية جزائرية',deliverySmall:'التوصيل حسب المنطقة والاتفاق المسبق',ourAddress:'عنواننا وموقعنا',addressTitle:'زورونا في NOVELTY DÉLICES',businessAddress:'حي عدل CSCEC، مسكن 1288، العمارة A3، رقم 31، علي منجلي، الخروب، ولاية قسنطينة، الجزائر.',directions:'📍 افتح GPS للوصول إلينا',directionsNote:'يفتح Google Maps ليحدد مسارك من موقعك الحالي إلى عنواننا.',contactEyebrow:'يسعدنا تواصلكم',contactTitle:'للطلب والاستفسار',contactText:'أرسلوا تفاصيل طلبكم، وسنعاود التواصل معكم لتأكيد السعر والتوفر والتوصيل.',yourName:'الاسم الكامل',phone:'رقم الهاتف',wilaya:'الولاية',daira:'الدائرة',commune:'البلدية',postalCode:'الرمز البريدي',details:'تفاصيل الطلب',sendRequest:'إرسال طلب الاستفسار',formNote:'هذا طلب استفسار أولي، ولا يُعدّ تأكيداً للحجز أو السعر.',detectLocation:'📍 تحديد موقعي تلقائياً',locationHelp:'لن نستخدم موقعك إلا بعد ضغطك على الزر وموافقتك في المتصفح.',cartTitle:'سلة الطلبات',continueOrder:'متابعة الطلب'},
fr:{tagline:'Pâtisseries, douceurs et pâtes',navHome:'Accueil',navCatalog:'Produits',navOccasions:'Occasions',navDelivery:'Livraison',navContact:'Contact',heroEyebrow:'Le goût des beaux instants',heroTitle:'La beauté du détail…<br><em>la joie de célébrer</em>',heroText:'Pâtisseries traditionnelles et modernes, douceurs et salés préparés avec soin.',explore:'Découvrir la collection',customOrder:'Commande événementielle',trust1:'Préparé avec soin',trust2:'Sur commande',trust3:'Constantine et Algérie',catalogEyebrow:'Choisissez vos envies',catalogTitle:'La collection NOVELTY',catalogDesc:'Découvrez nos catégories et composez votre sélection.',all:'Tout',traditional:'Traditionnel',modern:'Moderne',pastry:'Pâtisserie',savory:'Salé',dough:'Pâtes',occasionEyebrow:'À chaque joie son histoire',occasionTitle:'Sublimez vos fêtes<br><em>avec élégance</em>',occasionText:'Des assortiments adaptés à vos invités, votre événement et votre budget.',weddings:'Mariages',weddingsDesc:'Coffrets et assortiments raffinés.',celebrations:'Circoncision et réussite',celebrationsDesc:'Douceurs et salés pour vos célébrations.',family:'Fêtes familiales',familyDesc:'Commandes personnalisées et moments partagés.',mediaEyebrow:'De notre cuisine à vos fêtes',mediaTitle:'Galerie photos et vidéos',mediaDesc:'Les médias seront ajoutés depuis l’espace de gestion.',deliveryEyebrow:'De Constantine à chaque wilaya',deliveryTitle:'Votre fête nous rapproche<br><em>où que vous soyez</em>',deliveryText:'Activité basée à Constantine. Les demandes sont ouvertes dans toutes les wilayas. Disponibilité et frais confirmés avant validation.',wilayas:'wilayas algériennes',deliverySmall:'Livraison selon zone et accord préalable',ourAddress:'Notre adresse et localisation',addressTitle:'Rendez-nous visite chez NOVELTY DÉLICES',businessAddress:'Cité AADL CSCEC, logement 1288, bâtiment A3, n° 31, Ali Mendjeli, El Khroub, Constantine, Algérie.',directions:'📍 Itinéraire GPS vers nous',directionsNote:'Google Maps calcule votre itinéraire depuis votre position actuelle.',contactEyebrow:'Restons en contact',contactTitle:'Commande et renseignements',contactText:'Envoyez votre demande pour confirmer disponibilité, prix et livraison.',yourName:'Nom complet',phone:'Téléphone',wilaya:'Wilaya',daira:'Daïra',commune:'Commune',postalCode:'Code postal',details:'Détails de la demande',sendRequest:'Envoyer la demande',formNote:'Demande indicative, sans confirmation de réservation ni de prix.',detectLocation:'📍 Utiliser ma position GPS',locationHelp:'Votre position ne sera demandée qu’après votre clic et votre autorisation.',cartTitle:'Panier',continueOrder:'Continuer',},
en:{tagline:'Pastries, sweets & dough',navHome:'Home',navCatalog:'Products',navOccasions:'Occasions',navDelivery:'Delivery',navContact:'Contact',heroEyebrow:'A taste for your finest moments',heroTitle:'Beautiful details…<br><em>joyful occasions</em>',heroText:'Traditional and modern pastries, desserts and savory bites, carefully prepared for your special moments.',explore:'Explore the collection',customOrder:'Event orders',trust1:'Made with care',trust2:'Made to order',trust3:'Constantine & Algeria',catalogEyebrow:'Find your favorites',catalogTitle:'The NOVELTY collection',catalogDesc:'Browse our categories and choose what suits your occasion.',all:'All',traditional:'Traditional',modern:'Modern',pastry:'Pastries',savory:'Savory',dough:'Dough',occasionEyebrow:'Every celebration has a story',occasionTitle:'Make your moments<br><em>beautifully memorable</em>',occasionText:'Custom assortments for your guests, occasion and budget.',weddings:'Weddings',weddingsDesc:'Elegant boxes and assortments.',celebrations:'Celebrations',celebrationsDesc:'Sweet and savory selections for special days.',family:'Family gatherings',familyDesc:'Personalized orders for sharing.',mediaEyebrow:'From our kitchen to your table',mediaTitle:'Photo & video gallery',mediaDesc:'Product media can be added from the admin area.',deliveryEyebrow:'From Constantine to every region',deliveryTitle:'Your celebration, delivered<br><em>wherever possible</em>',deliveryText:'Based in Constantine, accepting inquiries from all Algerian wilayas. Delivery availability and fees are confirmed before order approval.',wilayas:'Algerian wilayas',deliverySmall:'Delivery by area and prior agreement',ourAddress:'Our address & location',addressTitle:'Visit NOVELTY DÉLICES',businessAddress:'AADL CSCEC district, residence 1288, building A3, no. 31, Ali Mendjeli, El Khroub, Constantine, Algeria.',directions:'📍 Get GPS directions',directionsNote:'Google Maps will guide you from your current location to our address.',contactEyebrow:'We would love to hear from you',contactTitle:'Orders & inquiries',contactText:'Send your request and we will confirm availability, pricing and delivery.',yourName:'Full name',phone:'Phone number',wilaya:'Wilaya',daira:'District',commune:'Municipality',postalCode:'Postal code',details:'Order details',sendRequest:'Send inquiry',formNote:'This is an initial inquiry, not a confirmed booking or price.',detectLocation:'📍 Use my GPS location',locationHelp:'Your location is requested only after you tap and grant browser permission.',cartTitle:'Your cart',continueOrder:'Continue'}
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
function renderProducts(cat='all'){let grid=$('#productGrid');let list=cat==='all'?products:products.filter(p=>p.category===cat);grid.innerHTML='';if(!list.length){grid.innerHTML='<div class="empty-state">لا توجد منتجات منشورة حالياً. ستظهر التشكيلة هنا بعد إضافتها من لوحة الإدارة.</div>';return}list.forEach(p=>{let card=document.createElement('article');card.className='product-card';let prices=[['قطعة',p.piece],['كغ',p.kg],['نصف جملة',p.half],['جملة',p.wholesale]].filter(x=>x[1]!==''&&x[1]!=null);card.innerHTML='<div class="product-photo">'+(p.image?'<img src="'+p.image+'" alt="">':'NOVELTY ✧ DÉLICES')+'</div><div class="product-info"><h3></h3><p></p><div class="price-lines"></div><button type="button">أضف إلى الطلب</button></div>';card.querySelector('h3').textContent=p.title;card.querySelector('p').textContent=p.description||'';card.querySelector('.price-lines').innerHTML=prices.map(x=>'<span>'+x[0]+': '+Number(x[1]).toLocaleString('fr-DZ')+' دج</span>').join('');card.querySelector('button').onclick=()=>{cart.push({title:p.title,price:prices[0]?.[1]||0});persist();renderCart();toast('أُضيف المنتج إلى قائمة الطلب')};grid.append(card)})}
function renderCart(){$('#cartCount').textContent=cart.length;$('#cartItems').innerHTML=cart.length?cart.map((x,i)=>'<div class="cart-row"><span>'+x.title+'</span><b>'+(Number(x.price)?Number(x.price).toLocaleString('fr-DZ')+' دج':'السعر عند الاستفسار')+'</b><button data-remove="'+i+'">حذف</button></div>').join(''):'<p>لم تضف أي منتج بعد.</p>';$('#cartItems').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.remove,1);persist();renderCart()})}
function renderMedia(){let g=$('#mediaGrid');if(!media.length)return;g.innerHTML='';media.forEach(m=>{let d=document.createElement('div');d.className='media-tile';d.innerHTML=m.type.startsWith('video')?'<video controls playsinline src="'+m.url+'"></video>':'<img src="'+m.url+'" alt="NOVELTY DÉLICES">';g.append(d)})}
function renderAdmin(){let el=$('#adminProductList');el.innerHTML=products.map((p,i)=>'<div class="admin-product-row"><span>'+escapeHtml(p.title)+'</span><button data-del="'+i+'">حذف</button></div>').join('');el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{products.splice(+b.dataset.del,1);persist();renderAdmin();renderProducts();toast('تم حذف المنتج من هذا الجهاز')});$('#adminMediaList').innerHTML=media.map((m,i)=>'<div class="admin-product-row"><span>'+escapeHtml(m.name)+'</span><button data-med="'+i+'">حذف</button></div>').join('');$('#adminMediaList').querySelectorAll('[data-med]').forEach(b=>b.onclick=()=>{media.splice(+b.dataset.med,1);persist();renderMedia();renderAdmin()})}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function setLanguage(v){lang=v;document.documentElement.lang=v;document.documentElement.dir=v==='ar'?'rtl':'ltr';$$('[data-i18n]').forEach(el=>{let k=el.dataset.i18n;if(translations[v][k])el.innerHTML=translations[v][k]});$('#language').value=v;updateStatLabels?.();$('.filter').forEach(b=>{let k=b.dataset.category;b.textContent=translations[v][k]||translations[v].all});}

// Protected admin session and database-backed order inbox.
const ADMIN_API='https://novelty-delices-api.irched2521.workers.dev';
let adminToken=sessionStorage.getItem('noveltyAdminToken')||'';
async function adminRequest(path,options={}){const headers={'content-type':'application/json',...(options.headers||{}),...(adminToken?{authorization:'Bearer '+adminToken}:{})};const r=await fetch(ADMIN_API+path,{...options,headers});const data=await r.json().catch(()=>({}));if(r.status===401){adminToken='';sessionStorage.removeItem('noveltyAdminToken');showAdminLogin();}if(!r.ok)throw new Error(data.error||'تعذر تنفيذ العملية');return data;}
function showAdminLogin(){const login=$('#adminLoginPanel'),work=$('#adminWorkspace');if(login)login.hidden=false;if(work)work.hidden=true;}
function showAdminWorkspace(email){$('#adminLoginPanel').hidden=true;$('#adminWorkspace').hidden=false;$('#adminSessionEmail').textContent=email||'المشرف';renderAdmin();loadAdminOrders();}
$('#adminLoginForm')?.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target),s=$('#adminLoginStatus');s.textContent='جارٍ التحقق…';try{const r=await fetch(ADMIN_API+'/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:f.get('email'),password:f.get('password')})});const d=await r.json();if(!r.ok)throw new Error(d.error||'بيانات الدخول غير صحيحة');adminToken=d.token;sessionStorage.setItem('noveltyAdminToken',adminToken);showAdminWorkspace(d.admin?.email);e.target.reset();}catch(err){s.textContent=err.message;}});
$('#adminBootstrapForm')?.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target),s=$('#adminBootstrapStatus');s.textContent='جارٍ إنشاء الحساب…';try{const r=await fetch(ADMIN_API+'/api/auth/bootstrap',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({secret:f.get('secret'),email:f.get('email'),password:f.get('password')})});const d=await r.json();if(!r.ok)throw new Error(d.error||'تعذر إنشاء الحساب');s.textContent='تم إنشاء الحساب. سجّل الدخول الآن.';e.target.reset();}catch(err){s.textContent=err.message;}});
$('#adminLogout')?.addEventListener('click',()=>{adminToken='';sessionStorage.removeItem('noveltyAdminToken');showAdminLogin();});
async function loadAdminOrders(){const box=$('#adminOrdersList');if(!box||!adminToken)return;box.textContent='جارٍ تحميل الطلبات…';try{const d=await adminRequest('/api/admin/orders');box.innerHTML=(d.items||[]).map(o=>'<article class="admin-order"><b>'+escapeHtml(o.customer_name||'')+'</b><p>'+escapeHtml(o.phone||'')+' · '+escapeHtml(o.wilaya||'')+' / '+escapeHtml(o.district||'')+' / '+escapeHtml(o.commune||'')+'</p><p>الرمز البريدي: '+escapeHtml(o.postal_code||'—')+'</p><p>'+escapeHtml(o.address||'')+'</p><small>'+escapeHtml(o.status||'')+' · '+escapeHtml(o.created_at||'')+'</small></article>').join('')||'لا توجد طلبات محفوظة بعد.';}catch(err){box.textContent=err.message;}}
$('#refreshOrders')?.addEventListener('click',loadAdminOrders);

$('#detectLocation').addEventListener('click',()=>{const status=$('#locationStatus'),btn=$('#detectLocation');if(!navigator.geolocation){status.textContent=lang==='fr'?'La géolocalisation n’est pas disponible sur cet appareil.':lang==='en'?'Geolocation is not available on this device.':'تحديد الموقع غير متاح على هذا الجهاز.';return}btn.disabled=true;status.textContent=lang==='fr'?'Recherche de votre position…':lang==='en'?'Finding your location…':'جارٍ تحديد موقعك…';navigator.geolocation.getCurrentPosition(pos=>{const lat=pos.coords.latitude.toFixed(6),lon=pos.coords.longitude.toFixed(6),coords=lat+', '+lon;$('#geoCoords').value=coords;const map=$('#mapLink');map.href='https://www.google.com/maps?q='+lat+','+lon;map.hidden=false;map.textContent=lang==='fr'?'Voir ma position sur la carte':lang==='en'?'View my location on map':'عرض موقعي على الخريطة';status.textContent=(lang==='fr'?'Position obtenue (précision ':lang==='en'?'Location found (accuracy ':'تم تحديد الموقع (دقة ')+Math.round(pos.coords.accuracy)+' m).';btn.disabled=false},err=>{status.textContent=err.code===1?(lang==='fr'?'Autorisation refusée. Vous pouvez saisir votre adresse manuellement.':lang==='en'?'Permission denied. You can enter your address manually.':'تم رفض الإذن. يمكنك إدخال العنوان يدوياً.'):(lang==='fr'?'Position introuvable. Vérifiez le GPS et réessayez.':lang==='en'?'Could not get location. Check GPS and try again.':'تعذر تحديد الموقع. تحقق من GPS ثم أعد المحاولة.');btn.disabled=false},{enableHighAccuracy:true,timeout:15000,maximumAge:60000})});
$('#wilayaSelect').addEventListener('change',renderDairas);$('#dairaSelect').addEventListener('change',renderCommunes);$('#communeSelect').addEventListener('change',fillPostalCode);$('#language').onchange=e=>{setLanguage(e.target.value);renderWilayas().then(()=>{if($('#wilayaSelect').value)renderDairas()})};$('#filters').onclick=e=>{let b=e.target.closest('[data-category]');if(!b)return;$$('.filter').forEach(x=>x.classList.toggle('active',x===b));renderProducts(b.dataset.category)};
$('#menuBtn').onclick=()=>$('#mainNav').classList.toggle('open');$$('#mainNav a').forEach(a=>a.onclick=()=>$('#mainNav').classList.remove('open'));
$('#openCart').onclick=()=>$('#cartOverlay').classList.add('open');$('#adminOpen').onclick=()=>{$('#adminOverlay').classList.add('open');if(adminToken){showAdminWorkspace($('#adminSessionEmail')?.textContent||'المشرف')}else showAdminLogin()};$$('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).classList.remove('open'));$('#cartToContact').onclick=()=>{$('#cartOverlay').classList.remove('open');location.hash='#contact';if(cart.length)$('#orderForm [name=details]').value=cart.map(x=>x.title).join('، ')};
$$('.admin-tabs button').forEach(b=>b.onclick=()=>{$$('.admin-tabs button').forEach(x=>x.classList.toggle('active',x===b));$$('.admin-panel').forEach(p=>p.classList.toggle('hidden',p.id!==b.dataset.tab))});
$('#productForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),file=f.get('image'),p={title:f.get('title'),category:f.get('category'),description:f.get('description'),piece:f.get('piece'),kg:f.get('kg'),half:f.get('half'),wholesale:f.get('wholesale'),image:''};if(file&&file.size){let r=new FileReader();r.onload=()=>{p.image=r.result;products.push(p);persist();renderProducts();renderAdmin();e.target.reset();toast('أضيف المنتج محلياً')};r.readAsDataURL(file)}else{products.push(p);persist();renderProducts();renderAdmin();e.target.reset();toast('أضيف المنتج محلياً')}};
$('#mediaUpload').onchange=e=>{[...e.target.files].forEach(file=>{let r=new FileReader();r.onload=()=>{media.push({name:file.name,type:file.type,url:r.result});persist();renderMedia();renderAdmin()};r.readAsDataURL(file)})};
$('#saveSettings').onclick=()=>{settings={whatsapp:$('#whatsappSetting').value,email:$('#emailSetting').value,delivery:$('#deliverySetting').value};localStorage.setItem('noveltySettings',JSON.stringify(settings));toast('حُفظت الإعدادات على هذا الجهاز')};
$('#orderForm').onsubmit=async e=>{
 e.preventDefault();
 const form=e.target, f=new FormData(form), submit=form.querySelector('[type="submit"]');
 const wilayaOption=$('#wilayaSelect').selectedOptions[0], dairaOption=$('#dairaSelect').selectedOptions[0], communeOption=$('#communeSelect').selectedOptions[0];
 const cartText=cart.map(x=>x.title+(Number(x.price)?' ('+x.price+' دج)':'')).join('، ');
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
 if(submit){submit.disabled=true;submit.textContent=lang==='fr'?'Enregistrement…':lang==='en'?'Saving…':'جارٍ تسجيل الطلب…'}
 const orderItems=cart.length?cart.map(x=>({name:x.title,price:Number(x.price)||0,quantity:1})):[{name:String(f.get('details')||'طلب استفسار'),price:0,quantity:1}];
 let savedToDatabase=false;
 try{
  const apiResult=await fetch('https://novelty-delices-api.irched2521.workers.dev/api/orders',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({
   customer_name:String(f.get('name')||''),phone:String(f.get('phone')||''),wilaya:wilayaOption?.textContent||'',
   district:dairaOption?.textContent||'',commune:communeOption?.textContent||'',postal_code:String(f.get('postalCode')||''),
   address:[String(f.get('details')||''),String(f.get('geoCoords')||'')].filter(Boolean).join(' | '),
   items:orderItems,total:orderItems.reduce((sum,item)=>sum+item.price,0)
  })});
  savedToDatabase=apiResult.ok;
 }catch(_){}
 if(!settings.whatsapp){
  toast(savedToDatabase?'تم تسجيل طلبكم بنجاح. رقم واتساب غير مضبوط حالياً.':'تعذر حفظ الطلب ورقم واتساب غير مضبوط؛ يرجى المحاولة لاحقاً.');
  if(submit){submit.disabled=false;submit.textContent=translations[lang].sendRequest||'إرسال طلب الاستفسار'}
  return;
 }
 const url='https://wa.me/'+String(settings.whatsapp).replace(/[^0-9]/g,'')+'?text='+encodeURIComponent(lines.join('\n'));
 toast(savedToDatabase?'تم تسجيل الطلب وإرسال تفاصيله عبر واتساب.':'تعذر تسجيل الطلب في قاعدة البيانات؛ سيتم فتح واتساب لإرسال الاستفسار فقط.');
 window.location.href=url;
 if(submit){submit.disabled=false;submit.textContent=translations[lang].sendRequest||'إرسال طلب الاستفسار'}
};
$('#year').textContent=new Date().getFullYear();renderWilayas();renderProducts();renderCart();renderMedia();if(settings.whatsapp)$('#whatsappSetting').value=settings.whatsapp;if(settings.email)$('#emailSetting').value=settings.email;if(settings.delivery)$('#deliverySetting').value=settings.delivery;

// Algeria local clock, visitor analytics and genuine PWA installation count.
const API_BASE='https://novelty-delices-api.irched2521.workers.dev';
function updateAlgeriaClock(){
 const now=new Date(),locale=lang==='fr'?'fr-DZ':lang==='en'?'en-DZ':'ar-DZ';
 const time=new Intl.DateTimeFormat(locale,{timeZone:'Africa/Algiers',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(now);
 const date=new Intl.DateTimeFormat(locale,{timeZone:'Africa/Algiers',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now);
 const t=$('#siteClockTime'),d=$('#siteClockDate');if(t)t.textContent=time;if(d)d.textContent=date;
}
updateAlgeriaClock();setInterval(updateAlgeriaClock,1000);
const statText={
 ar:{visitors:'عدد الزوار',downloads:'مرات تثبيت التطبيق',install:'تنزيل التطبيق'},
 fr:{visitors:'Visiteurs',downloads:'Téléchargements et installations',install:'Installer l’application'},
 en:{visitors:'Visitors',downloads:'App installations',install:'Install app'}
};
function updateStatLabels(){const x=statText[lang]||statText.ar;$('[data-stat="visitors"]').forEach(e=>e.textContent=x.visitors);$('[data-stat="downloads"]').forEach(e=>e.textContent=x.downloads);const b=$('#installAppBtn');if(b)b.textContent=x.install;}
async function refreshAnalytics(){
 try{const r=await fetch(API_BASE+'/api/analytics',{cache:'no-store'});if(!r.ok)return;const data=await r.json();$('#visitorCount').textContent=Number(data.total_visitors||0).toLocaleString(lang==='ar'?'ar-DZ':'en-US');$('#downloadCount').textContent=Number(data.total_downloads||0).toLocaleString(lang==='ar'?'ar-DZ':'en-US');}catch(_){}
}
async function recordVisit(){
 try{
  let visitorId=localStorage.getItem('noveltyVisitorId');
  if(!visitorId){visitorId=crypto.randomUUID();localStorage.setItem('noveltyVisitorId',visitorId);}
  if(sessionStorage.getItem('noveltyVisitRecorded'))return;
  const r=await fetch(API_BASE+'/api/analytics/visit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({visitor_id:visitorId})});
  if(r.ok)sessionStorage.setItem('noveltyVisitRecorded','1');
 }catch(_){}
}
async function recordDownload(resource){
 try{await fetch(API_BASE+'/api/analytics/download',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({resource})});await refreshAnalytics();}catch(_){}
}
let deferredInstallPrompt=null;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredInstallPrompt=event;const b=$('#installAppBtn');if(b)b.hidden=false;});
$('#installAppBtn')?.addEventListener('click',async()=>{if(!deferredInstallPrompt)return;deferredInstallPrompt.prompt();const choice=await deferredInstallPrompt.userChoice;if(choice?.outcome==='accepted')toast(lang==='fr'?'Installation lancée':lang==='en'?'Installation started':'بدأ تثبيت التطبيق');deferredInstallPrompt=null;});
window.addEventListener('appinstalled',()=>{recordDownload('pwa-install');const b=$('#installAppBtn');if(b)b.hidden=true;});
updateStatLabels();recordVisit().finally(refreshAnalytics);if(adminToken)adminRequest('/api/health').then(()=>showAdminWorkspace('المشرف')).catch(()=>showAdminLogin());

if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
