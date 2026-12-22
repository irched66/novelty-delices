// Keep a single install control in the top header, even if an older cached page had duplicates.
const installCandidates=[...document.querySelectorAll('.install-app-btn, #installApp')];
const installButton=installCandidates.find(button=>button.closest('.head-actions'))||installCandidates[0]||null;
for(const button of installCandidates){if(button!==installButton)button.remove();}
if(installButton){installButton.id='installApp';installButton.classList.add('install-app-btn');}
let installPrompt=null;
const installMessages={
 ar:{installed:'التثبيت المباشر غير متاح الآن. افتح قائمة Chrome ⋮ ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',done:'اتبع التعليمات الظاهرة على الشاشة لإكمال التثبيت.'},
 fr:{installed:'L’installation directe n’est pas disponible. Dans Chrome, ouvrez ⋮ puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».',done:'Suivez les instructions affichées pour terminer l’installation.'},
 en:{installed:'Direct installation is unavailable. In Chrome, open ⋮ then choose “Install app” or “Add to Home screen”.',done:'Follow the on-screen instructions to finish installation.'}
};
function installLanguage(){return document.documentElement.lang||'ar'}
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();installPrompt=event;
 if(installButton)installButton.hidden=false;
});
window.addEventListener('appinstalled',()=>{
 installPrompt=null;
 fetch('https://novelty-delices-api.irched2521.workers.dev/api/analytics/download',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({resource:'pwa-install'})}).catch(()=>{});
 if(installButton){const lang=installLanguage();installButton.textContent=lang==='fr'?'Application installée':lang==='en'?'App installed':'تم تثبيت التطبيق';installButton.disabled=true;}
});
if(installButton)installButton.addEventListener('click',async()=>{
 const lang=installLanguage();
 if(!installPrompt){alert(installMessages[lang]?.installed||installMessages.ar.installed);return}
 const prompt=installPrompt;installPrompt=null;await prompt.prompt();
});
