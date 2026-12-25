# إعداد بريد استعادة كلمة المرور عبر Gmail

تم الاستغناء عن Resend. الإرسال سيكون من حساب Gmail عبر Google Apps Script.

1. افتح https://script.google.com/ وأنشئ مشروعاً جديداً.
2. انسخ ملف `novelty-delices-gmail-mailer.gs` إلى `Code.gs`.
3. غيّر `WEBHOOK_KEY` إلى قيمة سرية عشوائية طويلة (32 حرفاً على الأقل). لا تنشرها في GitHub.
4. اختر Deploy ثم New deployment ثم Web app. التنفيذ باسمك، والوصول Anyone.
5. انسخ رابط النشر وأضف إليه `?key=نفس_القيمة_السرية`.
6. في GitHub > Settings > Secrets and variables > Actions أنشئ سراً باسم `CLOUDFLARE_MAILER_WEBHOOK_URL` وضع الرابط الكامل.
7. شغّل Workflow النشر بعد ذلك.

السكريبت يرسل حصراً إلى البريد الإداري الثابت `irched2521@gmail.com`. رمز التحقق صالح 10 دقائق ويستعمل مرة واحدة. لا تشارك رابط Web App أو المفتاح.
