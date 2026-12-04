// ══ Mercato ed economia della v1 (dati in data/lanci, mercato1, incentivi, materie, economia, schede; li rifà scripts/migra_mk.js) ══
// Nuove macchine, Trend e normative, Incentivi, Materie prime nell'area Mercato; Offerta e Schede per i commerciali in Concorrenti;
// la pagina Storico del kit riceve in coda quello che la v1 mostrava in «Economia» (pesi, crescita, utile, margine, borsa).
const MKM=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
const mkG=(s,t)=>`<i class="sg s-${s}" title="${esc(t||STAT[s][1])}">${STAT[s][0]}</i>`;
const mkHost=u=>String(u||'').replace(/^https?:\/\/(www\.)?/,'').split('/')[0];
const mkDt=d=>d?String(d).split('-').reverse().join('/'):'';
const mkPf=v=>`<span class="mkpf${/^(Forte|Alta)$/.test(v)?' hi':/^Bassa$/.test(v)?' lo':''}">${esc(v)}</span>`;
const mkPc=v=>v==null?'—':(v>0?'+':'')+String(Math.round(v*10)/10).replace('.',',')+'%';
const mkAz=id=>A.some(a=>a.id===id);
const mkAreaSeg=()=>sseg('lnA',[['all','Tutti'],['mial','Processo (MIAL)'],['mf','Packaging (MF)']],'all');

// ── Nuove macchine ──
const MKLT={estrusione:'Estrusione',pellettatura:'Pellettatura',macinazione:'Macinazione',miscelazione:'Miscelazione',essiccazione:'Essiccazione e raffreddamento',dosaggio:'Dosaggio e pesatura',trasporto:'Trasporto',insacco:'Insacco',palettizzazione:'Palettizzazione',fasciatura:'Fasciatura',confezionamento:'Confezionamento',ispezione:'Ispezione',digitale:'Digitale e software',impianto:'Impianti completi',altro:'Altro'};
const MKYC={2024:'#3a5a85',2025:'#5b9cf0',2026:'#f5a524'};
const mkDet=x=>{const d=x.dati||[],p=x.punti||[];if(!d.length&&!p.length&&!x.nov)return'';
  return`<details class="mkd"><summary>Scheda tecnica</summary>${d.length?`<div class="mkkv">${d.map(v=>`<div><span>${esc(v[0])}</span><b>${esc(v[1])}</b></div>`).join('')}</div>`:''}${p.length?`<ul>${p.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}${x.nov?`<p class="note"><b>Cosa cambia:</b> ${esc(x.nov)}</p>`:''}${x.u2?lk(x.u2,'altra fonte'):''}</details>`};
function mkLanci(){
  const X=D.lanci;if(!X)return ND;const ar=ST.lnA||'all',I=X.items.filter(x=>mkAz(x.id)&&(ar==='all'||x.area===ar));
  const lim=Date.now()-120*864e5,R=N.filter(n=>mkAz(n.id)&&n.id!==ME&&(n.c==='Prodotto'||n.c==='Fiera')&&Date.parse(n.d)>=lim).sort((a,b)=>b.d.localeCompare(a.d));
  const radar=`<div class="card"><h3>Radar prodotto dalle notizie</h3><p class="note">Si aggiorna da solo: notizie e post dei concorrenti classificati come prodotto o fiera negli ultimi 120 giorni. Sono segnali da verificare, non lanci confermati.</p>${R.length?R.slice(0,ST.lnRa?60:10).map(n=>`<div class="mkli"><span class="note">${mkDt(n.d).slice(0,5)}</span><div><b>${esc(nm(n.id))}</b> <span class="mkpf">${esc(n.c)}</span> ${lk(n.u,esc(n.t))} <span class="note">${esc(n.s||'')}</span></div></div>`).join('')+(R.length>10?`<button class="mkmore" data-tg="lnRa:1">${ST.lnRa?'Mostra meno':'Mostra tutti i '+R.length}</button>`:''):'<p class="note">Nessun segnale di prodotto negli ultimi 120 giorni.</p>'}</div>`;
  if(!I.length)return`${mkAreaSeg()}<div class="card note">Nessun lancio per questa scelta.</div>${radar}`;
  const ys=[...new Set(I.map(x=>x.d.slice(0,4)))].sort(),T={};I.forEach(x=>{const t=T[x.tipo]=T[x.tipo]||{n:0},y=x.d.slice(0,4);t.n++;t[y]=(t[y]||0)+1});
  const tk=Object.keys(T).sort((a,b)=>T[b].n-T[a].n),mx=T[tk[0]].n,lt=k=>MKLT[k]||k;
  const tip=`<div class="note">${ys.map(y=>`<span class="mklg"><i style="background:${MKYC[y]||'#8796a8'}"></i>${y}</span>`).join('')}</div>`+tk.map(k=>`<button class="mklb${ST.lnT===k?' on':''}" data-tg="lnT:${k}" aria-pressed="${ST.lnT===k}"><span>${esc(lt(k))}</span><div>${ys.map(y=>{const n=T[k][y]||0;return n?`<i style="width:${100*n/mx}%;background:${MKYC[y]||'#8796a8'}" data-tip="${esc(lt(k)+' · '+y+': '+n+' lanci')}"></i>`:''}).join('')}</div><b>${T[k].n}</b></button>`).join('');
  const C={};I.forEach(x=>C[x.id]=(C[x.id]||0)+1);const ck=Object.keys(C).sort((a,b)=>C[b]-C[a]).slice(0,12),cm=C[ck[0]];
  const who=ck.map(id=>{const tt=[...new Set(I.filter(x=>x.id===id).map(x=>lt(x.tipo)))].join(', ');return`<div class="sbar${id===ME?' me':''}" data-tip="${esc(nm(id)+': '+C[id]+' lanci · '+tt)}"><span>${esc(nm(id))}</span><div style="width:${Math.max(2,C[id]/cm*100)}%"></div><b>${C[id]}</b></div>`}).join('');
  const sel=I.filter(x=>!ST.lnT||x.tipo===ST.lnT).sort((a,b)=>b.d.localeCompare(a.d));
  const list=sel.slice(0,ST.lnT||ST.lnLa?999:10).map(x=>`<div class="mkli"><span class="note">${MKM[+x.d.slice(5,7)-1]} ${x.d.slice(0,4)}</span><div><b>${esc(nm(x.id))}</b> · <b>${esc(x.nome)}</b> <span class="mkpf">${esc(lt(x.tipo))}</span>${x.per?` <span class="note">per ${esc(x.per)}</span>`:''}<br>${esc(x.cosa)} ${mkG(x.s)} ${lk(x.u,'fonte')}${x.f?` <span class="note">· presentata a ${esc(x.f)}</span>`:''}${mkDet(x)}</div></div>`).join('');
  return`${mkAreaSeg()}<div class="card"><h3>Nuove macchine dei concorrenti</h3><p class="note">I lanci annunciati dal 2024 a oggi, uno per macchina, con la fonte. Mostra quali tipologie si muovono e chi spinge di più. Tocca una tipologia per vedere le macchine.</p>
  <div class="maprow"><div><h3>Lanci per tipologia e anno</h3>${tip}</div><div><h3>Chi lancia di più</h3>${who}</div></div>
  <h3 style="margin-top:14px">${ST.lnT?`${esc(lt(ST.lnT))} · ${sel.length} macchine <button class="lnk" data-st="lnT:" style="color:var(--ac)">mostra tutte</button>`:'Ultimi lanci'}</h3>${list}${!ST.lnT&&sel.length>10?`<button class="mkmore" data-tg="lnLa:1">${ST.lnLa?'Mostra meno':'Mostra tutti i '+sel.length+' lanci'}</button>`:''}
  <p class="note">${mkG('dic')} Dichiarato: comunicato o pagina dell'azienda, rivista di settore o fiera. Raccolta del ${mkDt(X.at)}: copre i lanci con un annuncio pubblico trovato, non tutto il catalogo. Il filtro in alto (Processo / Packaging) vale anche per i temi di sviluppo nella pagina Trend e normative.</p></div>${radar}`;
}

