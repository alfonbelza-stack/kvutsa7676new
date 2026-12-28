/* להוסיף לפרויקט שער ההעלאה. בתוך doPost, אחרי JSON.parse (נניח למשתנה data):
     data = prepareTicket_(data);      // לפני בדיקת הסוד
     ...בדיקת הסוד הקיימת...
     var extra = mailExtra_(data); if (extra) return extra;
*/
var GW_SECRET_PROP = 'UPLOAD_GATEWAY_SECRET'; // שם מאפיין הסוד בשער

function prepareTicket_(req) {
  if (req.action !== 'ticketUpload') return req;
  var secret = PropertiesService.getScriptProperties().getProperty(GW_SECRET_PROP);
  var sig = Utilities.base64Encode(Utilities.computeHmacSha256Signature(req.data + '|' + req.exp, secret, Utilities.Charset.UTF_8));
  if (sig !== req.sig || Date.now() > req.exp) throw new Error('כרטיס העלאה לא תקף');
  var d = JSON.parse(req.data);
  if (d.action !== 'upload') throw new Error('פעולה לא מורשית');
  d.base64 = req.base64;
  d.secret = secret;
  return d;
}

function mailExtra_(d) {
  if (d.action !== 'sendMail' && d.action !== 'createDraft') return null;
  var toBlob = function (f) { return Utilities.newBlob(Utilities.base64Decode(f.base64), f.type, f.name); };
  var o = { htmlBody: d.htmlBody, attachments: (d.attachments || []).map(toBlob), inlineImages: {} };
  if (d.name) o.name = d.name;
  (d.inlineImages || []).forEach(function (f) { o.inlineImages[f.cid] = toBlob(f); });
  var result = { success: true };
  if (d.action === 'sendMail') {
    GmailApp.sendEmail(d.to, d.subject, d.body || '', o);
  } else {
    var draft = null;
    if (d.draftId) { try { draft = GmailApp.getDraft(d.draftId).update(d.to, d.subject, d.body || '', o); } catch (e) {} }
    result.draftId = (draft || GmailApp.createDraft(d.to, d.subject, d.body || '', o)).getId();
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
