/*
 * One locked message for a group: each person opens only their own row, with their own code.
 * An experiment. It has not been reviewed by a security expert, so do not put real grades in it.
 * رسالة واحدة مقفلة للمجموعة. تجربة لم يراجعها خبير أمان بعد.
 *
 * How it works
 *   secret  the sender's own words, stretched once (PBKDF2, 600,000 rounds)
 *   code    10 letters for each person: HMAC(stretched secret, name). The same every week.
 *   row     AES-GCM with a key made from the code and the salt of this message (PBKDF2, 200,000 rounds)
 *   message 2.<title and headings>.<salt>.<locked rows, one after another>
 *
 * Rows are filled up to one length and mixed, so the message does not show who has the longest row,
 * or who is first when the table was sorted by grade. It does show the title, the headings and how many rows there are.
 */
(function (root) {
  'use strict';
  const { names } = root.TD || require('./table.js');
  const enc = new TextEncoder(), dec = new TextDecoder(), ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', IV = new Uint8Array(12);   // every key is used once, so the IV can stay at zero
  const b64 = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const tidy = s => String(s).normalize('NFC').replace(/\s+/g, ' ').trim();
  const plain = code => code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const pretty = code => code.slice(0, 5) + '-' + code.slice(5);

  const stretch = async (text, salt, rounds) => crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: rounds, hash: 'SHA-256' }, await crypto.subtle.importKey('raw', enc.encode(text), 'PBKDF2', false, ['deriveBits']), 256);
  async function maker(secret) {   // gives a function from a name to its code
    const key = await crypto.subtle.importKey('raw', await stretch(tidy(secret), enc.encode('Myline codes 2'), 600000), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return async name => { const h = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(tidy(name)))); let s = ''; for (let i = 0; s.length < 10; i++) if (h[i] < 248) s += ALPHABET[h[i] % 31]; return s; };   // 248 = 8 × 31, so every letter is as likely as the next
  }
  const keyFor = async (code, salt) => crypto.subtle.importKey('raw', await stretch(plain(code), salt, 200000), 'AES-GCM', false, ['encrypt', 'decrypt']);

  async function lock(rows, col, secret, title, step = () => {}) {
    const salt = crypto.getRandomValues(new Uint8Array(12)), codeOf = await maker(secret), codes = [], texts = names(rows, col).map(n => ({ name: n.name, bytes: enc.encode(rows[n.i + 1].join('\t')) }));
    const size = Math.max(...texts.map(t => t.bytes.length)) + 1, locked = [];
    for (const [i, t] of texts.entries()) {
      const code = await codeOf(t.name), full = new Uint8Array(size); full.set(t.bytes); full[t.bytes.length] = 0x80;   // the row, one mark, then zeros
      codes.push({ name: t.name, code: pretty(code) });
      locked.push(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: IV }, await keyFor(code, salt), full))); step(i + 1, texts.length);
    }
    for (let i = locked.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [locked[i], locked[j]] = [locked[j], locked[i]]; }
    const all = new Uint8Array(locked.length * (size + 16)); locked.forEach((l, i) => all.set(l, i * (size + 16)));
    return { codes, token: ['2', b64(enc.encode(JSON.stringify([title, col, rows[0], size + 16]))), b64(salt), b64(all)].join('.') };
  }

  const about = token => { const p = token.split('.'); if (p[0] !== '2' || p.length !== 4) return null; try { const [title, col, head, size] = JSON.parse(dec.decode(un64(p[1]))); return { title, col, head, size }; } catch (e) { return null; } };
  async function unlock(token, code) {
    const a = about(token); if (!a) return null;
    const [, , salt, body] = token.split('.'), all = un64(body), key = await keyFor(code, un64(salt));
    for (let i = 0; i + a.size <= all.length; i += a.size) try {
      const u = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: IV }, key, all.subarray(i, i + a.size)));
      return { ...a, row: dec.decode(u.subarray(0, u.lastIndexOf(0x80))).split('\t') };
    } catch (e) { /* somebody else's row */ }
    return null;
  }

  const api = { lock, unlock, about, plainCode: plain, ALPHABET, b64, un64 };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
