// A stand-in for Google Apps Script and for WhatsApp's service, so that the real sender code can be tried without sending.
const vm = require('node:vm'), { postmanCode } = require('../src/postman.js');
/** Gives { ask(body), mails, whats, cache }. `set` are the script properties, `quota` the mails left today. */
function google(key, { set: given = {}, quota = 100, fail = () => '' } = {}) {
  const set = { ...given }, mails = [], whats = [], calls = [], cache = new Map(), media = new Map(); let left = quota;
  const say = (code, o) => ({ getResponseCode: () => code, getContentText: () => JSON.stringify(o) });
  const world = {
    PropertiesService: { getScriptProperties: () => {
      const room = o => { for (const [k, v] of Object.entries(o)) if (typeof v !== 'string' || v.length + k.length > 9000) throw Error('Argument too large: value'); if (Object.entries({ ...set, ...o }).reduce((n, [k, v]) => n + k.length + v.length, 0) > 5e5) throw Error('You have exceeded the property storage quota.'); };
      return { getProperties: () => ({ ...set }), getProperty: k => set[k] ?? null, setProperty: (k, v) => { room({ [k]: v }); set[k] = v; }, setProperties: o => { room(o); Object.assign(set, o); }, deleteProperty: k => { delete set[k]; } };
    } },
    CacheService: { getScriptCache: () => ({ get: k => cache.get(k) || null, put: (k, v, s) => { if (s > 21600) throw Error('cache time'); cache.set(k, v); } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: t => ({ setMimeType: () => t }) },
    Utilities: { base64Decode: t => { if (!/^[A-Za-z0-9+/]*={0,2}$/.test(t) || t.length % 4) throw Error('Could not decode string.'); return Buffer.from(t, 'base64'); }, newBlob: (data, type, name) => ({ data, type, name }) },
    MailApp: { getRemainingDailyQuota: () => left, sendEmail: m => { const e = fail(m.to); if (e) throw Error(e); if (!left) throw Error('Service invoked too many times for one day: email.'); left--; mails.push(m); } },
    UrlFetchApp: { fetch: (url, o) => {
      calls.push(url); const m = /^https:\/\/graph\.facebook\.com\/v\d+\.0\/(\d+)\/(media|messages)$/.exec(url); if (!m || o.method !== 'post') return say(404, { error: { message: 'Unknown path' } });
      if (o.headers.Authorization !== 'Bearer good' || !o.muteHttpExceptions) return say(401, { error: { message: 'Invalid OAuth access token' } });
      if (m[2] === 'media') { if (o.payload.messaging_product !== 'whatsapp' || o.payload.file.type !== 'image/png' || o.contentType) return say(400, { error: { message: 'media' } }); const id = String(1000 + media.size); media.set(id, o.payload.file); return say(200, { id }); }
      const b = JSON.parse(o.payload), [h, t] = b.template.components; if (o.contentType !== 'application/json' || b.messaging_product !== 'whatsapp' || b.type !== 'template' || !b.template.language.code || !media.has(h.parameters[0].image.id) || !t.parameters[0].text || /[\n\t]/.test(t.parameters[0].text)) return say(400, { error: { message: 'template' } });
      const e = fail(b.to); if (e) return say(400, { error: { message: e } }); whats.push({ to: b.to, name: t.parameters[0].text, template: b.template.name, picture: media.get(h.parameters[0].image.id).data }); return say(200, { messages: [{ id: 'wamid.x' }] });
    } }
  };
  vm.createContext(world); vm.runInContext(postmanCode(key), world);
  return { ask: body => JSON.parse(world.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } })), mails, whats, calls, cache, set };
}
module.exports = google;
