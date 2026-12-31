// Takes one message from the page that holds it, gives it to the person's own Google script, and brings back the answer.
{
  'use strict';
  const back = m => parent.postMessage(m, location.origin);
  addEventListener('message', async e => {
    if (e.origin !== location.origin || e.source !== parent || !e.data || !e.data.id) return;
    const { id, url, body } = e.data; if (!TD.SENDER_LINK.test(url)) return back({ id, error: 'link' });
    try {
      // A plain text body, so that the browser does not ask Google a question first that Apps Script cannot answer
      const r = await fetch(url, { method: 'POST', body: JSON.stringify(body), credentials: 'omit' }); back({ id, answer: await r.json() });
    } catch (x) { back({ id, error: 'net' }); }
  });
  if (parent !== window) back({ ready: true });
}
