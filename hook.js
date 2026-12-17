// Runs inside the page. When the site tries to launch another slicer
// (prusaslicer://, bambustudio://, ...), launch Snapmaker Orca instead.
(() => {
  const OTHER_SLICER = /^(prusaslicer|bambustudio|bambustudioopen|orcaslicer|cura|crealityprintlink|elegooslicer|anycubicslicer):/i;

  // content.js sets this attribute when the user turns the feature off.
  const enabled = () => document.documentElement?.dataset.smorcaRedirect !== 'off';

  // Returns the snapmaker-orca:// version of another slicer's link, or null.
  function convert(link) {
    link = String(link ?? '');
    if (!OTHER_SLICER.test(link)) return null;
    // "scheme://open?file=<url>", or "scheme://<url>" (Bambu Studio on Mac)
    let file = /[?&]file=/i.test(link)
      ? link.replace(/^.*?[?&]file=/i, '')
      : link.replace(/^[a-z]+:\/\//i, '');
    // An encoded URL ends at the first "&"; a raw one may contain "&" itself.
    if (/^https?%3a/i.test(file)) file = decodeURIComponent(file.split('&')[0]);
    if (!/^https:\/\//i.test(file)) return null;
    return 'snapmaker-orca://open?file=' + encodeURIComponent(file);
  }

  const launch = (link) => { location.href = link; };

  // location.href = ..., same-tab links, window.open(..., '_self')
  window.navigation?.addEventListener('navigate', (e) => {
    const link = enabled() && e.cancelable && convert(e.destination.url);
    if (!link) return;
    e.preventDefault();
    setTimeout(launch, 0, link);
  });

  // <a target="_blank"> does not fire "navigate" in this page
  addEventListener('click', (e) => {
    const a = e.composedPath().find((n) => n instanceof HTMLAnchorElement);
    const link = a && enabled() && convert(a.href);
    if (!link) return;
    e.preventDefault();
    launch(link);
  }, true);

  // window.open() into a new tab
  const realOpen = window.open;
  window.open = function (url, ...rest) {
    const link = enabled() && convert(url);
    if (link) { launch(link); return null; }
    return realOpen.call(this, url, ...rest);
  };

  // Hidden <iframe src="prusaslicer://...">
  const src = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'src');
  Object.defineProperty(HTMLIFrameElement.prototype, 'src', {
    ...src,
    set(url) {
      const link = enabled() && convert(url);
      if (link) launch(link); else src.set.call(this, url);
    },
  });
})();
