const drawer = document.getElementById('workspace-drawer');
const menu = document.getElementById('workspace-menu');
const dark = document.getElementById('drawer-dark');
const read = document.getElementById('read-alert');
const replies = document.getElementById('reply-list');
const key = 'precoat-workspace-v1';
let state = {read:false, replies:[]};
try {
 const saved = JSON.parse(localStorage.getItem(key));
 if (saved && Array.isArray(saved.replies)) state = saved;
} catch {}
function saveDrawer() {
 try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
}
function showState() {
 document.getElementById('drawer-unread').hidden = state.read;
 read.disabled = state.read;
 read.textContent = state.read ? 'Read' : 'Mark as read';
 replies.replaceChildren(...state.replies.map(text => {
  const entry = document.createElement('li');
  entry.textContent = text;
  return entry;
 }));
 dark.checked = document.documentElement.dataset.bsTheme === 'dark';
}
menu.addEventListener('click', () => {
 showState();
 drawer.showModal();
 menu.setAttribute('aria-expanded','true');
});
drawer.addEventListener('close', () => menu.setAttribute('aria-expanded','false'));
drawer.querySelector('.drawer-close').onclick = () => drawer.close();
drawer.addEventListener('click', event => {
 if (event.target === drawer && event.clientX > drawer.getBoundingClientRect().right) drawer.close();
 const link = event.target.closest('[data-demo]');
 if (!link) return;
 const target = [...document.querySelectorAll('.demo-links .app')].find(button => button.querySelector('strong').textContent === link.dataset.demo);
 if (target) { drawer.close(); target.click(); }
});
dark.onchange = () => document.getElementById('theme-toggle').click();
read.onclick = () => { state.read = true; saveDrawer(); showState(); };
document.getElementById('reply-form').onsubmit = event => {
 event.preventDefault();
 const input = document.getElementById('reply-text');
 const text = input.value.trim();
 if (!text) { input.focus(); return; }
 state.replies.push(text);
 saveDrawer();
 showState();
 input.value = '';
 input.focus();
};
