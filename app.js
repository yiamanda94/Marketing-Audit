const META={q3:{name:'第 3 季',yun:false,months:['2026-09']},q4:{name:'第 4 季（查核進行中）',yun:true,months:['2026-10','2026-11','2026-12']}};
const ORDER=['景美','新店','七堵','中正','三重','三峽','板橋','蘆洲','中和','艋舺','士林'];
const ALL=['新店','中正','三重','三峽','板橋','蘆洲','中和','艋舺','士林'];
const CATS=['啤酒','酒類','泡麵','飲料','易洗樂','其他'],MIN=6;
const STD=so=>(so==='新店'||so==='中正')?80:75;
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,f1=x=>x.toFixed(2);
let Q='q4',cur='',month='',yun={q3:false,q4:true};
const sc=s=>s.base+s.items.reduce((a,x)=>a+x[2],0)+(yun[Q]?s.yun:0);
const catPts=(s,c)=>s.items.filter(x=>x[0]===c).reduce((a,x)=>a+x[2],0)+(c==='啤酒'&&yun[Q]?s.yun:0);
const MOB=document.body.classList.contains('mob');
function goBack(){ if(history.length>1&&document.referrer) history.back(); else location.href='https://yiamanda94.github.io/'; }
function sw(){try{sessionStorage.setItem('ma_view',MOB?'pc':'m')}catch(e){}location.href=(MOB?'index.html':'m.html')+location.hash}
let TAB='ov';const TABS=[['ov','📊','總覽'],['dt','🏪','店家'],['sm','📋','總表'],['ct','📈','類別'],['rl','ⓘ','規則']];
function showTab(t,noScroll){TAB=t;if(!MOB)return;document.querySelectorAll('[data-tab]').forEach(e=>e.classList.toggle('act',e.dataset.tab===t));document.getElementById('kpis').classList.toggle('act2',t==='ov');document.getElementById('notes').classList.toggle('act2',t==='sm');
 document.querySelectorAll('.tabbar a').forEach(a=>a.classList.toggle('on',a.dataset.t===t));history.replaceState(null,'','#'+t+(cur?'&so='+encodeURIComponent(cur):''));if(!noScroll)scrollTo({top:0})}
function data(){return D[Q].stores.filter(s=>!month||s.month===month)}
function info(){return ALL.map(so=>{const st=data().filter(s=>s.so===so),n=st.length,a=n?avg(st.map(sc)):null,std=STD(so);
 return {so,st,n,a,std,ok:n&&a>=std,pass:st.filter(s=>sc(s)>=std).length,state:n===0?'none':n<MIN?'run':'done',...(D[Q].summ[so]||{})}})}
