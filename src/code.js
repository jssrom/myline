/*
 * Short safe text: bytes to letters that a link can carry, and the letters that keys and numbers are made of.
 * بايتات إلى حروف يحملها الرابط.
 */
(function (root) {
  'use strict';
  const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const b64 = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const api = { ALPHABET, b64, un64 };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
