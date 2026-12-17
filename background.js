// Orca names the imported file after the link it is given, so it needs the
// final ".../model.stl" address and not one that redirects there.
const ALLOWED = /^https:\/\/(api|cdn)\.thingiverse\.com\//;

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg?.type !== 'resolve' || !ALLOWED.test(msg.url)) return;
  (async () => {
    const stop = new AbortController();
    const res = await fetch(msg.url, { signal: stop.signal });
    const out = { ok: res.ok, status: res.status, url: res.url };
    stop.abort(); // only the address is needed, not the file
    return out;
  })().then(reply, (err) => reply({ ok: false, error: String(err) }));
  return true;
});
