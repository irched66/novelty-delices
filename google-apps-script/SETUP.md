# إعداد بريد مستقل لـ NOVELTY DÉLICES

هذا الربط مخصص حصراً لمشروع Google Apps Script المستقل باسم **NOVELTY DELICES MAILER**. لا تستخدم مشروع ANRSH MAGAZINE MAILER ولا تفتح إعداداته أو تعدّلها.

## 1) تأكد من المشروع الصحيح
- افتح مشروع Apps Script الذي أنشأته باسم `NOVELTY DELICES MAILER`.
- يجب أن يكون Script ID الخاص به هو المشروع المستقل الذي أنشأته لـ NOVELTY، وليس مشروع المجلة.
- افتح ملف `google-apps-script/novelty-delices-gmail-mailer.gs` في مستودع NOVELTY وانسخ محتواه كاملاً إلى ملف `Code.gs` في مشروع NOVELTY المستقل.
- يتضمن الكود `doGet()` لفحص الخدمة و`doPost(e)` لاستقبال طلبات Worker. يرسل البريد إلى `irched2521@gmail.com` فقط.

## 2) إعداد المفتاح في مشروع NOVELTY المستقل
في Apps Script:
1. افتح **Project Settings / Paramètres du projet**.
2. ضمن **Script Properties / Propriétés du script** أضف الخاصية `WEBHOOK_KEY`.
3. اجعل قيمتها مفتاحاً عشوائياً قوياً، واحتفظ بها سراً. لا ترسلها في المحادثة ولا تضعها في GitHub أو داخل الكود.

## 3) نشر Web App
1. اضغط **Deploy / Déployer → New deployment / Nouveau déploiement**.
2. اختر **Web app / Application Web**.
3. **Execute as / Exécuter en tant que:** Me / Moi.
4. **Who has access / Qui a accès:** Anyone / Tout le monde.
5. اضغط **Deploy / Déployer** وامنح الصلاحيات المطلوبة.
6. انسخ رابط Web App المنشور الذي ينتهي بـ `/exec`. لا تستخدم رابط المحرر ولا رابط اختبار `/dev`.
7. عند كل تعديل للكود، أنشئ إصدار نشر جديداً من **Manage deployments / Gérer les déploiements** حتى يعمل آخر كود.

## 4) ربط NOVELTY بـ Cloudflare عبر GitHub Secrets
في مستودع `irched66/novelty-delices` فقط:
**Settings → Secrets and variables → Actions**

اضبط السرّين التاليين بقيم مشروع NOVELTY DELICES MAILER المستقل:
- `CLOUDFLARE_MAILER_WEBHOOK_URL`: رابط Web App المنشور وينتهي بـ `/exec`.
- `CLOUDFLARE_MAILER_WEBHOOK_KEY`: نفس قيمة `WEBHOOK_KEY` من Script Properties في مشروع NOVELTY المستقل.

لا تغيّر أي إعداد أو سرّ أو نشر في مستودع أو مشروع ANRSH MAGAZINE.

## 5) اختبار الخدمة قبل طلب رمز الاستعادة
- افتح رابط `/exec` في المتصفح. يجب أن يعرض JSON يتضمن `"ok":true` و`"service":"NOVELTY DÉLICES MAILER"`.
- هذا الفحص يثبت أن إصدار Web App منشور ويحتوي `doGet`، لكنه لا يثبت وحده تسليم رسالة.
- بعد ضبط السرّين في مستودع NOVELTY، شغّل نشر Worker الخاص بـ NOVELTY فقط، ثم اختبر طلب الاستعادة مرة واحدة وتحقق من وصول البريد.

## سياسة الاستعادة
- البريد الإداري الوحيد: `irched2521@gmail.com`.
- رمز من 6 أرقام، صالح 10 دقائق ولمرة واحدة.
- كلمة المرور يختار المستخدم طولها بحرية؛ لا يوجد حد أدنى أو أقصى مفروض، مع ضرورة اختيار كلمة مرور يصعب تخمينها.
- لا تحذف بيانات المتجر ولا تعِد تهيئة D1.
