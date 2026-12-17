// Makes the sites' own slicer buttons say "Snapmaker Orca", because that is
// where hook.js sends them. Everything is put back when redirecting is off.
(() => {
  const NAME = 'Snapmaker Orca';
  const OTHER = /PrusaSlicer|Bambu Studio|OrcaSlicer|Orca Slicer|Ultimaker Cura|Creality Print/g;
  const ICON = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
    '<rect x="1" y="1" width="62" height="62" rx="14" fill="#0a8f8c"/>' +
    '<path d="M32 29l19 10-19 10-19-10z" fill="#fff"/>' +
    '<path d="M13 39l19 10v13L13 52z" fill="#cef0ec"/><path d="M51 39L32 49v13l19-10z" fill="#96d6d0"/>' +
    '<path d="M28 7h8v16h8L32 38 20 23h8z" fill="#ff8a20" stroke="#006870" stroke-width="2"/></svg>');
  let undo = [];

  function renameText(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const before = node.data;
      const after = before.replace(OTHER, NAME);
      if (after === before) continue;
      node.data = after;
      undo.push(() => { if (node.data === after) node.data = before; });
    }
  }

  function swapLogos(root) {
    for (const img of root.querySelectorAll('img')) {
      if (img.src === ICON) continue;
      const { src, alt } = img;
      img.src = ICON;
      img.alt = NAME;
      undo.push(() => { img.src = src; img.alt = alt; });
    }
  }

  function printables() {
    // The "Slice" button on each file.
    for (const b of document.querySelectorAll('button.slicer-download')) {
      swapLogos(b);
      if (b.title) continue;
      b.title = 'Open in ' + NAME;
      undo.push(() => b.removeAttribute('title'));
    }
    // Its menu: every entry would open the same app, so keep only the first.
    for (const menu of document.querySelectorAll('.dropdown-menu')) {
      menu.querySelectorAll('button.slicer-option-button').forEach((b, i) => {
        if (i === 0) {
          renameText(b);
          swapLogos(b);
        } else if (b.style.display !== 'none') {
          b.style.display = 'none';
          undo.push(() => { b.style.display = ''; });
        }
      });
    }
  }

  function makerworld() {
    document.querySelectorAll('.primaryButton').forEach(renameText);
  }

  const relabel = location.hostname.endsWith('printables.com') ? printables : makerworld;
  const observer = new MutationObserver(relabel);

  function setEnabled(on) {
    observer.disconnect();
    if (on) {
      relabel();
      observer.observe(document.documentElement, { childList: true, subtree: true });
    } else {
      undo.forEach((f) => f());
      undo = [];
    }
  }

  chrome.storage.sync.get({ redirect: true }, ({ redirect }) => setEnabled(redirect));
  chrome.storage.onChanged.addListener((c) => c.redirect && setEnabled(c.redirect.newValue));
})();
