(()=>{const $=s=>document.querySelector(s),form=$('#eventPlanner');if(!form)return;const copy={ar:{eyebrow:'مصمم مناسبات NOVELTY',title:'خطّطوا فرحتكم<br><em>بخطوات بسيطة</em>',intro:'اختاروا المناسبة وعدد الضيوف والميزانية، وسنجهّز لكم تصوراً أولياً يمكن إرساله مباشرة للاستفسار.',eventLabel:'نوع المناسبة',guestsLabel:'عدد الضيوف',budgetLabel:'الميزانية الإجمالية (دج)',typeLabel:'نوع التشكيلة',styleLabel:'الطابع المفضل',nav:'مصمم المناسبات',wedding:'عرس',engagement:'خطوبة',henna:'حنة',circumcision:'ختان',graduation:'تخرج',family:'لمة عائلية',sweet:'حلويات فقط',mixed:'حلويات ومملحات',boxes:'علب فردية للضيوف',classic:'تقليدي جزائري',modern:'عصري أنيق',luxury:'فاخر للمناسبات',hint:'أدخلوا عدد الضيوف والميزانية لنقترح تصوراً أولياً. الأسعار والتوفر يؤكدان بعد التواصل.',result:'تصور أولي: {guests} ضيفاً · نحو {low} إلى {high} قطعة صغيرة كدليل تخطيطي، قبل تأكيد التشكيلة والكمية. ميزانيتكم التقريبية للفرد: {per} دج.',button:'استخدم هذا التصور في طلب الاستفسار',details:'مصمم المناسبات: {event}؛ عدد الضيوف: {guests}؛ الميزانية الإجمالية: {budget} دج؛ الاختيار: {type}؛ الذوق: {style}؛ التصور الإرشادي: {low}-{high} قطعة تقريباً. يرجى اقتراح تشكيلة وسعر نهائي.'},fr:{eyebrow:'Créateur d’événements NOVELTY',title:'Imaginez votre fête<br><em>en quelques étapes</em>',intro:'Choisissez votre événement, vos invités et votre budget pour préparer une première demande personnalisée.',eventLabel:'Type d’événement',guestsLabel:'Nombre d’invités',budgetLabel:'Budget total (DA)',typeLabel:'Composition souhaitée',styleLabel:'Style préféré',nav:'Planificateur',wedding:'Mariage',engagement:'Fiançailles',henna:'Henné',circumcision:'Circoncision',graduation:'Remise de diplôme',family:'Fête familiale',sweet:'Sucré uniquement',mixed:'Sucré et salé',boxes:'Coffrets individuels',classic:'Tradition algérienne',modern:'Moderne élégant',luxury:'Finition prestige',hint:'Indiquez le nombre d’invités et le budget pour obtenir une première idée. Prix et disponibilité seront confirmés ensuite.',result:'Première estimation : {guests} invités · environ {low} à {high} petites pièces à titre indicatif. Budget moyen par personne : {per} DA.',button:'Ajouter cette idée à ma demande',details:'Planificateur : {event} ; invités : {guests} ; budget total : {budget} DA ; sélection : {type} ; style : {style} ; quantité indicative : {low}-{high} pièces. Merci de proposer assortiment et prix final.'},en:{eyebrow:'NOVELTY event planner',title:'Plan your celebration<br><em>in a few simple steps</em>',intro:'Choose the occasion, guest count and budget to prepare a first tailored inquiry.',eventLabel:'Occasion',guestsLabel:'Number of guests',budgetLabel:'Total budget (DZD)',typeLabel:'Selection type',styleLabel:'Preferred style',nav:'Event planner',wedding:'Wedding',engagement:'Engagement',henna:'Henna',circumcision:'Circumcision',graduation:'Graduation',family:'Family gathering',sweet:'Sweets only',mixed:'Sweet and savory',boxes:'Individual guest boxes',classic:'Algerian traditional',modern:'Modern elegant',luxury:'Premium celebration',hint:'Enter guest count and budget for a first planning idea. Final prices and availability are confirmed with the shop.',result:'First planning idea: {guests} guests · around {low}–{high} small pieces as a guide, subject to confirmation. Approximate budget per guest: {per} DZD.',button:'Add this idea to my inquiry',details:'Event planner: {event}; guests: {guests}; total budget: {budget} DZD; selection: {type}; style: {style}; indicative quantity: about {low}-{high} pieces. Please suggest an assortment and final quote.'}};let lang=$('#language')?.value||'ar';const labels=()=>{const t=copy[lang];form.querySelectorAll('[data-plan-key]').forEach(el=>{const k=el.dataset.planKey;if(t[k]){if(k==='title')el.innerHTML=t[k];else el.textContent=t[k]}});$('#plannerHint').textContent=t.hint;$('#plannerSubmit').textContent=t.button;form.querySelectorAll('option[data-key]').forEach(o=>{if(t[o.dataset.key])o.textContent=t[o.dataset.key]});const nav=$('[data-plan-nav]');if(nav)nav.textContent=t.nav};const calculate=()=>{const t=copy[lang],guests=Math.max(1,Math.min(2000,Number($('#planGuests').value)||1)),budget=Math.max(0,Number($('#planBudget').value)||0),low=guests*3,high=guests*5,per=Math.round(budget/guests);$('#plannerResult').textContent=t.result.replace('{guests}',guests.toLocaleString()).replace('{low}',low.toLocaleString()).replace('{high}',high.toLocaleString()).replace('{per}',per.toLocaleString());return{guests,budget,low,high}};$('#planGuests').addEventListener('input',calculate);$('#planBudget').addEventListener('input',calculate);form.addEventListener('submit',e=>{e.preventDefault();const n=calculate(),t=copy[lang],event=$('#planEvent').selectedOptions[0].textContent,type=$('#planType').selectedOptions[0].textContent,style=$('#planStyle').selectedOptions[0].textContent;$('#orderForm [name=details]').value=t.details.replace('{event}',event).replace('{guests}',n.guests.toLocaleString()).replace('{budget}',n.budget.toLocaleString()).replace('{type}',type).replace('{style}',style).replace('{low}',n.low.toLocaleString()).replace('{high}',n.high.toLocaleString());location.hash='#contact';$('#orderForm [name=details]').focus()});$('#language')?.addEventListener('change',e=>{lang=e.target.value;labels();calculate()});labels();calculate()})();

