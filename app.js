const KEY='inventory-system-v1',$=s=>document.querySelector(s);
let D={mode:null,cur:'₱',lib:{items:[],people:[],loans:[],fine:5},biz:{items:[],tx:[]}};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s){D.mode=s.mode||null;D.cur=s.cur||'₱';Object.assign(D.lib,s.lib);Object.assign(D.biz,s.biz)}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch{}window.cloudPush&&cloudPush()};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const addDays=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
const diff=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/864e5);
const money=n=>D.cur+(+n||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
const sum=(a,k)=>a.reduce((s,x)=>s+(+x[k]||0),0);
let tab='dash',q='';
const lib=()=>D.lib,biz=()=>D.biz;
const TABS={lib:[['dash','Dashboard'],['items','Books'],['people','Members'],['loans','Borrow / Return']],biz:[['dash','Dashboard'],['items','Products'],['tx','Stock & Sales']]};
/* helpers */
const stat=a=>`<div class="stats">${a.map(([k,v])=>`<div class="card stat"><b>${v}</b><span>${k}</span></div>`).join('')}</div>`;
const tbl=(h,rows,empty)=>`<div class="card scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="${h.length}" class="empty">${empty}</td></tr>`}</tbody></table></div>`;
const searchBar=ph=>`<div class="bar"><input id="q" placeholder="${ph}" value="${esc(q)}"></div>`;
const match=(o,k)=>k.map(x=>o[x]).join(' ').toLowerCase().includes(q.toLowerCase());
const act=l=>!l.ret,bk=id=>lib().items.find(b=>b.id==id),mb=id=>lib().people.find(m=>m.id==id);
const avail=b=>b.qty-lib().loans.filter(l=>l.itemId==b.id&&act(l)).length;
const late=l=>act(l)&&l.due<today();
const fineOf=l=>l.ret?(l.fine||0):Math.max(0,diff(today(),l.due))*lib().fine;
const low=i=>i.min>0&&i.qty<=i.min;
const delBtn=a=>`<button class="del" data-act="${a}">✕</button>`;
const tools=()=>`<h2>Data &amp; settings</h2><div class="bar"><button class="alt" data-act="exp">Export backup</button><button class="alt" data-act="imp">Import backup</button><button class="alt" data-act="csv">Export items (CSV)</button><label>Currency <input id="cur" value="${esc(D.cur)}" style="width:60px"></label></div>`;
/* tables that refresh while searching */
const libItems=()=>tbl(['Title','Category','Available',''],lib().items.filter(b=>match(b,['name','by','code','cat'])).map(b=>`<tr data-id="${b.id}"><td>${esc(b.name)}<br><small>${esc(b.by)}${b.code?' · '+esc(b.code):''}</small></td><td>${esc(b.cat)}</td><td class="${avail(b)?'':'over'}">${avail(b)} / ${b.qty}</td><td>${delBtn('delItem')}</td></tr>`).join(''),'No books yet.');
const bizItems=()=>tbl(['Product','Category','Qty','Cost','Price','Stock value',''],biz().items.filter(i=>match(i,['name','code','cat'])).map(i=>`<tr data-id="${i.id}"><td>${esc(i.name)}<br><small>${esc(i.code)}</small></td><td>${esc(i.cat)}</td><td class="${low(i)?'low over':''}">${i.qty}${low(i)?'<br><small>Low!</small>':''}</td><td>${money(i.cost)}</td><td>${money(i.price)}</td><td>${money(i.qty*i.cost)}</td><td>${delBtn('delItem')}</td></tr>`).join(''),'No products yet.');
/* views */
const V={
lib_dash:()=>{const L=lib(),a=L.loans.filter(act),od=a.filter(late),paid=sum(L.loans.filter(l=>l.ret),'fine');
 return stat([['Titles',L.items.length],['Copies',sum(L.items,'qty')],['Available',L.items.reduce((s,b)=>s+avail(b),0)],['Members',L.people.length],['On loan',a.length],['Overdue',od.length],['Fines collected',money(paid)]])+'<h2>Overdue books</h2>'+tbl(['Book','Member','Late by','Fine'],od.map(l=>`<tr><td>${esc(bk(l.itemId)?.name)}</td><td>${esc(mb(l.personId)?.name)}</td><td class="over">${diff(today(),l.due)} days</td><td>${money(fineOf(l))}</td></tr>`).join(''),'No overdue books 🎉')+tools()},
lib_items:()=>`<form class="grid card" data-f="item"><input name="name" placeholder="Title *" required><input name="by" placeholder="Author"><input name="code" placeholder="ISBN"><input name="cat" placeholder="Category"><input name="qty" type="number" min="1" value="1" title="Copies"><button>Add book</button></form>${searchBar('Search title, author, ISBN or category')}<div id="tbl">${libItems()}</div>`,
lib_people:()=>`<form class="grid card" data-f="person"><input name="name" placeholder="Full name *" required><input name="contact" placeholder="Contact / ID no."><button>Add member</button></form>`+tbl(['Name','Contact','Borrowed',''],lib().people.map(m=>`<tr data-id="${m.id}"><td>${esc(m.name)}</td><td>${esc(m.contact)}</td><td>${lib().loans.filter(l=>l.personId==m.id&&act(l)).length}</td><td>${delBtn('delPerson')}</td></tr>`).join(''),'No members yet.'),
lib_loans:()=>{const L=lib();return `<form class="grid card" data-f="loan"><select name="item" required><option value="">Choose book…</option>${L.items.filter(b=>avail(b)>0).map(b=>`<option value="${b.id}">${esc(b.name)} (${avail(b)} left)</option>`).join('')}</select><select name="person" required><option value="">Choose member…</option>${L.people.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><input name="days" type="number" min="1" value="7" title="Loan days"><button>Borrow</button></form><div class="bar"><label>Fine per overdue day <input id="fine" type="number" min="0" value="${L.fine}" style="width:80px"></label><label><input type="checkbox" id="hist" ${window.hist?'checked':''}> Show returned</label></div>`+tbl(['Book','Member','Due','Fine',''],L.loans.filter(l=>window.hist||act(l)).map(l=>`<tr data-id="${l.id}"><td>${esc(bk(l.itemId)?.name)}</td><td>${esc(mb(l.personId)?.name)}</td><td class="${late(l)?'over':''}">${l.ret?'Returned '+l.ret:l.due+(late(l)?' (late)':'')}</td><td>${fineOf(l)?money(fineOf(l)):'–'}</td><td>${act(l)?'<button data-act="ret">Return</button>':''}</td></tr>`).join(''),'No loans.')},
biz_dash:()=>{const B=biz(),s=B.tx.filter(x=>x.type==='sale'),rev=a=>a.reduce((t,x)=>t+x.qty*x.price,0),lows=B.items.filter(low);
 return stat([['Products',B.items.length],['Units in stock',sum(B.items,'qty')],['Stock value (cost)',money(B.items.reduce((a,i)=>a+i.qty*i.cost,0))],['Sales today',money(rev(s.filter(x=>x.date===today())))],['Total sales',money(rev(s))],['Total profit',money(s.reduce((a,x)=>a+x.qty*(x.price-x.cost),0))],['Low stock',lows.length]])+'<h2>Low stock</h2>'+tbl(['Product','Qty','Alert at'],lows.map(i=>`<tr><td>${esc(i.name)}</td><td class="over">${i.qty}</td><td>${i.min}</td></tr>`).join(''),'Nothing running low 👍')+tools()},
biz_items:()=>`<form class="grid card" data-f="item"><input name="name" placeholder="Product name *" required><input name="code" placeholder="SKU / code"><input name="cat" placeholder="Category"><input name="qty" type="number" min="0" placeholder="Starting qty"><input name="cost" type="number" min="0" step="0.01" placeholder="Cost price"><input name="price" type="number" min="0" step="0.01" placeholder="Selling price"><input name="min" type="number" min="0" placeholder="Low-stock alert at"><button>Add product</button></form>${searchBar('Search name, SKU or category')}<div id="tbl">${bizItems()}</div>`,
biz_tx:()=>{const T={sale:'Sale',in:'Stock in',loss:'Loss / damage'};return `<form class="grid card" data-f="tx"><select name="item" id="txItem" required>${biz().items.map(i=>`<option value="${i.id}">${esc(i.name)} (${i.qty})</option>`).join('')}</select><select name="type" id="txType"><option value="sale">Sale</option><option value="in">Stock in</option><option value="loss">Loss / damage</option></select><input name="qty" type="number" min="1" value="1" title="Quantity"><input name="price" id="txPrice" type="number" min="0" step="0.01"><input name="note" placeholder="Note (optional)"><button>Record</button></form>`+tbl(['Date','Type','Product','Qty','Amount',''],biz().tx.slice(0,50).map(t=>`<tr data-id="${t.id}"><td>${t.date}</td><td><span class="badge">${T[t.type]}</span></td><td>${esc(t.name)}<br><small>${esc(t.note)}</small></td><td>${t.qty}</td><td>${t.type==='loss'?'–':money(t.qty*t.price)}</td><td><button class="alt" data-act="undo">Undo</button></td></tr>`).join(''),'No transactions yet.')}};
function syncTx(){const s=$('#txItem');if(!s)return;const i=biz().items.find(x=>x.id==s.value),t=$('#txType').value,p=$('#txPrice');p.disabled=t==='loss';p.placeholder=t==='in'?'Unit cost':'Unit price';p.value=!i||t==='loss'?'':(t==='sale'?i.price:i.cost)}
function view(){$('#view').innerHTML=(V[D.mode+'_'+tab]||(()=>''))();syncTx()}
function shell(){
 if(!D.mode){$('#app').innerHTML=`<h1><img class="logo" src="logo.png" alt="">ShelfWise</h1><p class="mut">Choose your system. Switch any time; each mode keeps its own data.</p><div class="list"><button class="card pick" data-mode="lib">📚 Library<br><small>Books, members, borrowing, returns, overdue fines</small></button><button class="card pick" data-mode="biz">🏪 Small business<br><small>Products, stock in, sales, low-stock alerts, profit</small></button></div>`;return}
 $('#app').innerHTML=`<div class="top"><h1><img class="logo" src="logo.png" alt="">${D.mode==='lib'?'ShelfWise Library':'ShelfWise Business'}</h1><button class="alt" data-act="switch">Switch mode</button></div><div class="tabs">${TABS[D.mode].map(([k,n])=>`<button data-t="${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div><div id="view"></div>`;view()}
/* actions */
const done=()=>{save();view()};
const ACT={
 switch:()=>{D.mode=null;tab='dash';save();shell()},
 delItem:id=>{if(D.mode==='lib'&&lib().loans.some(l=>l.itemId==id&&act(l)))return alert('This book is currently on loan.');if(!confirm('Delete this item?'))return;const s=D.mode==='lib'?lib():biz();s.items=s.items.filter(x=>x.id!=id);done()},
 delPerson:id=>{if(lib().loans.some(l=>l.personId==id&&act(l)))return alert('This member still has borrowed books.');if(!confirm('Delete this member?'))return;lib().people=lib().people.filter(m=>m.id!=id);done()},
 ret:id=>{const l=lib().loans.find(x=>x.id==id),f=fineOf(l);l.ret=today();l.fine=f;if(f)alert('Overdue fine to collect: '+money(f));done()},
 undo:id=>{const B=biz(),t=B.tx.find(x=>x.id==id),i=B.items.find(x=>x.id==t.itemId);
  if(i){if(t.type==='in'){if(i.qty<t.qty)return alert('Not enough stock to undo this.');i.qty-=t.qty}else i.qty+=t.qty}
  B.tx=B.tx.filter(x=>x!==t);done()},
 exp:()=>dl('inventory-backup.json',JSON.stringify(D,null,2),'application/json'),
 imp:()=>$('#file').click(),
 csv:()=>{const c=v=>`"${String(v??'').replace(/"/g,'""')}"`,lb=D.mode==='lib',I=(lb?lib():biz()).items;
  const r=lb?[['Title','Author','ISBN','Category','Copies'],...I.map(b=>[b.name,b.by,b.code,b.cat,b.qty])]:[['Name','SKU','Category','Qty','Cost','Price','Low level'],...I.map(i=>[i.name,i.code,i.cat,i.qty,i.cost,i.price,i.min])];
  dl('items.csv',r.map(x=>x.map(c).join(',')).join('\n'),'text/csv')}};
function dl(n,t,m){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:m}));a.download=n;a.click()}
const FORMS={
 item:f=>{const n=f.name.trim();if(D.mode==='lib')lib().items.unshift({id:Date.now(),name:n,by:f.by.trim(),code:f.code.trim(),cat:f.cat.trim(),qty:Math.max(1,+f.qty||1)});
  else biz().items.unshift({id:Date.now(),name:n,code:f.code.trim(),cat:f.cat.trim(),qty:Math.max(0,+f.qty||0),cost:+f.cost||0,price:+f.price||0,min:+f.min||0})},
 person:f=>{lib().people.unshift({id:Date.now(),name:f.name.trim(),contact:f.contact.trim()})},
 loan:f=>{const b=bk(f.item);if(!b||avail(b)<1)return false;lib().loans.unshift({id:Date.now(),itemId:b.id,personId:+f.person,out:today(),due:addDays(today(),Math.max(1,+f.days||7)),ret:null})},
 tx:f=>{const i=biz().items.find(x=>x.id==f.item),n=Math.floor(+f.qty);if(!i||n<1)return false;
  if(f.type!=='in'&&n>i.qty){alert('Only '+i.qty+' in stock.');return false}
  const t={id:Date.now(),date:today(),type:f.type,itemId:i.id,name:i.name,qty:n,cost:i.cost,price:0,note:f.note.trim()};
  if(f.type==='sale'){t.price=f.price===''?i.price:+f.price;i.qty-=n}
  if(f.type==='in'){t.price=f.price===''?i.cost:+f.price;t.cost=t.price;i.cost=t.price;i.qty+=n}
  if(f.type==='loss')i.qty-=n;
  biz().tx.unshift(t)}};
/* events */
document.addEventListener('click',e=>{const t=e.target,m=t.closest('[data-mode]');
 if(m){D.mode=m.dataset.mode;tab='dash';q='';save();return shell()}
 if(t.dataset.t){tab=t.dataset.t;q='';return shell()}
 if(t.dataset.act){const tr=t.closest('tr');ACT[t.dataset.act]?.(tr&&tr.dataset.id)}});
document.addEventListener('submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));if(FORMS[e.target.dataset.f](f)!==false)done()});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;$('#tbl').innerHTML=(D.mode==='lib'?libItems:bizItems)()}});
document.addEventListener('change',e=>{const id=e.target.id;
 if(id==='fine'){lib().fine=Math.max(0,+e.target.value||0);done()}
 if(id==='hist'){window.hist=e.target.checked;view()}
 if(id==='cur'){D.cur=e.target.value.trim()||'₱';done()}
 if(id==='txItem'||id==='txType')syncTx()});
$('#file').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!d.lib&&!d.biz)throw 0;D.mode=d.mode||null;D.cur=d.cur||'₱';Object.assign(D.lib,d.lib);Object.assign(D.biz,d.biz);save();shell()}catch{alert('Invalid backup file')}e.target.value=''};
shell();