function render(){
 document.getElementById('crumbQ').textContent=META[Q].name;
 document.getElementById('qt').innerHTML=`<span class="pill ${Q==='q3'?'on':''}" onclick="setQ('q3')">第 3 季</span><span class="pill ${Q==='q4'?'on':''}" onclick="setQ('q4')">第 4 季（進行中）</span>`;
 document.getElementById('fl').innerHTML=META[Q].months.map(m=>`<span class="chip">${+m.slice(5)} 月 ${D[Q].stores.filter(s=>s.month===m).length} 家</span>`).join('')+
  `<label class="opt"><input type="checkbox" ${yun[Q]?'checked':''} onchange="yun[Q]=this.checked;render()"> 計入「雲泡罐新品 +1」（${D[Q].stores.filter(s=>s.yun).length} 家勾選）</label>`;
 const I=info(),act=I.filter(i=>i.n),done=I.filter(i=>i.state==='done'),all=data(),av=all.length?avg(all.map(sc)):0;
 const okN=act.filter(i=>i.ok).length,srt=[...act].sort((a,b)=>b.a-a.a);
 document.getElementById('kpis').innerHTML=[
  ['var(--blue)',okN+' / '+act.length,'已查核營業所達標（共 9 所；'+(9-act.length)+' 所尚未開始）'],
  ['var(--yellow)',all.length?f1(av):'—','全處店家平均（共 '+all.length+' 家）']
  ].map(k=>`<div class="kpi" style="--c:${k[0]}"><b>${k[1]}</b><span>${k[2]}</span></div>`).join('');
 document.getElementById('tiles').innerHTML=`<div class="tile ${cur?'':'on'}" style="--c:#999" onclick="setSo('')"><span class="n">全部</span><b>${all.length}</b><small>家已查核</small></div>`+
  I.map(i=>{const c=!i.n?'#bbb':i.state==='run'?'#F28C28':i.ok?'var(--green)':'var(--red)';
   return `<div class="tile ${cur===i.so?'on':''}" style="--c:${c}" onclick="setSo('${i.so}')"><span class="n">${i.so}所${i.so==='新店'||i.so==='中正'?'（商化）':''}</span><b>${i.n?f1(i.a):'—'}</b><small>標準 ${i.std}｜${!i.n?'尚未開始':i.state==='run'?'進行中（暫計）':i.ok?'達標':'未達'}</small><small>已查 ${i.n}/${MIN} 家</small><div class="prog"><i style="width:${Math.min(100,i.n/MIN*100)}%"></i></div></div>`}).join('');
 sum();catT();fillM();stT();
}
function setQ(q){Q=q;cur='';month='';render()}
function setSo(s){cur=s;render();if(MOB){showTab('dt')}else setTimeout(()=>document.getElementById("detail").scrollIntoView({behavior:"smooth",block:"start"}),30)}
function vis(){const I=info().filter(i=>i.n);return cur?I.filter(i=>i.so===cur):I}
function sum(){
 const q3=Q==='q3';
 let h=`<tr><th class="l">營業所</th><th>標準</th><th>查核人員</th><th>查核日</th><th>查核家數</th><th>平均分數</th><th>與標準差</th><th>結果</th><th>店家達標</th>${q3?'<th>聯繫督導</th><th>團隊積分</th>':''}</tr>`;
 vis().forEach(i=>{const d=i.a-i.std,ppl=[...new Set(i.st.map(s=>s.chk))].join('、'),ds=i.st.map(s=>s.time.slice(0,5)).sort(),dr=ds[0]===ds[ds.length-1]?ds[0]:ds[0]+'~'+ds[ds.length-1];
  h+=`<tr class="clk" onclick="setSo('${i.so}')"><td class="l"><b>${i.so}所</b>${i.so==='新店'||i.so==='中正'?' <small>(商化所)</small>':''}</td><td>${i.std}</td><td>${q3?i.person:ppl}</td><td>${q3?i.date:dr}</td><td><span class="u" onclick="event.stopPropagation();list('${i.so}')">${i.n} 家</span></td><td><b>${f1(i.a)}</b></td><td class="${d<0?'neg':'pos'}">${d>=0?'+':''}${f1(d)}</td><td><span class="tag ${i.state==='run'?'w':i.ok?'p':'f'}">${i.state==='run'?'進行中':i.ok?'達標':'未達'}</span></td><td>${i.pass}/${i.n} 家</td>${q3?`<td>${i.sup}</td><td>${i.pts}</td>`:''}</tr>`});
 document.getElementById('tsum').innerHTML=h;
 const I=info(),nt=[];
 I.filter(i=>i.n&&i.n<MIN).forEach(i=>nt.push(Q==='q3'?`${i.so}所僅查 ${i.n} 家，未達「最少 6 家」`:`${i.so}所目前查 ${i.n} 家，還差 ${MIN-i.n} 家（暫計分數）`));
 if(Q==='q4')I.filter(i=>!i.n).forEach(i=>nt.push(`${i.so}所尚未開始查核`));
 const z=I.find(i=>i.so==='中正');if(z&&z.n>=MIN&&z.a>=75&&z.a<80)nt.push('中正所平均 '+f1(z.a)+'，若以 75 分計算會達標，但依商化所 80 分標準判定為未達');
 document.getElementById('notes').innerHTML=nt.map(t=>`<div class="note">⚠ ${t}</div>`).join('');
}
function catT(){
 const S=data();if(!S.length){document.getElementById('tcat').innerHTML='';return}
 const gm=Object.fromEntries(CATS.map(c=>[c,avg(S.map(s=>catPts(s,c)))]));
 let h=`<tr><th class="l">營業所</th>${CATS.map(c=>`<th>${c}</th>`).join('')}<th>平均總分</th></tr><tr style="background:var(--grey)"><td class="l"><b>全處平均</b></td>${CATS.map(c=>`<td>${gm[c].toFixed(2)}</td>`).join('')}<td>${f1(avg(S.map(sc)))}</td></tr>`;
 vis().forEach(i=>{h+=`<tr><td class="l"><b>${i.so}所</b></td>`+CATS.map(c=>{const a=avg(i.st.map(s=>catPts(s,c))),d=a-gm[c],bg=d>=.5?'#DCF2D8':d<=-.5?'#FBDCE6':'';return `<td style="background:${bg}"><b>${a.toFixed(2)}</b><br><small class="${d<0?'neg':'pos'}">${d>=0?'+':''}${d.toFixed(2)}</small></td>`}).join('')+`<td>${f1(i.a)}</td></tr>`});
 document.getElementById('tcat').innerHTML=h;
}
function fillM(){const el=document.getElementById('selM');el.innerHTML='<option value="">整季合併</option>'+META[Q].months.map(m=>`<option value="${m}" ${month===m?'selected':''}>${+m.slice(5)} 月</option>`).join('');el.onchange=()=>{month=el.value;render()}}
function stT(){
 const I0=info().find(i=>i.so===cur);
 dhead.innerHTML=cur&&I0?`<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><b style="font-size:26px">${cur}所${cur==='新店'||cur==='中正'?'（商化所）':''}</b><span style="font-size:26px;font-weight:800">${I0.n?f1(I0.a):'—'} 分</span><span>標準 ${I0.std}</span><span class="tag ${I0.state==='run'?'w':I0.ok?'p':'f'}">${!I0.n?'尚未開始':I0.state==='run'?'進行中':I0.ok?'達標':'未達'}</span><span>已查 ${I0.n}/${MIN} 家｜店家達標 ${I0.pass}/${I0.n}</span><button class="pill y" style="margin-left:auto" onclick="MOB?showTab('ov'):scrollTo({top:0,behavior:'smooth'})">↑ 回營業所卡片</button></div>`:'<div style="margin-bottom:10px;color:#555">請點上方營業所卡片，直接看該所的店家分數與照片；以下為全部店家。</div>';
 let L=data().filter(s=>!cur||s.so===cur);const r=selRes.value,so=selSort.value;
 if(r)L=L.filter(s=>(sc(s)>=STD(s.so))===(r==='p'));
 if(so==='hi')L=[...L].sort((a,b)=>sc(b)-sc(a));else if(so==='lo')L=[...L].sort((a,b)=>sc(a)-sc(b));else L=[...L].sort((a,b)=>ORDER.indexOf(a.so)-ORDER.indexOf(b.so));
 twrap.style.display=cur?'none':'';cards.className=cur?'scards':'';cards.innerHTML=cur?(L.length?L.map(s=>cardHtml(s)).join(''):'<div class="note">此營業所尚無查核資料</div>'):'';if(cur)return;
 let h=`<tr><th class="l">營業所</th><th class="l">店家</th><th>代碼</th><th>查核人員</th><th>回報時間</th><th>基準</th>${CATS.map(c=>`<th>${c}</th>`).join('')}<th>照片</th><th>總分</th><th>對所標準</th></tr>`;
 L.forEach(s=>{const ix=D[Q].stores.indexOf(s),ok=sc(s)>=STD(s.so);h+=`<tr class="clk" onclick="detail(${ix})"><td class="l">${s.so}</td><td class="l">${s.name}</td><td>${s.code}</td><td>${s.chk}</td><td>${s.time}</td><td>${s.base}</td>${CATS.map(c=>{const p=catPts(s,c);return `<td>${p>0?'+':''}${p}</td>`}).join('')}<td>${(PH[Q][s.code]||[]).length?'📷 '+PH[Q][s.code].length:'—'}</td><td><b class="u">${sc(s)}</b></td><td><span class="tag ${ok?'p':'f'}">${ok?'達':'未達'}</span></td></tr>`});
 document.getElementById('tst').innerHTML=h+(L.length?'':'<tr><td colspan="15">無符合店家</td></tr>');
}
selRes.onchange=stT;selSort.onchange=stT;
function cardHtml(s){const ix=D[Q].stores.indexOf(s),ok=sc(s)>=STD(s.so),p=PH[Q][s.code]||[];
 return `<div class="scard"><div class="sh" onclick="detail(${ix})"><b>${s.name}</b><span class="tag ${ok?'p':'f'}">${sc(s)} 分</span><small>${s.code}｜${s.chk}｜${s.time}</small><span class="u">看加減分明細</span></div><div class="cp">${CATS.map(c=>{const v=catPts(s,c);return `<span>${c} <b class="${v<0?'neg':v>0?'pos':''}">${v>0?'+':''}${v}</b></span>`}).join('')}</div>${p.length?`<div class="gal">${p.map((x,i)=>`<img loading="lazy" src="${x[1]}" title="${x[0]}" onclick="GP=PH[Q]['${s.code}'];GC='';lbOpen(${i})">`).join('')}</div>`:'<small style="color:var(--mute)">未上傳照片</small>'}</div>`}