/* NOVELTY BOX — live product pricing and event-budget assistant. */
(()=>{
 const $=s=>document.querySelector(s);
 const productSelect=$('#boxProduct'),typeSelect=$('#boxPriceType'),unitsInput=$('#boxUnits'),boxesInput=$('#boxCount');
 const selection=$('#boxSelection'),totalNode=$('#boxTotal'),hint=$('#boxUnitHint'),addButton=$('#boxAdd');
 if(!productSelect||!window.NOVELTY_API)return;
 const typeLabels={piece:'بالقطعة',kg:'بالكيلوغرام',half_wholesale:'نصف الجملة',wholesale:'الجملة'};
 let products=[],lines=[];
 const money=n=>Number(n||0).toLocaleString('fr-DZ',{maximumFractionDigits:2})+' دج';
 const selectedProduct=()=>products.find(p=>p.id===productSelect.value);
 function updateTypes(){
  const p=selectedProduct(),previous=typeSelect.value;
  typeSelect.replaceChildren();
  const available=[['piece',p?.piece],['kg',p?.kg],['half_wholesale',p?.half_wholesale],['wholesale',p?.wholesale]].filter(([,v])=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=0);
  available.forEach(([key,value])=>{const o=document.createElement('option');o.value=key;o.textContent=typeLabels[key]+' — '+money(value);typeSelect.append(o)});
  if(!available.length){const o=document.createElement('option');o.value='';o.textContent='السعر عند الاستفسار';typeSelect.append(o);addButton.disabled=true;hint.textContent='هذا المنتج يتطلب تأكيد السعر من الإدارة.';return}
  addButton.disabled=false;
  if(available.some(x=>x[0]===previous))typeSelect.value=previous;
  const isKg=typeSelect.value==='kg';unitsInput.step=isKg?'0.25':'1';unitsInput.min=isKg?'0.25':'1';unitsInput.value=isKg?'0.5':'6';
  hint.textContent=isKg?'أدخل الوزن بالكيلوغرام لكل علبة.':'أدخل عدد القطع أو وحدات البيع لكل علبة.';
 }
 function render(){
  selection.replaceChildren();
  if(!lines.length){const p=document.createElement('p');p.textContent='لم تضف أي منتجات إلى علبتك بعد.';selection.append(p)}
  lines.forEach((line,index)=>{
   const row=document.createElement('div');row.className='box-selection-row';
   const label=document.createElement('span');label.textContent=line.title+' — '+line.perBox+' '+(line.type==='kg'?'كغ':'وحدة')+' × '+line.boxes+' علبة';
   const amount=document.createElement('strong');amount.textContent=money(line.price*line.quantity);
   const remove=document.createElement('button');remove.type='button';remove.textContent='حذف';remove.setAttribute('aria-label','حذف '+line.title);remove.onclick=()=>{lines.splice(index,1);render()};
   row.append(label,amount,remove);selection.append(row);
  });
  const total=lines.reduce((sum,x)=>sum+x.price*x.quantity,0);totalNode.textContent=money(total);
  const budget=Number($('#planBudget')?.value||0);
  if(budget>0&&total>budget)totalNode.dataset.budget='over';else delete totalNode.dataset.budget;
 }
 productSelect.addEventListener('change',updateTypes);
 typeSelect.addEventListener('change',()=>{const kg=typeSelect.value==='kg';unitsInput.step=kg?'0.25':'1';unitsInput.min=kg?'0.25':'1';unitsInput.value=kg?'0.5':'6';hint.textContent=kg?'أدخل الوزن بالكيلوغرام لكل علبة.':'أدخل عدد القطع أو وحدات البيع لكل علبة.'});
 $('#planGuests')?.addEventListener('change',()=>{if(!boxesInput.dataset.edited)boxesInput.value=$('#planGuests').value||1});
 boxesInput.addEventListener('input',()=>{boxesInput.dataset.edited='1'});
 $('#planBudget')?.addEventListener('input',render);
 addButton.addEventListener('click',()=>{
  const p=selectedProduct(),type=typeSelect.value,perBox=Number(unitsInput.value),boxes=Number(boxesInput.value),price=Number(p?.[type]);
  if(!p||!type||!Number.isFinite(price)||!Number.isFinite(perBox)||perBox<=0||!Number.isFinite(boxes)||boxes<1){hint.textContent='تحقق من المنتج والسعر والكمية وعدد العلب.';return}
  if(type!=='kg'&&(!Number.isInteger(perBox)||!Number.isInteger(boxes))){hint.textContent='عدد القطع والعلب يجب أن يكون أعداداً صحيحة.';return}
  const quantity=perBox*boxes;
  lines.push({id:p.id,title:p.name_ar||p.title||'منتج NOVELTY',type,price,perBox,boxes,quantity});
  window.NOVELTY_ADD_TO_CART?.({product_id:p.id,title:p.name_ar||p.title||'منتج NOVELTY',price,price_key:type,priceType:typeLabels[type],quantity});
  render();hint.textContent='أضيف المنتج إلى علبة NOVELTY وسلة الطلب بنجاح.';
 });
 (async()=>{
  try{
   const data=await window.NOVELTY_API.request('/api/products');
   products=(data.items||[]).map(p=>({...p,title:p.name_ar||p.name_fr||p.name_en||'NOVELTY'}));
   productSelect.replaceChildren();
   if(!products.length){const o=document.createElement('option');o.value='';o.textContent='لا توجد منتجات منشورة حالياً';productSelect.append(o);addButton.disabled=true;return}
   const first=document.createElement('option');first.value='';first.textContent='اختر منتجاً';productSelect.append(first);
   products.forEach(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=p.title;productSelect.append(o)});
   productSelect.value=products[0].id;updateTypes();
  }catch(error){productSelect.replaceChildren();const o=document.createElement('option');o.textContent='تعذر تحميل الأسعار — حاول تحديث الصفحة';productSelect.append(o);addButton.disabled=true;hint.textContent=error.message||'تعذر تحميل المنتجات.'}
 })();
})();
