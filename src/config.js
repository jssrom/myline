/*
 * What the owner of the site fills in. An empty contact hides the button, so nobody is sent to an address that is not there.
 * ما يكتبه صاحب الموقع: رقم الدعم على واتساب بأرقام فقط مع رمز الدولة، أو بريد.
 */
(function (root) {
  'use strict';
  const api = { NAME: 'Myline', NAME_AR: 'سطري', VERSION: '0.11.0', CONTACT: { whatsapp: '', mail: '' }, OFF: ['game', 'say', 'lock', 'code'] };   // OFF: kinds that are built and tested, and not shown. 'code' is the code on one person's picture
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