// ── Trend e normative (con i temi di sviluppo) ──
function mkSvil(){
  const M=D.mercato1,S=(M.svil||{}).t||[],X=(D.lanci||{}).items||[];if(!S.length)return'<div class="card note">Temi non ancora caricati.</div>';
  const ar=ST.lnA||'all',BY={},TR={},NR={};X.forEach(x=>BY[x.nome]=x);M.trend.forEach(t=>TR[t.t]=t);M.norm.forEach(t=>NR[t.t]=t);
  const R=S.map(t=>{const ln=t.ln.map(n=>BY[n]).filter(x=>x&&mkAz(x.id)&&(ar==='all'||x.area===ar));return{t,co:ln.filter(x=>x.id!==ME),me:ln.filter(x=>x.id===ME),tr:t.tr.filter(n=>TR[n]),nr:t.nr.filter(n=>NR[n])}})
    .filter(r=>r.co.length||r.me.length||ar==='all'||(ar==='mial'?r.t.mi:r.t.mf)).sort((a,b)=>(b.co.length+b.tr.length+b.nr.length)-(a.co.length+a.tr.length+a.nr.length));
  const mx=Math.max(1,...R.map(r=>r.co.length)),gap=R.filter(r=>r.co.length>=3&&!r.me.length),me=sn(ME);
  const lkx=x=>`<a href="${esc(x.u)}" target="_blank" rel="noopener"><b>${esc(nm(x.id))}</b> ${esc(x.nome)}</a>`;
  return`<div class="card"><h3>Cosa chiede il mercato alle prossime macchine</h3><p class="note">Incrocia i lanci dei concorrenti (pagina Nuove macchine), i trend e le normative qui sotto in temi di sviluppo. Per ogni tema: chi ci sta lavorando, i numeri da battere, cosa lo spinge e un'idea per MIAL e MF TECNO. Tocca un tema per aprirlo.</p>
  ${gap.length?`<p class="mkgap">${mkG('val')} <b>Dove i concorrenti si muovono e ${esc(me)} non ha lanci pubblici</b> (almeno 3 lanci concorrenti dal 2024): ${gap.map(r=>esc(r.t.t)+' ('+r.co.length+')').join(', ')}.</p>`:''}
  ${R.map(r=>{const t=r.t,nco=new Set(r.co.map(x=>x.id)).size;
    const bm=t.bm.map(v=>{const x=BY[v[0]];if(!x||!mkAz(x.id)||(ar!=='all'&&x.area!==ar))return'';const d=(x.dati||[]).find(q=>q[0]===v[1]);return d?`<div><span>${esc(d[0])}</span><b>${esc(d[1])}</b><em>${esc(nm(x.id))} ${esc(x.nome)}</em></div>`:''}).join('');
    const why=r.tr.map(n=>`<li>Trend: ${esc(TR[n].t)} <span class="note">(${esc(TR[n].f.toLowerCase())})</span></li>`).concat(r.nr.map(n=>{const x=NR[n];return`<li>Norma: ${lk(x.u,esc(x.t))} <span class="note">(priorità ${esc(x.p.toLowerCase())}, ${esc(x.da)})</span></li>`})).join('');
    const idea=[ar!=='mf'&&t.mi?['MIAL',t.mi]:null,ar!=='mial'&&t.mf?['MF TECNO',t.mf]:null].filter(Boolean).map(v=>`<p><b>${v[0]}:</b> ${esc(v[1])}</p>`).join('');
    return`<details class="mksv"><summary><div><b>${esc(t.t)}</b><span class="note">${esc(t.q)}</span></div><div class="mkss"><span><i style="width:${Math.max(2,90*r.co.length/mx)}px"></i>${r.co.length} lanci di ${nco} concorrenti</span><span>${r.tr.length} trend</span><span>${r.nr.length} normative</span><span class="${r.me.length?'ok':'mkno'}">${esc(me)}: ${r.me.length?r.me.map(x=>esc(x.nome)).join(', '):'nessun lancio'}</span></div></summary><div class="mksb">
    ${r.co.length||r.me.length?`<h4>Chi ci lavora</h4><div class="mksl">${r.co.concat(r.me).map(lkx).join('')}</div>`:''}${bm?`<h4>Numeri da battere</h4><div class="mkkv">${bm}</div>`:''}${why?`<h4>Cosa lo spinge</h4><ul>${why}</ul>`:''}${idea?`<h4>Idea di sviluppo ${mkG('val')}</h4>${idea}`:''}</div></details>`}).join('')}
  <p class="note">${mkG('dic')} I lanci e i loro numeri sono dichiarati dalle aziende (schede tecniche nella pagina Nuove macchine). ${mkG('val')} Valutazione: l'assegnazione dei lanci ai temi e le idee di sviluppo, ricavate dalle conseguenze per le macchine dei trend e delle normative. «Nessun lancio» vuol dire che non c'è un annuncio pubblico dal 2024, non che la funzione manchi nelle macchine.</p></div>`;
}
function mkNorm(){
  const M=D.mercato1;if(!M)return ND;const f=ST.mkF||'all',F=[['all','Tutti'],['Mangimi','Mangimi'],['Acquafeed','Acquafeed'],['Pet food','Pet food'],['Trasversale','Trasversali'],['Nuove proteine','Nuove proteine']];
  const cnt=k=>k==='all'?M.trend.length:M.trend.filter(t=>t.set.includes(k)).length;
  const tr=M.trend.filter(t=>f==='all'||t.set.includes(f)).map(t=>{const nv=t.src.filter(x=>x.s==='ver').length,s=nv===t.src.length?'ver':'dic';
    return`<details class="mkx"><summary>${mkPf(t.f)}<b>${esc(t.t)}</b><span class="note">${esc(t.set)}</span>${mkG(s,STAT[s][1]+(s==='dic'&&nv?' · '+nv+' fonti ufficiali su '+t.src.length:''))}</summary><div class="mkxb"><p><span class="mkk">Evidenza ${mkG(s)}</span>${esc(t.ev)}</p><p><span class="mkk">Per le macchine ${mkG('val')}</span>${esc(t.mac)}</p><p class="note">Fonti: ${t.src.map(x=>lk(x.u,esc(mkHost(x.u)))+' '+mkG(x.s)).join(' · ')} · data fonte ${esc(t.d)}</p></div></details>`}).join('');
  const nr=M.norm.map(n=>`<details class="mkx"><summary>${mkPf(n.p)}<b>${esc(n.t)}</b><span class="note">${esc(n.da)}</span>${mkG(n.s)}</summary><div class="mkxb"><p><span class="mkk">Cosa chiede ${mkG(n.s)}</span>${esc(n.req)}</p><p><span class="mkk">Impatto sulle macchine ${mkG('val')}</span>${esc(n.imp)}</p><p class="note">Verifica: ${esc(n.ver)}<br>Fonte: ${lk(n.u,esc(mkHost(n.u)))}</p></div></details>`).join('');
  return`${mkAreaSeg()}${mkSvil()}<div class="card"><h3>Trend di mercato</h3><div class="seg" role="group">${F.map(([k,l])=>`<button data-st="mkF:${k}" aria-pressed="${f===k}">${esc(l)} <b>${cnt(k)}</b></button>`).join('')}</div>${tr||'<p class="note">Nessun trend per questo settore.</p>'}</div>
  <div class="card"><h3>Normative in arrivo</h3>${nr}</div>
  <p class="note">${mkG('ver')} Verificato: fonte ufficiale (Commissione UE, EUR-Lex, MIMIT, FEFAC, FAO, FEDIAF, NFPA). ${mkG('dic')} Dichiarato: comunicato dell'azienda, testata di settore o sondaggio di terzi (anche i dati Alltech, letti su una testata e non sul sito Alltech). Un trend è verificato solo se lo sono tutte le sue fonti. ${mkG('val')} Valutazione: forza del trend, priorità e conseguenze per le macchine. Fonte: ${esc(M.from)}, aggiornato al ${esc(M.at)}.</p>`;
}

