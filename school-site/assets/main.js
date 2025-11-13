function toggleMenu(){
  const m = document.getElementById('menu');
  m.classList.toggle('open');
  if (m.classList.contains('open')) m.querySelector('a').focus();
}
(function(){
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.menu a').forEach(a=>{
    if(a.getAttribute('href')===path){ a.classList.add('active'); }
  });
})();

const ADMIN_KEYS = {
  hash: 'siteAdmin.hash',
  content: 'siteContent.v1',
  news: 'siteNews.v1',
  admissions: 'siteAdmissions.v1',
  webhook: 'siteWebhook',
};

async function sha256(message){
  const msgUint8 = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2,'0')).join('');
  return hashHex;
}

async function ensureDefaultPassword(){
  if(!localStorage.getItem(ADMIN_KEYS.hash)){
    // default: nunu (tell user to change it)
    localStorage.setItem(ADMIN_KEYS.hash, await sha256('nunu'));
  }
}
ensureDefaultPassword();

let ADMIN_STATE = { loggedIn: false, editing: false };

async function adminLogin(pw){
  const stored = localStorage.getItem(ADMIN_KEYS.hash);
  if(!stored){ alert('No password set.'); return false; }
  const hash = await sha256(pw);
  if(hash === stored){
    ADMIN_STATE.loggedIn = true;
    document.body.classList.add('logged-in');
    renderAdminToolbar();
    return true;
  }
  alert('Wrong password.');
  return false;
}

async function adminChangePassword(currentPw, newPw){
  const stored = localStorage.getItem(ADMIN_KEYS.hash);
  if(!stored){ alert('No password set.'); return false; }
  const cur = await sha256(currentPw);
  if(cur !== stored){ alert('Current password incorrect'); return false; }
  localStorage.setItem(ADMIN_KEYS.hash, await sha256(newPw));
  alert('Password changed.');
  return true;
}

function loadContent(){
  try{
    const data = JSON.parse(localStorage.getItem(ADMIN_KEYS.content) || '{}');
    document.querySelectorAll('[data-editable]').forEach(el=>{
      const key = el.dataset.key;
      if(key && data[key]) el.innerHTML = data[key];
    });
  }catch(e){ console.warn('No stored content'); }
}
function saveContent(){
  const data = {};
  document.querySelectorAll('[data-editable]').forEach(el=>{
    const key = el.dataset.key;
    if(key) data[key] = el.innerHTML;
  });
  localStorage.setItem(ADMIN_KEYS.content, JSON.stringify(data));
  alert('Saved locally.');
}
function setEditing(on){
  ADMIN_STATE.editing = !!on;
  document.body.classList.toggle('editing', ADMIN_STATE.editing);
  document.querySelectorAll('[data-editable]').forEach(el=>{
    el.contentEditable = ADMIN_STATE.editing ? 'true' : 'false';
  });
}

