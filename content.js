// Adds "Open in Snapmaker Orca" buttons to the page.
(() => {
  const MODEL = /\.(stl|3mf|obj|step|stp|amf)$/i;
  const LABEL = 'Snapmaker Orca';

  chrome.storage.sync.get({ redirect: true }, ({ redirect }) => setRedirect(redirect));
  chrome.storage.onChanged.addListener((c) => c.redirect && setRedirect(c.redirect.newValue));
  function setRedirect(on) {
    document.documentElement.dataset.smorcaRedirect = on ? 'on' : 'off';
  }

  function openInOrca(fileUrl) {
    location.href = 'snapmaker-orca://open?file=' + encodeURIComponent(fileUrl);
  }

  function toast(text) {
    document.querySelector('.smorca-toast')?.remove();
    const el = document.createElement('div');
    el.className = 'smorca-toast';
    el.setAttribute('role', 'status');
    el.textContent = text;
    document.body.append(el);
    setTimeout(() => el.remove(), 7000);
  }

  function makeButton(title, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'smorca-btn';
    b.textContent = LABEL;
    b.title = title;
    b.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      b.disabled = true;
      b.textContent = 'Opening…';
      try { await onClick(b); } catch (err) { toast(err.message); }
      b.textContent = LABEL;
      b.disabled = false;
    });
    return b;
  }

  // Small file picker, for buttons that stand for a whole model.
  function pickFile(anchor, files, open) {
    document.querySelector('.smorca-menu')?.remove();
    const menu = document.createElement('div');
    menu.className = 'smorca-menu';
    for (const f of files) {
      const item = document.createElement('button');
      item.type = 'button';
      item.textContent = f.name;
      item.addEventListener('click', () => {
        menu.remove();
        open(f).catch((err) => toast(err.message));
      });
      menu.append(item);
    }
    const r = anchor.getBoundingClientRect();
    menu.style.top = `${r.bottom + scrollY + 4}px`;
    menu.style.left = `${Math.max(8, Math.min(r.left, innerWidth - 340)) + scrollX}px`;
    document.body.append(menu);
    setTimeout(() => addEventListener('click', (e) => {
      if (!menu.contains(e.target)) menu.remove();
    }, { once: true, capture: true }));
  }

  // ---- Thingiverse -------------------------------------------------------
  const thingiverse = {
    cache: new Map(),

    thingId: () => location.pathname.match(/\/thing:(\d+)/)?.[1],

    files(id) {
      if (!this.cache.has(id)) {
        const p = fetch(`/api/things/${id}/files`).then(async (r) => {
          if (!r.ok) throw new Error(`Thingiverse did not return the file list (${r.status}). Reload the page and try again.`);
          return (await r.json()).filter((f) => MODEL.test(f.name));
        });
        p.catch(() => this.cache.delete(id));
        this.cache.set(id, p);
      }
      return this.cache.get(id);
    },

    async open(file) {
      const res = await chrome.runtime.sendMessage({
        type: 'resolve',
        url: `https://api.thingiverse.com/v2/files/${file.id}/download`,
      });
      if (!res?.ok) throw new Error(`Thingiverse did not provide a download link (${res?.status ?? res?.error}).`);
      openInOrca(res.url);
    },

    scan() {
      const id = this.thingId();
      if (!id) return;

      // One button per file on the Files tab.
      const seen = {};
      for (const dl of document.querySelectorAll('button[aria-label^="Download "]')) {
        const name = dl.getAttribute('aria-label').slice('Download '.length);
        if (!MODEL.test(name)) continue;
        const nth = (seen[name] = (seen[name] ?? -1) + 1); // names can repeat
        if (dl.nextElementSibling?.classList.contains('smorca-btn')) continue;
        dl.after(makeButton(`Open ${name} in Snapmaker Orca`, async () => {
          const file = (await this.files(id)).filter((f) => f.name === name)[nth];
          if (!file) throw new Error(`Could not find ${name} in this thing's files.`);
          await this.open(file);
        }));
      }

      // One button beside "Download all files".
      for (const dl of document.querySelectorAll('button[aria-label="Open download modal"]')) {
        if (dl.nextElementSibling?.classList.contains('smorca-btn')) continue;
        const b = makeButton('Open in Snapmaker Orca', async (btn) => {
          const files = await this.files(id);
          if (!files.length) throw new Error('This thing has no files that Orca can open.');
          if (files.length === 1) await this.open(files[0]);
          else pickFile(btn, files, (f) => this.open(f));
        });
        b.classList.add('smorca-large');
        dl.after(b);
      }
    },
  };

  const site = location.hostname.endsWith('thingiverse.com') ? thingiverse : null;
  if (!site) return;

  // These sites redraw without reloading, so keep checking for new buttons.
  let queued = false;
  const rescan = () => {
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; site.scan(); }, 250);
  };
  const start = () => {
    new MutationObserver(rescan).observe(document.body, { childList: true, subtree: true });
    rescan();
  };
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
})();
