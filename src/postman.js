/*
 * The program that sends to everybody. It does not run here: the person puts it in their own Google
 * account (script.google.com), and it sends from their own Gmail, or through WhatsApp's official service.
 * كود يضعه صاحب الجدول في حسابه على Google، فيرسل من بريده هو. لا يمر شيء بخادم لنا، لأنه لا خادم لنا.
 */
(function (root) {
  'use strict';
  const CODE = String.raw`// Myline: sends one message at a time from your own Google account, and keeps the months that your team shares.
// Only a page that knows this key can use it. Do not share it: invite people from the page, and each gets a key of their own.
const KEY = '@KEY@', VERSION = 2;

// For WhatsApp only: Project Settings > Script properties > WA_TOKEN, WA_PHONE_ID, WA_TEMPLATE (and WA_LANG if it is not ar)
const GRAPH = 'https://graph.facebook.com/v25.0/';

function doPost(e) {
  let m;
  try { m = JSON.parse(e.postData.contents); } catch (x) { return answer({ error: 'bad' }); }
  const store = PropertiesService.getScriptProperties(), set = store.getProperties();
  if (!m || typeof m.key !== 'string' || !/^[\w-]{16,64}$/.test(m.key)) return answer({ error: 'key' });
  const admin = m.key === KEY, name = admin ? '' : set['m_' + m.key];
  if (!admin && !name) return answer({ error: 'key' });
  if (m.how === 'hello') return answer({ ok: true, v: VERSION, admin: admin, name: name, mail: MailApp.getRemainingDailyQuota(), wa: Boolean(set.WA_TOKEN && set.WA_PHONE_ID && set.WA_TEMPLATE) });
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    if (Object.prototype.hasOwnProperty.call(TEAM, m.how)) return answer(TEAM[m.how](m, admin, store));
    // The same message to the same person goes once in six hours, even if the page asks again
    const sent = CacheService.getScriptCache();
    if (sent.get(m.id)) return answer({ ok: true, again: true });
    const picture = Utilities.newBlob(Utilities.base64Decode(m.picture), 'image/png', 'card.png');
    if (m.how === 'mail') byMail(m, picture); else if (m.how === 'wa') byWhatsApp(m, picture, set); else throw Error('bad');
    sent.put(m.id, '1', 21600);
    return answer({ ok: true });
  } catch (x) { return answer({ error: String(x && x.message || x).slice(0, 300) }); }
  finally { lock.releaseLock(); }
}

// The team. m_ is a person, b_ says which months there are, d_ is a month in pieces of 8000 letters.
const only = admin => { if (!admin) throw Error('admin'); }, idOf = m => { if (!/^[\w-]{6,40}$/.test(m.id || '')) throw Error('bad'); return m.id; };
const TEAM = {
  team: (m, admin, store) => { only(admin); const all = store.getProperties(); return { ok: true, team: Object.keys(all).filter(k => k.indexOf('m_') === 0).map(k => ({ name: all[k], id: k.slice(-6) })) }; },
  invite: (m, admin, store) => {
    only(admin); const name = String(m.name || '').trim().slice(0, 40); if (!name || !/^[\w-]{24,64}$/.test(m.member || '') || m.member === KEY) throw Error('bad');
    if (Object.keys(store.getProperties()).filter(k => k.indexOf('m_') === 0).length >= 50) throw Error('full'); store.setProperty('m_' + m.member, name); return { ok: true };
  },
  remove: (m, admin, store) => { only(admin); const k = Object.keys(store.getProperties()).filter(k => k.indexOf('m_') === 0 && k.slice(-6) === m.id); k.forEach(x => store.deleteProperty(x)); return { ok: true, gone: k.length }; },
  months: (m, admin, store) => { const all = store.getProperties(); return { ok: true, months: Object.keys(all).filter(k => k.indexOf('b_') === 0).map(k => JSON.parse(all[k])) }; },
  get: (m, admin, store) => { const all = store.getProperties(), b = all['b_' + idOf(m)]; if (!b) return { error: 'gone' }; const o = JSON.parse(b); let t = ''; for (let i = 0; i < o.n; i++) t += all['d_' + m.id + '_' + i]; return { ok: true, rev: o.rev, data: t }; },
  put: (m, admin, store) => {
    const all = store.getProperties(), id = idOf(m), was = all['b_' + id] ? JSON.parse(all['b_' + id]) : null; if ((was ? was.rev : 0) !== m.rev) return { error: was ? 'old' : 'gone' };
    if (typeof m.data !== 'string' || !/^[gj][A-Za-z0-9+\/=]+$/.test(m.data) || !/^\d{4}-\d\d$/.test(m.month || '')) throw Error('bad'); if (m.data.length > 300000) throw Error('big');
    const out = {}; let n = 0; for (let i = 0; i < m.data.length; i += 8000) out['d_' + id + '_' + n++] = m.data.slice(i, i + 8000);
    out['b_' + id] = JSON.stringify({ id: id, month: m.month, rev: m.rev + 1, n: n }); store.setProperties(out); for (let i = n; was && i < was.n; i++) store.deleteProperty('d_' + id + '_' + i); return { ok: true, rev: m.rev + 1 };
  },
  drop: (m, admin, store) => { only(admin); const b = store.getProperty('b_' + idOf(m)); if (b) { for (let i = 0; i < JSON.parse(b).n; i++) store.deleteProperty('d_' + m.id + '_' + i); store.deleteProperty('b_' + m.id); } return { ok: true }; }
};

function byMail(m, picture) {
  if (!/^[^\s@,;<>"]+@[^\s@,;<>"]+$/.test(m.to)) throw Error('address');
  const safe = m.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
  MailApp.sendEmail({ to: m.to, subject: m.subject, body: m.text, inlineImages: { card: picture },
    htmlBody: '<div dir="auto" style="font-size:16px;line-height:1.6">' + safe + '</div><p><img src="cid:card" alt="" width="390" style="max-width:100%"></p>' });
}

function byWhatsApp(m, picture, set) {
  if (!/^\d{9,15}$/.test(m.to)) throw Error('address');
  const headers = { Authorization: 'Bearer ' + set.WA_TOKEN }, at = GRAPH + set.WA_PHONE_ID;
  const media = call(at + '/media', { method: 'post', headers: headers, payload: { messaging_product: 'whatsapp', type: 'image/png', file: picture } });
  call(at + '/messages', { method: 'post', headers: headers, contentType: 'application/json', payload: JSON.stringify({
    messaging_product: 'whatsapp', recipient_type: 'individual', to: m.to, type: 'template',
    template: { name: set.WA_TEMPLATE, language: { code: set.WA_LANG || 'ar' }, components: [
      { type: 'header', parameters: [{ type: 'image', image: { id: media.id } }] },
      { type: 'body', parameters: [{ type: 'text', text: m.name }] }] } }) });
}

function call(url, options) {
  options.muteHttpExceptions = true;
  const r = UrlFetchApp.fetch(url, options); let b = {};
  try { b = JSON.parse(r.getContentText()); } catch (x) { /* not JSON: the number below says enough */ }
  if (r.getResponseCode() >= 300 || b.error) throw Error(b.error && b.error.message || 'HTTP ' + r.getResponseCode());
  return b;
}

function answer(a) { return ContentService.createTextOutput(JSON.stringify(a)).setMimeType(ContentService.MimeType.JSON); }
`;
  const postmanCode = key => { if (!/^[\w-]{16,}$/.test(key)) throw Error('key'); return CODE.replace('@KEY@', key); };
  /** What WhatsApp has to approve once. {{1}} is the person's name, and the picture goes above it. */
  const TEMPLATE = 'مرحبًا {{1}}، هذه نسختك الخاصة. إن وجدت فيها خطأ، فردّ على هذه الرسالة.';
  const LINK = /^https:\/\/script\.google\.com\/(?:a\/macros\/[\w.-]+|macros)\/s\/[\w-]{20,}\/exec$/;
  /** The pasted link, with or without the key after #, to { url, key } or null. */
  function readLink(text, key) { const [url, k] = String(text).trim().split('#'); return LINK.test(url) && /^[\w-]{16,}$/.test(k || key || '') ? { url, key: k || key } : null; }

  const api = { postmanCode, TEMPLATE, readLink, SENDER_LINK: LINK };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