// ── Incentivi ──
const MKIN={IT:'Italia',DE:'Germania',FR:'Francia',ES:'Spagna',GB:'Regno Unito',US:'Stati Uniti',CA:'Canada',EU:'Unione europea'};
function mkInc(){
  const X=D.incentivi;if(!X)return ND;const I=X.i,cs=[...new Set(I.map(r=>r.c))],f=ST.mkInP||'',x0=X.x0,W=X.x1+1-x0,now=(+X.at.slice(0,4))+(+X.at.slice(5,7)-1)/12,nw=(now-x0)/W*100;
  const pos=(m,d)=>{if(!m)return d;const v=(+m.slice(0,4))+(+m.slice(5,7)-1)/12;return Math.max(0,Math.min(100,(v-x0)/W*100))};
  const ax=`<div class="mkin mkax"><span></span><div class="mkbx">${Array.from({length:W},(_,i)=>`<span style="left:${i/W*100}%">${x0+i}</span>`).join('')}<i class="mknw" style="left:${nw}%" title="Oggi"></i></div></div>`;
  const rows=I.filter(r=>!f||r.c===f).map(r=>{const a=pos(r.a,0),b=r.b?pos(r.b.slice(0,4)+'-'+('0'+(+r.b.slice(5,7)+1)).slice(-2),100):100,pr=r.st!=='attivo',per=(r.a?mkDt(r.a):'già in vigore')+' → '+(r.b?mkDt(r.b):'senza scadenza');
    return`<div class="mkin"><div><div><b class="mkcc">${esc(r.c)}</b> ${esc(r.n)} <span class="mkib ${pr?'pr':'ok'}">${({proposto:'proposto',inarrivo:'in arrivo'})[r.st]||'attivo'}</span> <span class="mkib">${esc(r.t)}</span></div><div>${esc(r.v)}</div><p class="note">${esc(r.w)} ${esc(r.d)} ${mkG(r.s)} Fonte: ${lk(r.u,esc(r.f))}</p></div><div class="mkbx"><i class="mkbar${pr?' pr':''}${r.b?'':' op'}" style="left:${a}%;width:${Math.max(1.5,b-a)}%" data-tip="${esc(per)}"></i><i class="mknw" style="left:${nw}%"></i></div></div>`}).join('');
  return`<div class="card"><h3>Incentivi per paese</h3><div class="ctl"><select data-sel="mkInP" aria-label="Paese"><option value="">Tutti i paesi (${I.length})</option>${cs.map(c=>`<option value="${c}"${f===c?' selected':''}>${esc(MKIN[c]||c)}</option>`).join('')}</select></div>${ax}${rows}
  <p class="note">${mkG('ver')} fonte ufficiale, ${mkG('dic')} sito di consulenza fiscale o testata, letti il ${mkDt(X.at)}. La barra mostra il periodo in cui va fatto l'investimento; sfumata a destra = senza scadenza, tratteggiata = proposta non ancora legge o bando non ancora aperto. UE comprende i fondi europei gestiti dalle regioni (FEASR, FESR). Le regole cambiano spesso: prima di citarle a un cliente verificare la fonte.</p></div>`;
}

