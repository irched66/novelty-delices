(()=>{
const $=s=>document.querySelector(s);
const launch=$('#assistantLaunch'),panel=$('#assistantPanel'),messages=$('#assistantMessages'),quick=$('#assistantQuick'),form=$('#assistantForm'),input=$('#assistantInput');
if(!launch||!panel||!messages||!form)return;
let step='start',selected=null,flavor='',quantity=0,unit='kg',lastText='';
const money=n=>Math.round(n).toLocaleString('fr-DZ')+' دج';
const products=()=>{try{return JSON.parse(localStorage.getItem('noveltyProducts')||'[]')}catch{return[]}};
const lang=()=>$('#language')?.value||'ar';
const say=(text,who='bot')=>{const p=document.createElement('p');p.className='assistant-message '+who;p.textContent=text;messages.append(p);messages.scrollTop=messages.scrollHeight};
const buttons=items=>{quick.replaceChildren();items.forEach(x=>{const b=document.createElement('button');b.type='button';b.textContent=x.label;b.onclick=()=>{quick.replaceChildren();handle(x.value)};quick.append(b)})};
const findProduct=q=>{const list=products(),s=q.toLowerCase();return list.find(p=>String(p.title||'').toLowerCase().includes(s)||s.includes(String(p.title||'').toLowerCase()))||list.find(p=>/مقرود|مقروط|makrout|makroud/i.test(s)&&/مقرود|مقروط|makrout|makroud/i.test(String(p.title||'')))};
const priceFor=(p,u)=>Number(p[u]||0);
const greet=()=>{step='product';say('مرحباً بكم في NOVELTY DÉLICES 🌸 أنا مساعدتكم الافتراضية في NOVELTY DÉLICES 🌷 أرافقكم لاختيار الحلويات ومعرفة الأسعار والكميات والنكهات والعروض. ما المنتج الذي تبحثون عنه؟');buttons(products().slice(0,5).map(p=>({label:p.title,value:p.title})).concat([{label:'المقرود',value:'المقرود'}]));};
function askProduct(q){const p=findProduct(q);if(!p){say('عذراً، لم أجد هذا الصنف ضمن المنتجات المسجلة حالياً. اكتبوا اسمه كما يظهر في المتجر، أو يمكنني توجيهكم للإدارة لإضافته.');buttons(products().slice(0,6).map(p=>({label:p.title,value:p.title})));return}selected=p;step='unit';say('وجدت الصنف: '+p.title+'. كيف تفضلون احتساب السعر؟');const opts=[];if(priceFor(p,'piece')>0)opts.push({label:'بالقطعة',value:'piece'});if(priceFor(p,'kg')>0)opts.push({label:'بالكيلوغرام',value:'kg'});if(priceFor(p,'half')>0)opts.push({label:'نصف الجملة',value:'half'});if(priceFor(p,'wholesale')>0)opts.push({label:'الجملة',value:'wholesale'});if(!opts.length){say('السعر غير مسجل بعد؛ يمكنكم إرسال استفسار للإدارة.');return}buttons(opts)}
function askFlavor(){const list=String(selected.flavors||'').split(/[,،]/).map(x=>x.trim()).filter(Boolean);if(!list.length){flavor='';step='quantity';say('ما الكمية المطلوبة؟ اكتبوا العدد أو الوزن بالكيلوغرام.');return}step='flavor';say('أي نكهة تفضلون؟');buttons(list.map(x=>({label:x,value:x})).concat([{label:'خليط من النكهات',value:'خليط'}]))}
function calc(){const p=selected;let base=quantity*priceFor(p,unit),discount=0,bonus=0;const threshold=Number(p.bulkThresholdKg)||0,pct=Number(p.bulkDiscountPercent)||0,free=Number(p.bonusKg)||0;
if(unit==='kg'&&threshold>0&&quantity>threshold){discount=base*pct/100;bonus=free}
const total=Math.max(0,base-discount);
let out='المنتج: '+p.title+'\nالنكهة: '+(flavor||'حسب المتوفر')+'\nالكمية: '+quantity+(unit==='kg'?' كغ':unit==='piece'?' قطعة':'')+'\nالسعر قبل التخفيض: '+money(base);
if(discount>0)out+='\nتخفيض الكمية ('+pct+'%): −'+money(discount);
if(bonus>0)out+='\nهدية الكمية: '+bonus+' كغ إضافية (حسب العرض المسجل)';
out+='\nالإجمالي التقديري: '+money(total)+'\n\nهل ترغَبون أن أضيف هذه التفاصيل إلى طلبكم؟';
lastText=out;step='confirm';say(out);buttons([{label:'نعم، أضفها إلى طلبي',value:'yes'},{label:'تغيير الكمية',value:'change'},{label:'منتج آخر',value:'other'}])}
function handle(v){
const val=String(v||'').trim();if(!val)return;
if(step==='product'){askProduct(val);return}
if(step==='unit'){unit=val;if(!priceFor(selected,unit)){say('هذا السعر غير متاح حالياً.');return}askFlavor();return}
if(step==='flavor'){flavor=val;step='quantity';say('كم الكمية؟ أدخلوا رقماً فقط، مثلاً 2 أو 30.');return}
if(step==='quantity'){const n=Number(val.replace(',','.'));if(!Number.isFinite(n)||n<=0||n>10000){say('يرجى إدخال كمية صحيحة أكبر من صفر.');return}quantity=n;calc();return}
if(step==='confirm'){if(val==='yes'||/نعم|yes|oui/i.test(val)){const box=$('#orderForm [name=details]');if(box)box.value=(box.value?box.value+'\n\n':'')+'طلب عبر مساعد NOVELTY:\n'+lastText;location.hash='#contact';say('تمت إضافة التفاصيل إلى نموذج الاستفسار 🌸 أكملوا الاسم والهاتف والعنوان، وسأترك للإدارة تأكيد السعر والتوفر.');step='start';buttons([{label:'استفسار جديد',value:'restart'}]);return}if(val==='change'){step='quantity';say('أدخلوا الكمية الجديدة.');return}if(val==='other'){step='product';selected=null;say('ما المنتج الآخر الذي ترغبون به؟');return}}
if(val==='restart'){greet();return}
say('أنا هنا لمساعدتكم 🌷 اكتبوا اسم الحلوى أو اختاروها من القائمة.');step='product';
}
launch.addEventListener('click',()=>{panel.hidden=false;launch.setAttribute('aria-expanded','true');if(!messages.children.length)greet();input.focus()});
$('#assistantClose')?.addEventListener('click',()=>{panel.hidden=true;launch.setAttribute('aria-expanded','false')});
form.addEventListener('submit',e=>{e.preventDefault();const v=input.value.trim();if(!v)return;say(v,'user');input.value='';handle(v)});
})();