function exportAdmissionsCSV(){
  const items = JSON.parse(localStorage.getItem(ADMIN_KEYS.admissions) || '[]');
  if(!items.length){ alert('No admissions data'); return; }
  const headers = Object.keys(items[0]);
  const rows = [headers.join(',')].concat(items.map(o=> headers.map(h=> JSON.stringify(o[h]??'')).join(',')));
  const blob = new Blob([rows.join('\n')], {type:'text/csv'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'admissions_export.csv';
  a.click();
}

function setWebhook(url){
  if(url){ localStorage.setItem(ADMIN_KEYS.webhook, url); alert('Webhook saved.'); }
}

function renderAdminToolbar(){
  const wrap = document.getElementById('adminToolbar');
  if(!wrap) return;
  wrap.innerHTML = '';

  if(!ADMIN_STATE.loggedIn){
    const card = document.createElement('div');
    card.className = 'toolbar-card';
    card.innerHTML = `
      <h4>Headmaster Login</h4>
      <input id="adm_pw" type="password" placeholder="Password" style="width:100%;padding:.7rem;border:1px solid #e5e7eb;border-radius:.75rem">
      <div class="toolbar-row" style="margin-top:.5rem">
        <button class="btn primary" id="adm_login">Login</button>
      </div>
      <small class="muted">Default: <code>nunu</code> (change after login)</small>
    `;
    wrap.appendChild(card);
    card.querySelector('#adm_login').addEventListener('click', async ()=>{
      const ok = await adminLogin(card.querySelector('#adm_pw').value);
      if(ok) renderAdminToolbar();
    });
    return;
  }

  const card = document.createElement('div');
  card.className = 'toolbar-card';
  card.innerHTML = `
    <h4>Headmaster Panel</h4>
    <div class="toolbar-row">
      <button class="btn outline" id="toggle_edit">${ADMIN_STATE.editing ? 'Stop Editing' : 'Edit Page'}</button>
      <button class="btn primary" id="save_content">Save</button>
    </div>
    <div class="toolbar-row">
      <button class="btn ghost" id="add_news">Add News</button>
      <button class="btn ghost" id="export_csv">Export Admissions</button>
    </div>
    <details style="margin-top:.5rem">
      <summary><strong>Password & Webhook</strong></summary>
      <div style="margin-top:.5rem">
        <input id="cur_pw" type="password" placeholder="Current password" style="width:100%;padding:.6rem;border:1px solid #e5e7eb;border-radius:.75rem;margin:.25rem 0">
        <input id="new_pw" type="password" placeholder="New password" style="width:100%;padding:.6rem;border:1px solid #e5e7eb;border-radius:.75rem;margin:.25rem 0">
        <button class="btn outline" id="do_change_pw">Change Password</button>
      </div>
      <div style="margin-top:.5rem">
        <input id="webhook" placeholder="Form webhook URL (optional)" style="width:100%;padding:.6rem;border:1px solid #e5e7eb;border-radius:.75rem;margin:.25rem 0">
        <button class="btn outline" id="save_webhook">Save Webhook</button>
        <small class="muted"></small>
      </div>
    </details>
  `;
  wrap.appendChild(card);

  card.querySelector('#toggle_edit').onclick = ()=>{ setEditing(!ADMIN_STATE.editing); renderAdminToolbar(); };
  card.querySelector('#save_content').onclick = saveContent;
  card.querySelector('#export_csv').onclick = exportAdmissionsCSV;
  card.querySelector('#do_change_pw').onclick = async ()=>{
    const ok = await adminChangePassword(card.querySelector('#cur_pw').value, card.querySelector('#new_pw').value);
    if(ok){ card.querySelector('#cur_pw').value=''; card.querySelector('#new_pw').value=''; }
  };
  card.querySelector('#save_webhook').onclick = ()=> setWebhook(card.querySelector('#webhook').value);

  // Add news quick form
  card.querySelector('#add_news').onclick = ()=>{
    const title = prompt('News title:');
    if(!title) return;
    const body = prompt('News body:');
    const news = JSON.parse(localStorage.getItem(ADMIN_KEYS.news) || '[]');
    news.unshift({title, body, date: new Date().toISOString().slice(0,10)});
    localStorage.setItem(ADMIN_KEYS.news, JSON.stringify(news));
    alert('News added. Refresh News page.');
  };
}

document.addEventListener('DOMContentLoaded', ()=>{
  loadContent();
  renderAdminToolbar();
});

// ===== Admissions handling =====
async function submitAdmission(form){
  const data = Object.fromEntries(new FormData(form).entries());
  data.timestamp = new Date().toISOString();
  // store locally
  const list = JSON.parse(localStorage.getItem(ADMIN_KEYS.admissions) || '[]');
  list.push(data);
  localStorage.setItem(ADMIN_KEYS.admissions, JSON.stringify(list));

  // optional webhook forward
  const url = localStorage.getItem(ADMIN_KEYS.webhook);
  if(url){
    try{
      await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data) });
    }catch(e){ console.warn('Webhook failed', e); }
  }

  const box = document.getElementById('admissions-alert');
  if(box){
    box.textContent = 'Application submitted. We will contact you.';
    box.className = 'alert';
  }
  form.reset();
  return false;
}

function openWhatsApp(){
  const group = localStorage.getItem('school.whatsapp') || 'https://wa.me/+2335554797913?text=HI';
  window.open(group, '_blank');
}
function callSchool(){
  const tel = localStorage.getItem('school.tel') || '05554797913';
  window.location.href = 'tel:' + tel;
}