// ── Materie prime ──
const mpCh=(s,n)=>{const i=s.length-1,o=s[i-n];return o&&o[1]&&s[i][1]!=null?100*(s[i][1]/o[1]-1):null};
const mpAvg=(s,n)=>{const a=s.slice(-n).map(x=>x[1]).filter(v=>v!=null);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null};
const mpF=(v,u)=>(v>=100?Math.round(v).toLocaleString('it-IT'):v.toFixed(2).replace('.',','))+' '+u;
const mpP=v=>v==null?'—':(v>0.5?'+':v<-0.5?'−':'')+Math.abs(v).toFixed(0)+'%';
const mpC=v=>v==null?'var(--mut)':v>=10?'var(--grn)':v<=-10?'var(--red)':'var(--mut)';
const mpLab=v=>v==null?'senza dato':v>=10?'in salita':v<=-10?'in calo':'stabile';
const mpMon=s=>{const p=s.split('-');return MKM[+p[1]-1]+' '+p[0]};
const mpSpark=(s,col)=>{const a=s.map(x=>x[1]),v=a.filter(x=>x!=null),mn=Math.min(...v),r=Math.max(...v)-mn||1;let d='';a.forEach((y,i)=>{if(y!=null)d+=(d?'L':'M')+(i/(a.length-1)*160).toFixed(1)+','+(32-(y-mn)/r*30).toFixed(1)});return`<svg viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="${col}" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`};
const mpAreas=()=>{const X=D.materie.aree||{},P={},L=(X.p||[]).map(p=>P[p[0]]={k:p[0],n:'Area '+p[0]+' ('+p[1]+')',c:p[2]});return{L,of:c=>{const k=(X.c||{})[c];return Array.isArray(k)?null:P[k]||null}}};
function mpChart(m){const W=760,H=250,l=50,r=10,t=10,b=24,S=[[m.vn||'Prezzo',m.s,'#5b9cf0']].concat((m.v||[]).map((v,i)=>[v[0],v[1],['#c678dd','#2ec4b6'][i]])),all=S.flatMap(x=>x[1].map(p=>p[1]).filter(v=>v!=null)),mn=Math.min(...all)*.95,mx=Math.max(...all)*1.03,n=m.s.length,av=mpAvg(m.s,60);
  const X=i=>l+i/(n-1)*(W-l-r),Y=v=>t+(1-(v-mn)/(mx-mn))*(H-t-b);let h='';
  for(let k=0;k<=4;k++){const v=mn+(mx-mn)*k/4,y=Y(v);h+=`<line x1="${l}" x2="${W-r}" y1="${y}" y2="${y}" class="gl"/><text x="${l-6}" y="${y+4}" text-anchor="end">${v>=100?Math.round(v).toLocaleString('it-IT'):v.toFixed(2).replace('.',',')}</text>`}
  m.s.forEach((p,i)=>{if(p[0].slice(5)==='01')h+=`<text x="${X(i)}" y="${H-6}" text-anchor="middle">${p[0].slice(0,4)}</text>`});
  if(av!=null)h+=`<line x1="${X(Math.max(0,n-60))}" x2="${X(n-1)}" y1="${Y(av)}" y2="${Y(av)}" stroke="#8796a8" stroke-dasharray="4 4"/>`;
  S.slice().reverse().forEach(x=>{let d='';x[1].forEach((p,i)=>{if(p[1]!=null)d+=(d?'L':'M')+X(i).toFixed(1)+','+Y(p[1]).toFixed(1)});h+=`<path d="${d}" fill="none" stroke="${x[2]}" stroke-width="${x[1]===m.s?2.2:1.5}"/>`});
  h+=`<circle cx="${X(n-1)}" cy="${Y(m.s[n-1][1])}" r="3.5" fill="#5b9cf0"/>`;
  const cw=(W-l-r)/(n-1);m.s.forEach((p,i)=>{h+=`<rect x="${(X(i)-cw/2).toFixed(1)}" y="${t}" width="${cw.toFixed(1)}" height="${H-t-b}" fill="transparent" data-tip="${esc(mpMon(p[0])+S.map(x=>{const q=x[1][i];return q&&q[1]!=null?' · '+x[0]+': '+mpF(q[1],m.u):''}).join(''))}"/>`});
  return`<svg class="ch" viewBox="0 0 ${W} ${H}" role="img">${h}</svg><div class="note">${S.map(x=>`<span class="mklg"><i style="background:${x[2]}"></i>${esc(x[0])}</span>`).join('')}${av!=null?'<span class="mklg"><i style="background:#8796a8"></i>media degli ultimi 5 anni</span>':''}</div>`}
