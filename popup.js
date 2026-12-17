const box = document.getElementById('redirect');
chrome.storage.sync.get({ redirect: true }, ({ redirect }) => { box.checked = redirect; });
box.addEventListener('change', () => chrome.storage.sync.set({ redirect: box.checked }));