function list(so){const L=data().filter(s=>s.so===so);openM(`<h3>${so}所 查核店家（${L.length} 家）</h3><table><tr><th class="l">店家</th><th>分數</th><th>時間</th></tr>${L.map(s=>`<tr class="clk" onclick="detail(${D[Q].stores.indexOf(s)})"><td class="l">${s.name}</td><td><b class="u">${sc(s)}</b></td><td>${s.time}</td></tr>`).join('')}</table>`)}
function detail(ix){const s=D[Q].stores[ix],ok=sc(s)>=STD(s.so);
 let h=`<h3>${s.so}所｜${s.name} <span class="tag ${ok?'p':'f'}">${sc(s)} 分</span></h3><div style="color:#555;margin-bottom:8px">${s.code}｜${s.type}｜查核：${s.chk}｜${s.time}｜基準 ${s.base} 分（所標準 ${STD(s.so)}）</div>`;
 CATS.forEach(c=>{const it=s.items.filter(x=>x[0]===c).map(x=>x);if(c==='啤酒'&&yun[Q]&&s.yun)it.push([c,'主力品項｜有當年度新品啤酒(雲泡罐) +1',s.yun]);const p=catPts(s,c);if(!it.length)return;
  h+=`<div style="margin-top:8px"><b>${c}</b> <span class="${p<0?'neg':'pos'}">${p>0?'+':''}${p}</span></div><table>${it.map(x=>`<tr><td class="l">${x[1].replace(/^｜/,'')}</td><td class="${x[2]<0?'neg':'pos'}">${x[2]>0?'+':''}${x[2]}</td></tr>`).join('')}</table>`});
 h+=gallery(s);openM(h)}