function mkMat(){
  const X=D.materie;if(!X||!X.m)return ND;const g=ST.mpg||'all',L=X.m.filter(m=>g==='all'||m.g===g),k=L.some(m=>m.k===ST.mpk)?ST.mpk:L[0].k;
  const cards=L.map(m=>{const s=m.s,c12=mpCh(s,12),col=mpC(c12);return`<button class="mpc${m.k===k?' on':''}" data-st="mpk:${m.k}" aria-pressed="${m.k===k}"><div><b>${esc(m.n)}</b><span style="color:${col};font-weight:700">${mpP(c12)}</span></div><small>${mpF(s[s.length-1][1],m.u)} · 3 mesi ${mpP(mpCh(s,3))}</small>${mpSpark(s,col)}</button>`}).join('');
  const m=X.m.find(x=>x.k===k),s=m.s,lp=s[s.length-1],c12=mpCh(s,12),av=mpAvg(s,60),AR=mpAreas(),pr=m.pr.top,byA={};
  pr.forEach(t=>{const a=AR.of(t[0]);if(a)byA[a.k]=(byA[a.k]||0)+t[1]});const ta=AR.L.filter(a=>byA[a.k]).sort((x,y)=>byA[y.k]-byA[x.k])[0];
  const sum=`${esc(m.n)} a ${mpMon(lp[0])}: <b>${mpF(lp[1],m.u)}</b>, ${mpP(c12)} in 12 mesi (${mpLab(c12)})${av?', '+mpP(100*(lp[1]/av-1))+' rispetto alla media dei 5 anni':''}. Il primo produttore è ${esc(pr[0][0])} con il ${String(pr[0][1]).replace('.',',')}% del mondo${ta?'; l\'area commerciale che ne copre di più è '+esc(ta.n)+' ('+Math.round(byA[ta.k])+'%)':''}.<p>${mkG('val')} <b>Chi ci guadagna se sale:</b> ${esc(m.chi)}<br>${mkG('val')} <b>Macchine coinvolte:</b> ${esc(m.mac)}</p>`;
  const SH=Object.fromEntries(pr),mxs=pr[0][1],Wd=D.world;
  const map=Wd?`<svg class="ch" viewBox="0 0 ${Wd.W} ${Wd.H}" role="img">${Wd.c.map(c=>{const v=SH[c.n],a=AR.of(c.n);return`<path d="${c.d}" fill="${v?'#2ec4b6':'var(--p2)'}" fill-opacity="${v?(.3+.7*v/mxs).toFixed(2):1}" stroke="var(--bg)" stroke-width=".4"${v?` data-tip="${esc(c.n+': '+String(v).replace('.',',')+'% della produzione mondiale di '+m.n.toLowerCase()+' ('+m.pr.y+')'+(a?' · '+a.n:''))}"`:''}/>`}).join('')}</svg>`:'';
  const prow=pr.map(t=>{const a=AR.of(t[0]);return`<div class="mppr"><span>${esc(t[0])}</span><u><i style="width:${(100*t[1]/mxs).toFixed(0)}%"></i></u><b>${String(t[1]).replace('.',',')}%</b><span style="color:${a?a.c:'var(--mut)'}">${a?esc(a.n):'—'}</span></div>`}).join('');
  const rows=AR.L.map(p=>{const it=[];X.m.forEach(q=>{let sh=0;const cs=[];q.pr.top.forEach(t=>{const a=AR.of(t[0]);if(a&&a.k===p.k){sh+=t[1];cs.push(t[0])}});if(sh>=5)it.push({m:q,sh,cs,c:mpCh(q.s,12)})});it.sort((x,y)=>(y.c||0)-(x.c||0));return{p,it,up:it.filter(o=>o.c>=10).reduce((x,o)=>x+o.sh,0)}}).sort((x,y)=>y.up-x.up);
  const ars=rows.map(r=>`<div><b style="color:${r.p.c}">${esc(r.p.n)}</b> <span class="note">${r.it.filter(o=>o.c>=10).length} in salita su ${r.it.length}</span>${r.it.length?r.it.map(o=>`<button class="mpi" data-st="mpk:${o.m.k};mpg:all"><span style="color:${mpC(o.c)}">${mpP(o.c)}</span>${esc(o.m.n)} <span class="note">· ${Math.round(o.sh)}% del mondo (${esc(o.cs.slice(0,3).join(', '))}${o.cs.length>3?'…':''})</span></button>`).join(''):'<p class="note">Nessuna materia prima con almeno il 5% della produzione nei paesi dell\'area.</p>'}</div>`).join('');
  return`<div class="card"><h3>Come vanno i prezzi</h3>${sseg('mpg',[['all','Tutte'],...X.g],'all')}<p class="note">Prezzo dell'ultimo mese, variazione in 12 mesi (in grande) e in 3 mesi. Tocca una materia prima per vedere grafico e paesi.</p><div class="mpg">${cards}</div></div>
  <div class="maprow"><div class="card"><h3>${esc(m.n)}: andamento dal 2021 (${esc(m.u)})</h3>${mpChart(m)}<div class="note" style="margin-top:6px">${sum}</div></div><div class="card"><h3>Dove si produce</h3>${map}${prow}</div></div>
  <div class="card"><h3>Aree commerciali: quali materie prime pesano e come vanno</h3><p class="note">Per ogni area di MF TECNO, le materie prime di cui l'area ha almeno il 5% della produzione mondiale (contando i primi 10 paesi produttori), in ordine di variazione del prezzo in 12 mesi. Prima le aree con più produzione di materie in salita.</p><div class="mpa">${ars}</div></div>
  <p class="note">${mkG('ver')} Prezzi: ${lk(X.src.p[1],esc(X.src.p[0]))}. ${mkG('ver')} Paesi produttori: ${lk(X.src.f[1],esc(X.src.f[0]))}. ${esc(X.note)} ${mkG('int')} ${esc(X.aree.n)}. ${mkG('val')} «In salita» = almeno +10% in 12 mesi, «in calo» = almeno −10%. Chi ci guadagna, macchine coinvolte e lettura per area sono valutazioni: un prezzo alto aiuta chi produce la materia prima ma pesa su chi la compra (per esempio mais e soia per i mangimifici).</p>`;
}

