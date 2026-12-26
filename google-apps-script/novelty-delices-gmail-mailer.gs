const ADMIN_EMAIL = 'irched2521@gmail.com';

function doGet() {
  return output_({ ok: true, service: 'NOVELTY DÉLICES MAILER' });
}

function doPost(e) {
  try {
    const expected = PropertiesService.getScriptProperties().getProperty('WEBHOOK_KEY') || '';
    const supplied = String((e && e.parameter && e.parameter.key) || '');
    if (!expected || supplied !== expected) {
      return output_({ ok: false, error: 'Unauthorized' });
    }
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const subject = String(data.subject || 'NOVELTY DÉLICES — رمز التحقق').slice(0, 180);
    const textBody = String(data.text || '').slice(0, 5000);
    const htmlBody = String(data.html || '').slice(0, 12000);
    if (!textBody) return output_({ ok: false, error: 'Missing email body' });
    GmailApp.sendEmail(ADMIN_EMAIL, subject, textBody, {
      htmlBody: htmlBody || undefined,
      name: 'NOVELTY DÉLICES'
    });
    return output_({ ok: true });
  } catch (error) {
    return output_({ ok: false, error: 'Mail delivery failed' });
  }
}

function output_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