let GP=[],GC='';
function gallery(s){const p=PH[Q][s.code]||[];GP=p;GC='';if(!p.length)return '<div class="note" style="margin-top:12px">此店家沒有上傳照片</div>';
 const cs=CATS.filter(c=>p.some(x=>x[0]===c));
 return `<div style="margin-top:14px"><b>查核照片（${p.length} 張）</b><div id="pcs">${gchips(cs,p)}</div><div class="gal" id="gal">${gimgs()}</div><div style="font-size:12px;color:#777;margin-top:4px"></div></div>`}
function gchips(cs,p){return `<span class="pc ${GC?'':'on'}" onclick="setGC('')">全部 ${p.length}</span>`+cs.map(c=>`<span class="pc ${GC===c?'on':''}" onclick="setGC('${c}')">${c} ${p.filter(x=>x[0]===c).length}</span>`).join('')}
function gimgs(){return GP.map((x,i)=>({x,i})).filter(o=>!GC||o.x[0]===GC).map(o=>`<img loading="lazy" src="${o.x[1]}" title="${o.x[0]}" onclick="lbOpen(${o.i})">`).join('')}
function setGC(c){GC=c;const cs=CATS.filter(k=>GP.some(x=>x[0]===k));pcs.innerHTML=gchips(cs,GP);gal.innerHTML=gimgs()}
let LI=0;
function lbOpen(i){LI=i;lbShow();lb.classList.add('on')}
function lbShow(){const idx=GP.map((x,i)=>i).filter(i=>!GC||GP[i][0]===GC);if(!idx.includes(LI))LI=idx[0];lbi.src=GP[LI][1];lbc.textContent=GP[LI][0]+'（'+(idx.indexOf(LI)+1)+'/'+idx.length+'）'}
function lbGo(d){const idx=GP.map((x,i)=>i).filter(i=>!GC||GP[i][0]===GC);LI=idx[(idx.indexOf(LI)+d+idx.length)%idx.length];lbShow()}
function lbClose(){lb.classList.remove('on')}
addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')lbClose();if(e.key==='ArrowRight')lbGo(1);if(e.key==='ArrowLeft')lbGo(-1)});
lb.onclick=e=>{if(e.target===lb)lbClose()};
function openM(h){mbox.innerHTML='<span class="x" onclick="modal.classList.remove(\'on\')">✕</span>'+h;modal.classList.add('on')}
document.querySelectorAll('.sec h2').forEach(h=>h.onclick=()=>{if(!MOB)h.parentElement.classList.toggle('closed')});
let tx=0;lb.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});lb.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)lbGo(d<0?1:-1)},{passive:true});
document.getElementById('ver').textContent='#'+VER;document.getElementById('asof').textContent='資料截至 '+AS_OF+'｜產出 '+BUILT;
if(MOB){document.querySelector('.r2').insertBefore(document.getElementById('qt'),document.getElementById('fl'));document.getElementById('asof2').textContent='資料截至 '+AS_OF+'｜產出 '+BUILT;document.getElementById('tabbar').innerHTML=TABS.map(x=>`<a data-t="${x[0]}" onclick="showTab('${x[0]}')"><i>${x[1]}</i>${x[2]}</a>`).join('')}
(function(){const h=location.hash.replace('#','').split('&');if(h[1]&&h[1].startsWith('so=')){const s=decodeURIComponent(h[1].slice(3));if(ALL.includes(s))cur=s}if(MOB&&TABS.some(x=>x[0]===h[0]))TAB=h[0]})();
render();if(MOB)showTab(TAB,true);