// ── Offerta e catalogo (matrice «chi fa cosa» della v1, voti 0-5 in aziende[].v1.s) ──
const MKAR=['Chiavi in mano','Mangimi','Pet food','Estrusione','Trasporto','Packaging'];
const mkS=id=>((A.find(a=>a.id===id)||{}).v1||{}).s,mkEst=id=>((A.find(a=>a.id===id)||{}).v1||{}).est||[];
const mkOv=id=>{const m=mkS(ME),b=mkS(id);if(!m||!b)return 0;let t=0,s=0;for(let i=0;i<6;i++){s+=m[i];t+=Math.min(m[i],b[i])}return s?100*t/s:0};
const mkF=(id,k)=>((A.find(a=>a.id===id)||{}).f||{})[k];
function mkOff(){
  const L=A.filter(a=>mkS(a.id)).map(a=>a.id).sort((a,b)=>a===ME?-1:b===ME?1:mkOv(b)-mkOv(a)),mxp=Math.max(1,...L.map(id=>(mkF(id,'prd')||[0])[0]));
  const rows=L.map(id=>{const s=mkS(id),e=mkEst(id),ov=mkOv(id),p=mkF(id,'prd'),tk=mkF(id,'tk');
    return`<tr${id===ME?' class="me"':''}><td><a href="#dossier" data-st="dz:${id}">${esc(nm(id))}</a></td>${MKAR.map((ar,i)=>{const st=e.includes(i)?'est':'val',r=s[i]?3+s[i]*2.3:2;return`<td data-tip="${esc(nm(id)+' · '+ar+': '+s[i]+'/5 · '+STAT[st][1])}"><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="${r}" fill="${s[i]?(id===ME?'var(--me)':'var(--ac)'):'var(--ln)'}" fill-opacity="${s[i]?(id===ME?.85:.45):1}"${s[i]?` stroke="${id===ME?'var(--me)':'var(--ac)'}"`:''}${st==='est'&&s[i]?' stroke-dasharray="2 2"':''}/></svg></td>`}).join('')}
    <td>${id===ME?'—':`<b style="color:${ov>=60?'var(--red)':ov>=45?'var(--me)':'var(--mut)'}">${Math.round(ov)}%</b>`}</td><td style="text-align:left">${p?`<span class="mkpb"><i style="width:${70*p[0]/mxp}px"></i>${p[0]} ${so({s:p[1],n:p[2]})}</span>`:'<span class="na">—</span>'}</td><td>${tk?(tk[0]?'<span class="ok">✓</span>':'<span class="mkno">✕</span>')+' '+so({s:tk[1],n:tk[2]}):'<span class="na">·</span>'}</td></tr>`}).join('');
  return`<div class="card tw"><table class="mkmx"><thead><tr><th>Azienda</th>${MKAR.map(a=>`<th>${a}</th>`).join('')}<th>Sovrapp.</th><th>Famiglie a catalogo</th><th>Linee complete</th></tr></thead><tbody>${rows}</tbody></table>
  <p class="note">Cerchi: voti 0–5 su fonti pubbliche ${mkG('val')} (tratteggiati = stima ${mkG('est')}). Sovrapposizione = quanto dell'offerta di ${esc(nm(ME))} (le sei aree) copre anche il concorrente ${mkG('val')}: rossa oltre il 60%, arancio oltre il 45%. Catalogo e linee complete: dai siti ufficiali. Ordinato per sovrapposizione.</p></div>`;
}

// ── Schede per i commerciali ──
const mkPcol=v=>v>=55?'var(--red)':v>=40?'var(--me)':'var(--ac)';
function mkSch(){
  const X=D.schede;if(!X)return ND;const P=press(),m=mkS(ME),SBF=['ima'];if(!P.length||!m)return ND;
  let L=P.slice(0,8).concat(P.slice(8).filter(o=>SBF.includes(o.id)));
  const cr=X.crit,eo=(id,i)=>X.est.includes(i)||mkEst(id).includes(i);
  const nmC=(ix,id,b)=>ix.sort((p,q)=>Math.abs(b[q]-m[q])-Math.abs(b[p]-m[p])).slice(0,3).map(i=>`<li>${esc(cr[i])} <span class="note">${m[i]} vs ${b[i]}${eo(id,i)||eo(ME,i)?' ◌':''}</span></li>`).join('')||'<li class="note">nessuno</li>';
  const mt=(X.az[ME]||{}).tech;
  const card=o=>{const id=o.id,b=mkS(id);if(!b)return'';const z=X.az[id]||{},a=A.find(x=>x.id===id),rv=mkF(id,'rev'),em=mkF(id,'emp'),fi=[],ti=[],le=[];
    cr.forEach((c,i)=>{if(m[i]>=3&&b[i]>=3)fi.push(i);if(b[i]-m[i]>=1)ti.push(i);if(m[i]-b[i]>=1)le.push(i)});
    const s0=evs(id).find(x=>new Date(x.d)<=new Date()),t=z.tech,v=z.voci;
    return`<div class="mksc" style="--sc:${mkPcol(o.v)}"><span class="mkov" title="sovrapposizione con la nostra offerta">${Math.round(mkOv(id))}%</span><h4><a href="#dossier" data-st="dz:${id}">${esc(nm(id))}</a></h4><p class="note">${esc((a.v1||{}).sub||'')}${rv?' · ricavi '+fmt(rv[0],{dec:1,u:'M€'}):''}${em?' · '+fmt(em[0])+' dipendenti':''} · pressione ${Math.round(o.v)}/100 ${mkG('val')}</p>
    <div class="mkk" style="color:var(--red)">⚔ Dove vi scontrate</div><ul>${nmC(fi,id,b)}</ul><div class="mkk" style="color:var(--grn)">↗ Dove sono più forti</div><ul>${nmC(ti,id,b)}</ul><div class="mkk" style="color:var(--me)">★ Dove ${esc(sn(ME))} è avanti</div><ul>${nmC(le,id,b)}</ul>
    ${z.msg&&z.msg.length?`<div class="mkk" style="color:var(--ac)">❞ Cosa comunicano</div><div>${z.msg.map(x=>esc(x[0])+' <span class="note">'+x[1]+'%</span>').join(' · ')}</div>`:''}
    ${t?`<div class="mkk" style="color:#b48cf2">⚙ Tecnologia comunicata</div><div><b>${t.l}</b> · ${t.sh}% dei messaggi${t.t.length?' · '+t.t.map(esc).join(', '):''}${mt?` <span class="note">(${esc(sn(ME))} ${mt.l.toLowerCase()}, ${mt.sh}%)</span>`:''}</div>`:''}
    ${z.ads?`<p class="note">Annunci Google attivi: <b>${z.ads.act}</b>${z.ads.n?' su '+z.ads.n+' in archivio':''}</p>`:''}
    ${v&&(v.media!=null||v.neg.length)?`<div class="mkk">☷ Cosa dicono i loro clienti</div><div>${v.media!=null?'Google Maps '+String(v.media).replace('.',',')+'/5 su '+v.tot+' recensioni':''}${v.neg.length?(v.media!=null?' · ':'')+'critiche su: '+v.neg.map(esc).join(', '):''}</div>`:''}
    ${s0?`<div class="mkk">◷ Ultima novità</div><div>${dt(s0.d)} · ${lk(s0.u,esc(s0.t))}</div>`:''}</div>`};
  return`<p class="note">Gli 8 concorrenti che oggi premono di più su ${esc(nm(ME))} (indice di pressione della pagina Pressione competitiva), più IMA sempre presente. Voti 0–5 e temi sono valutazioni automatiche (○/◌): da verificare in trattativa. Le risposte alle obiezioni vanno scritte dal team commerciale; le battlecard già scritte sono in fondo.</p><div class="mksg">${L.map(card).join('')}</div>
  <p class="note">${mkG('val')} Voti 0–5 su 13 criteri dalla v1 (◌ = giudizio soggettivo). Temi dei messaggi e tecnologia: post e annunci letti il ${mkDt(X.at)}. Annunci: libreria pubblica degli annunci Google. Clienti: recensioni Google Maps, solo il voto medio e i temi delle critiche. Ultima novità: notizie e OSINT del cruscotto.</p>
  ${(D.sales&&D.sales.batt||[]).length?`<div class="card"><h3>Battlecard: come rispondere a ogni concorrente ${mkG('val')}</h3><div class="bgrid">${D.sales.batt.map(x=>`<div class="bc"><h4>${esc(nm(x.id))}</h4><p><b>Su cosa puntano</b> ${esc(x.loro||'')}</p><p><b>Dove vinciamo</b> ${esc(x.noi||'')}</p><p><b>Cosa dire</b> ${esc(x.risposta||'')}</p></div>`).join('')}</div><p class="note">Dall'Analisi Sales (scritta da un agente, valutazione).</p></div>`:''}`;
}

