/*
 * One job: take an Excel file that was shared to this page from another app, leave it in this browser, and open the page.
 * It answers no other request, keeps no copy of the page, and sends nothing.
 * يستقبل ملفًا شاركته من تطبيق آخر، ويتركه في هذا المتصفح، ثم يفتح الصفحة. لا يرسل شيئًا.
 */
'use strict';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { if (e.request.method === 'POST' && new URL(e.request.url).pathname === new URL('share', self.registration.scope).pathname) e.respondWith(take(e.request)); });
async function take(request) {
  try {
    const d = await request.formData(), f = d.getAll('file').find(x => x && x.size), t = ['text', 'title', 'url'].map(k => d.get(k)).filter(x => typeof x === 'string' && x.trim()).join('\n'), c = await caches.open('myline-shared');
    if (f) await c.put('file', new Response(f, { headers: { 'x-kind': 'file' } })); else if (t) await c.put('file', new Response(t, { headers: { 'x-kind': 'text' } }));
  } catch (e) { /* the page says that nothing came */ }
  return Response.redirect(new URL('./?shared', self.registration.scope).href, 303);
}
