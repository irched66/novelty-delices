# إعداد بريد استعادة كلمة المرور عبر Gmail

يُرسل رمز الاستعادة من Gmail عبر Google Apps Script. لا تضع أي مفتاح سري داخل ملفات GitHub.

## إعداد Google Apps Script

1. افتح https://script.google.com/ وأنشئ مشروعاً جديداً.
2. انسخ محتوى `novelty-delices-gmail-mailer.gs` إلى ملف `Code.gs`.
3. افتح **Project Settings → Script Properties → Add script property**.
4. أضف الخاصية:
   - Property: `WEBHOOK_KEY`
   - Value: مفتاح عشوائي قوي من 32 حرفاً أو أكثر. احتفظ به سرياً.
5. اختر **Deploy → New deployment → Web app**.
6. اجعل **Execute as: Me** و **Who has access: Anyone**، ثم انشر وانسخ رابط `/exec`.

## إعداد GitHub Actions Secrets

في المستودع افتح **Settings → Secrets and variables → Actions** وأضف:

- `CLOUDFLARE_MAILER_WEBHOOK_URL`: رابط Google Apps Script المنشور وينتهي بـ `/exec` فقط، دون query string.
- `CLOUDFLARE_MAILER_WEBHOOK_KEY`: نفس القيمة تماماً الموجودة في Script Property `WEBHOOK_KEY`.
- `CLOUDFLARE_BOOTSTRAP_SECRET`: سر إعداد أول حساب، بطول 18 إلى 20 حرفاً.
- `CLOUDFLARE_SESSION_SECRET`: سر جلسات مستقل، بطول 18 إلى 20 حرفاً.
- لا تضف مفتاح ImageKit إلى GitHub Actions. يجب أن يبقى `IMAGEKIT_PRIVATE_KEY` محفوظاً كسرّ داخل Cloudflare Worker؛ يتحقق النشر من وجود اسمه فقط ولا يقرأ قيمته أو يطبعها.

لا تستخدم القيمة نفسها لـ `BOOTSTRAP_SECRET` و `SESSION_SECRET`. لا ترسل هذه القيم في المحادثات أو تضعها في الكود.

## ما يحدث عند النشر

- تُمسح بيانات المصادقة القديمة فقط: حسابات المشرفين، محاولات الدخول، ورموز الاستعادة وحدودها.
- لا تُحذف المنتجات أو الطلبات أو بيانات الزبائن أو الصور والفيديوهات أو التقييمات أو الإعدادات أو العدادات.
- بعد النشر، تعرض صفحة الإدارة إعداد الحساب الأول. البريد الوحيد المقبول هو `irched2521@gmail.com`.
- يختار المالك كلمة المرور ويعيد كتابتها للتأكيد. عند نسيانها يُرسل رمز إلى البريد الرسمي، صالح لعشر دقائق ويُستخدم مرة واحدة.
- بعد نجاح استعادة كلمة المرور، تُلغى جلسات الدخول السابقة.

## اختبار إلزامي

بعد النشر، اختبر إرسال رمز حقيقي إلى البريد الرسمي، ثم أدخل الرمز وكلمة مرور جديدة وتأكيدها. لا تعتبر الاستعادة جاهزة قبل وصول الرسالة فعلياً ونجاح تعيين كلمة المرور.