// ── Economia: in coda alla pagina Storico del kit ──
function mkEco(){
  const E=D.economia||{},MT=k=>MET.find(x=>x.k===k),has=k=>A.filter(a=>a.f&&a.f[k]&&typeof a.f[k][0]==='number');
  const tk=ST.mkTm||'rev',tm=MT(tk),tr=has(tk),no=A.filter(a=>!tr.includes(a)).map(a=>a.nome),mv=mkF(ME,tk),top=tr.slice().sort((a,b)=>b.f[tk][0]-a.f[tk][0])[0];
  const tnote=mv&&top&&top.id!==ME?`Il più grande, ${esc(nm(top.id))}, vale <b>${String(Math.round(top.f[tk][0]/mv[0]*10)/10).replace('.',',')} volte</b> ${esc(nm(ME))} per ${esc(tm.l.toLowerCase())}. `:'';
  const sbar=(r,f,col)=>{const mx=Math.max(...r.map(x=>Math.abs(x[1])),1);return r.map(x=>`<div class="sbar${x[0]===ME?' me':''}"><span>${esc(nm(x[0]))}</span><div style="width:${Math.max(1,Math.abs(x[1])/mx*100)}%;${col?'background:'+col(x[1]):''}"></div><b>${f(x[1])} ${so({s:x[2],n:x[3]})}</b></div>`).join('')};
  const rows=k=>has(k).map(a=>[a.id,a.f[k][0],a.f[k][1],a.f[k][2]]).sort((a,b)=>b[1]-a[1]),miss=k=>A.filter(a=>!has(k).includes(a)).map(a=>a.nome);
  // serie in più rispetto al kit: utile netto dai bilanci, poi le fotografie dei numeri salvate dalla v1
  const H=D.storico||{},SN=E.snap||{},HM={prof:['Utile netto','M€',1],li:['Follower LinkedIn','',0],ig:['Follower Instagram','',0],yt:['Iscritti YouTube','',0],prd:['Famiglie a catalogo','',0],cty:['Paesi serviti','',0]};
  const hk=HM[ST.mkHk]?ST.mkHk:'prof',hm=ST.mkHm||'v',hq=ST.mkHq||'all',M=HM[hk];
  const ser=id=>M[2]?((H[id]||{})[hk]||[]).map(p=>({x:p[0],v:p[1],s:p[2],n:p[3],u:p[4]})):Object.keys(SN).sort().map(d=>{const q=(SN[d][id]||{})[hk];return q&&{x:d,v:q[0],s:q[1],n:'fotografia del '+mkDt(d)}}).filter(Boolean);
  let S=A.map(a=>({id:a.id,nm:a.nome,p:ser(a.id)})).filter(r=>r.p.length&&!(hm==='i'&&(r.p.length<2||!r.p[0].v)));
  const meS=S.find(r=>r.id===ME),last=r=>r.p[r.p.length-1].v;
  if(hq==='me')S=S.filter(r=>r.id===ME);else if(hq==='sim'&&meS)S=S.filter(r=>r.id===ME||(last(r)<=last(meS)*4&&last(r)>=last(meS)/4));
  const LS=S.map(r=>({id:r.id,nm:r.nm,pts:r.p.map(q=>[M[2]?q.x:q.x.slice(5).split('-').reverse().join('/'),hm==='i'?q.v/r.p[0].v*100:q.v])}));
  const XS=[...new Set(S.flatMap(r=>r.p.map(q=>q.x)))].sort();const cagr=r=>{const a=r.p[0],z=r.p[r.p.length-1],yy=M[2]?z.x-a.x:0;return yy>=1&&a.v>0&&z.v>0?(Math.pow(z.v/a.v,1/yy)-1)*100:null};
  const ff=v=>v.toLocaleString('it-IT',{maximumFractionDigits:Math.abs(v)<100?1:0});
  const hist=`<div class="card"><h3>Altre serie storiche</h3>${sseg('mkHk',Object.entries(HM).map(([k,x])=>[k,x[0]]),'prof')}${sseg('mkHm',[['v','Valori'],['i','Indice (primo anno = 100)']],'v')}${sseg('mkHq',[['all','Tutte'],['me','Solo '+sn(ME)],['sim','Taglia simile a '+sn(ME)]],'all')}
    ${LS.length?(M[2]&&!LS.some(s=>s.pts.some(q=>q[1]<0))?hlSeg(LS.map(s=>s.id))+line(LS,ff):`<div class="tw"><table><thead><tr><th>Azienda</th>${XS.map(d=>`<th>${M[2]?d:mkDt(d)}</th>`).join('')}</tr></thead><tbody>${S.map(r=>`<tr${r.id===ME?' class="me"':''}><td>${esc(r.nm)}</td>${XS.map(d=>{const q=r.p.find(x=>x.x===d);return`<td>${q?ff(hm==='i'?q.v/r.p[0].v*100:q.v)+' '+so({s:q.s,n:q.n}):'<span class="na">—</span>'}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>${M[2]?'<p class="note">Ci sono anni in perdita: i valori sono in tabella perché il grafico parte da zero.</p>':''}`)
      +`<div class="tw"><table><thead><tr><th>Azienda</th><th>Ultimo valore</th><th>Crescita media annua</th></tr></thead><tbody>${S.slice().sort((a,b)=>(b.id===ME)-(a.id===ME)||last(b)-last(a)).map(r=>{const z=r.p[r.p.length-1],g=cagr(r);return`<tr${r.id===ME?' class="me"':''}><td>${esc(r.nm)}</td><td>${lk(z.u,ff(z.v)+(M[1]?' '+M[1]:''))} ${so({s:z.s,n:(M[2]?z.x+' · ':'')+(z.n||'')})}</td><td>${g==null?'<span class="na">—</span>':(g>=0?'+':'')+g.toFixed(1).replace('.',',')+'%'}</td></tr>`}).join('')}</tbody></table></div>`
      :'<p class="note">Nessun dato storico per questo indicatore con questo filtro.</p>'}
    <p class="note">${M[2]?'Dai bilanci: nessun anno è stimato. ':'Fotografie dei numeri salvate dalla v1 a ogni aggiornamento ('+Object.keys(SN).sort().map(mkDt).join(', ')+'): lo storico cresce da qui in avanti. '}«Taglia simile» = ultimo valore fra un quarto e quattro volte quello di ${esc(nm(ME))}. Crescita media annua = dal primo all'ultimo anno disponibile.${A.length-S.length&&hq==='all'?' Senza dati'+(hm==='i'?' sufficienti':'')+': '+esc(A.filter(a=>!S.some(r=>r.id===a.id)).map(a=>a.nome).join(', '))+'.':''}</p></div>`;
  const bq=(E.borsa||{}).q||{};
  return`<h2 class="pgh">Economia e scala</h2><div class="card"><h3>Quanto pesa ognuno</h3>${sseg('mkTm',[['rev','Ricavi'],['emp','Dipendenti'],['li','Follower LinkedIn'],['cty','Paesi serviti']],'rev')}</div>${tmapC(tr,tm)}<p class="note">${tnote}${no.length?'Senza dato: '+esc(no.join(', ')):''}</p>
  <div class="maprow"><div class="card"><h3>Crescita dei ricavi (ultimo anno disponibile)</h3>${sbar(rows('gro'),v=>mkPc(v),v=>v>=0?'var(--grn)':'var(--red)')}<p class="note">Dato non pubblico per: ${esc(miss('gro').join(', '))}</p></div>
  <div class="card"><h3>Dipendenti</h3>${sbar(rows('emp'),v=>fmt(v))}<p class="note">Senza dato: ${esc(miss('emp').join(', '))}</p></div></div>
  <div class="card"><h3>Margine netto (utile / ricavi)</h3>${sbar(rows('mrg'),v=>mkPc(v),v=>v>=0?'var(--grn)':'var(--red)')}<p class="note">Utile non raccolto per: ${esc(miss('mrg').join(', '))}</p></div>
  ${hist}
  ${Object.keys(bq).length?`<div class="card"><h3>Borsa: concorrenti quotati</h3>${Object.entries(bq).map(([id,q])=>`<div class="sbar"><span>${esc(nm(id))} · ${esc(q.sym)}</span><span class="note">giorno ${mkDt(q.t)}</span><b>${q.p.toFixed(2).replace('.',',')} CNY <span style="color:${q.pct<0?'var(--red)':'var(--grn)'}">${q.pct>0?'+':''}${q.pct.toFixed(2).replace('.',',')}%</span> ${so(q)} ${lk(q.u,'Xueqiu')}</b></div>`).join('')}<p class="note">Prezzo di chiusura e variazione del giorno, letti da Xueqiu (aggregatore di borsa) il ${mkDt(E.borsa.at)}. Oggi è quotato solo questo concorrente.</p></div>`:''}`;
}

function SEZX_mk(){
  const S={lanci:['Nuove macchine',mkLanci,'Quali macchine lanciano i concorrenti dal 2024, di che tipo e chi spinge di più, più i segnali di prodotto e fiera dalle notizie. Ogni lancio ha la sua fonte.','lanci'],
    normative:['Trend e normative',mkNorm,'Dove va la domanda nei settori dei clienti e quali regole cambiano le macchine, incrociati con i lanci dei concorrenti in temi di sviluppo. Ogni voce ha fonte, data e stato; le conseguenze per le macchine sono una valutazione.','mercato1'],
    incentivi:['Incentivi macchinari',mkInc,'Agevolazioni pubbliche attive o proposte che riducono il costo di una macchina nuova per i clienti, in Italia, nell\'Unione europea e nei paesi dove vendiamo. Utili come argomento di vendita: chi compra adesso paga meno.','incentivi'],
    materie:['Materie prime',mkMat,'Come vanno i prezzi delle materie prime che i clienti insaccano, stoccano o trasformano, e in quali paesi si producono. Quando un prezzo sale, chi lo produce incassa di più e può investire in macchine: è una lettura commerciale (valutazione), non una previsione.','materie'],
    offerta:['Offerta e catalogo',mkOff,'Chi fa cosa: per ogni azienda quanto è forte in ciascuna area (cerchio più grande = più forte), quante famiglie di macchine ha a catalogo e se vende linee complete.','aziende'],
    schede:['Schede per i commerciali',mkSch,'Una scheda per ogni concorrente principale, da tenere sotto mano prima di una trattativa: dove vi scontrate, dove sono più forti, dove siamo avanti, cosa comunicano, cosa dicono i loro clienti e l\'ultima novità.','schede']};
  Object.entries(S).forEach(([k,v])=>SEC[k]=v);
  const ins=(area,after,ids)=>{const a=NAVA.find(x=>x[0]===area);if(!a)return;const i=a[2].indexOf(after);a[2].splice(i<0?a[2].length:i+1,0,...ids)};
  ins('mercato','export',['lanci','normative','incentivi','materie']);
  ins('concorrenti','dossier',['schede']);ins('concorrenti','gamma',['offerta']);
  if(SEC.storico&&D.economia){const f=SEC.storico[1];SEC.storico[1]=()=>f()+mkEco();SEC.storico[2]='Ricavi, dipendenti e utile anno per anno dai bilanci, quanto pesa ognuno, crescita, margine e borsa. Tocca un nome per evidenziarlo.'}
}
