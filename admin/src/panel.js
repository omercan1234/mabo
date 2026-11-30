const CSS = `*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;background:#fffdfc;color:#0e3b43}
header{display:flex;justify-content:space-between;align-items:center;padding:18px 28px;background:#0e3b43;color:#fffdfc}
header b{font-family:Georgia,serif;font-size:1.5rem;letter-spacing:.04em}header a{color:#bde8dc;font-size:.85rem}
main{max-width:980px;margin:0 auto;padding:28px;display:grid;gap:28px;grid-template-columns:1fr 1fr}
@media(max-width:800px){main{grid-template-columns:1fr}}
section{background:#f8d7e0;padding:22px;border:1px solid #a65f6b}h2{margin:0 0 14px;font-weight:500}
label{display:block;font-size:.8rem;margin:10px 0 3px}input,select,textarea{width:100%;padding:9px;border:1px solid #0e3b43;background:#fffdfc;font:inherit;color:inherit}
button{padding:10px 18px;border:0;background:#a65f6b;color:#fffdfc;cursor:pointer;font:inherit;margin-top:14px}button.alt{background:#0e3b43}button.sm{margin:0 0 0 6px;padding:5px 10px;font-size:.8rem}
li{list-style:none;display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid #a65f6b55}ul{margin:0;padding:0}
#msg{min-height:1.4em;margin-top:10px;font-size:.9rem}#prev{max-width:120px;display:block;margin-top:8px}
.login{max-width:360px;margin:20vh auto;text-align:center}.login a{display:inline-block;margin-top:18px;padding:12px 26px;background:#a65f6b;color:#fffdfc;text-decoration:none}`;
export const LOGIN_HTML = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MABO Admin</title><style>${CSS}</style><body><div class="login"><h1>MABO Admin</h1><p>Yalnızca yetkili GitHub hesabı girebilir.</p><a href="/login">GitHub ile giriş yap</a></div></body></html>`;
export const PAGE_HTML = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MABO Admin</title><style>${CSS}</style><body>
<header><b>MABO ADMIN</b><span><span id="who"></span> · <a href="/logout">Çıkış</a></span></header>
<main><section><h2 id="ftitle">Yeni şarkı ekle</h2>
<label>Kapak görseli (jpg/png/webp, en fazla 1,5 MB)</label><input type="file" id="cover" accept="image/jpeg,image/png,image/webp"><img id="prev" alt="" hidden>
<label>Şarkı adı</label><input id="title"><label>Japonca ad</label><input id="titleJp">
<label>Yayın tarihi</label><input id="date" type="date"><label>Vocaloid</label><input id="vocaloid" value="Hatsune Miku">
<label>Tür</label><select id="type"><option>Single</option><option>Album</option><option>EP</option></select>
<label>Açıklama</label><textarea id="description" rows="3"></textarea>
<label>Spotify URL</label><input id="spotify"><label>YouTube URL</label><input id="youtube"><label>Apple Music URL</label><input id="apple">
<button id="save">KAYDET</button><button class="alt" id="reset">Temizle</button><div id="msg"></div></section>
<section><h2>Yayınlar</h2><ul id="list"></ul></section></main><script src="/admin.js"></script></body></html>`;
export const ADMIN_JS = `
const $=id=>document.getElementById(id);
let csrf='',songs=[],editing=null,coverData='',coverType='';
const F=['title','titleJp','date','vocaloid','type','description','spotify','youtube','apple'];
const msg=(t,bad)=>{$('msg').textContent=t;$('msg').style.color=bad?'#a00':'#0e3b43'};
async function api(path,method,body){
  const r=await fetch(path,{method:method||'GET',headers:{'Content-Type':'application/json','X-CSRF':csrf},body:body?JSON.stringify(body):undefined});
  const j=await r.json();if(!r.ok)throw new Error(j.error||'Hata '+r.status);return j}
function draw(){const ul=$('list');ul.textContent='';
  songs.forEach(function(s){const li=document.createElement('li');const n=document.createElement('span');n.textContent=s.date+'  '+(s.titleJp||s.title);
    const w=document.createElement('span');const e=document.createElement('button');e.className='sm alt';e.textContent='Düzenle';e.onclick=function(){edit(s)};
    const d=document.createElement('button');d.className='sm';d.textContent='Sil';d.onclick=function(){remove(s)};
    w.append(e,d);li.append(n,w);ul.append(li)})}
function edit(s){editing=s;F.forEach(function(k){$(k).value=s[k]||''});$('ftitle').textContent='Düzenle: '+s.title;scrollTo(0,0)}
function clearForm(){editing=null;coverData='';coverType='';F.forEach(function(k){$(k).value=''});$('vocaloid').value='Hatsune Miku';$('type').value='Single';$('cover').value='';$('prev').hidden=true;$('ftitle').textContent='Yeni şarkı ekle'}
async function load(){songs=(await api('/api/songs')).songs;draw()}
$('cover').onchange=function(){const f=this.files[0];if(!f)return;
  if(f.size>1500000){msg('Görsel 1,5 MB üstünde.',1);this.value='';return}
  const m={'image/jpeg':'jpeg','image/png':'png','image/webp':'webp'}[f.type];if(!m){msg('Yalnızca jpg, png, webp.',1);this.value='';return}
  const r=new FileReader();r.onload=function(){const u=String(r.result);coverData=u.split(',')[1];coverType=m;$('prev').src=u;$('prev').hidden=false};r.readAsDataURL(f)};
$('save').onclick=async function(){try{msg('Kaydediliyor…');const b={};F.forEach(function(k){b[k]=$(k).value});
  if(editing){b.id=editing.id;b.cover=editing.cover}if(coverData){b.coverData=coverData;b.coverType=coverType}
  await api('/api/songs','POST',b);msg('Kaydedildi. Site 1-2 dakika içinde güncellenir.');clearForm();await load()}catch(e){msg(e.message,1)}};
$('reset').onclick=clearForm;
async function remove(s){if(!confirm('"'+s.title+'" silinsin mi?'))return;try{await api('/api/songs/'+s.id,'DELETE');await load()}catch(e){msg(e.message,1)}}
api('/api/me').then(function(m){csrf=m.csrf;$('who').textContent=m.login;return load()}).catch(function(e){msg(e.message,1)});
`;
