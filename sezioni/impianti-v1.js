// ══ Mappa macchine della v1: Impianti installati MF TECNO e Aree commerciali (data/impianti.json, data/aree.json; li rifà scripts/migra_im.js) ══
// Riservatezza: niente clienti, importi né numeri di commessa; il valore è normalizzato 1-100 (r[9]), l'ordine è un numero anonimo (r[10]); commerciali con le iniziali.
// riga impianti: [anno, luogo, macchina, famiglia, canale, vendita, settore, fornitura, tipologia, valore 0-100, ordine]; luogo: [x, y, nome, paese, paese in world.json]
const IMC={ins:'#f5a524',big:'#5b9cf0',fin:'#3fcf8e',pic:'#c678dd',tra:'#2ec4b6',alt:'#8a9aae'},IMZ={world:[0,0,1000,520],eu:[450,92,190,99],it:[499,144,67,35]};
let IM_V=null,IM_Vk=null,IM_T=null;
// Italia divisa nord (ISTAT: Nord-ovest + Nord-est) / centro-sud, come nella v1
const IMNORD=['Bologna','Bolzano','Brescia','Cuneo','Mantova','Novara','Pavia','Ravenna','Treviso','Varese','Veneto','Vicenza'];
const imArea=p=>{const k=((D.aree||{}).c||{})[p[4]];if(!Array.isArray(k))return k||'-';if(p[2]===p[3])return '-';return IMNORD.includes(p[2])?k[0]:k[1]};
const imCnt=(a,f)=>{const o={};a.forEach(r=>{const k=f(r);o[k]=(o[k]||0)+1});return Object.entries(o).sort((x,y)=>y[1]-x[1]||(x[0]<y[0]?-1:1))};
const imSeg=(k,o,d='')=>`<div class="seg" role="group">${o.map(([v,l])=>`<button type="button" data-st="${esc(k+':'+v)}" aria-pressed="${(ST[k]||d)===v}">${esc(l)}</button>`).join('')}</div>`;
const imSel=(k,o)=>`<select data-sel="${k}" aria-label="${esc(o[0][1])}">${o.map(([v,l])=>`<option value="${esc(v)}"${(ST[k]||'')===v?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
const imVScl=()=>'<span class="imsc">scala 1-10 · basso <i style="background:linear-gradient(90deg,hsl(120,70%,50%),hsl(60,70%,50%),hsl(0,70%,50%))"></i> alto</span>';
const imHScl=()=>'<span class="imsc">nessuna <i style="background:linear-gradient(90deg,#123a63,#1e5ac8,#14aad2,#3cbe6e,#e6d23c,#f58c28,#dc3232)"></i> molte macchine</span>';
const imHu=n=>120-(n-1)*13.3,imHc=c=>`hsl(${imHu(c[1])},65%,48%)`;
// heatmap: densità gaussiana su griglia (raggio secondo la vista), compressa con radice e colorata freddo→caldo
function imHeat(R,P,z){try{const B=IMZ[z]||IMZ.world,W=900,H=Math.round(W*B[3]/B[2]),sg=B[2]/1000*9,d=new Float32Array(W*H),sx=W/B[2],L={};R.forEach(r=>{L[r[1]]=(L[r[1]]||0)+1});
  const rp=Math.ceil(3*sg*sx);let mx=0;Object.keys(L).forEach(k=>{const p=P[k],cx=(p[0]-B[0])*sx,cy=(p[1]-B[1])*sx;for(let y=Math.max(0,Math.floor(cy-rp));y<Math.min(H,cy+rp);y++)for(let x=Math.max(0,Math.floor(cx-rp));x<Math.min(W,cx+rp);x++){const q=((x-cx)**2+(y-cy)**2)/(sx*sx*sg*sg);if(q<9)d[y*W+x]+=L[k]*Math.exp(-q/2)}});
  for(let i=0;i<d.length;i++)if(d[i]>mx)mx=d[i];const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');if(!g||!mx)return '';const im=g.createImageData(W,H),
  S=[[0,[30,90,200]],[.2,[20,170,210]],[.4,[60,190,110]],[.6,[230,210,60]],[.8,[245,140,40]],[1,[220,50,50]]];
  for(let i=0;i<d.length;i++){const v=Math.sqrt(d[i]/mx);if(v<.03)continue;let j=1;for(;j<S.length&&S[j][0]<v;j++);const a=S[j-1],b=S[Math.min(j,S.length-1)],t=b[0]===a[0]?0:(v-a[0])/(b[0]-a[0]);for(let c=0;c<3;c++)im.data[i*4+c]=a[1][c]+(b[1][c]-a[1][c])*t;im.data[i*4+3]=Math.round(255*Math.min(.82,.25+v*.7))}
  g.putImageData(im,0,0);return `<image href="${cv.toDataURL()}" x="${B[0]}" y="${B[1]}" width="${B[2]}" height="${B[3]}" preserveAspectRatio="none" style="pointer-events:none"/>`}catch(e){return ''}}
// mappa navigabile: rotella/pizzico = zoom, trascina = sposta, doppio clic = avvicina; IM_V = viewBox corrente (resta tra un ridisegno e l'altro)
function imNav(box){const sv=box&&box.querySelector('svg');if(!sv)return;
  const set=()=>{if(IM_V[2]>1000)IM_V=[0,0,1000,520];IM_V[0]=Math.max(-50,Math.min(1050-IM_V[2],IM_V[0]));IM_V[1]=Math.max(-30,Math.min(550-IM_V[3],IM_V[1]));sv.setAttribute('viewBox',IM_V.join(' '));const f=Math.max(IM_V[2]/1000,.02);
    sv.querySelectorAll('circle[data-k]').forEach(c=>c.setAttribute('r',(c.dataset.k*f).toFixed(3)));sv.querySelectorAll('[data-s]').forEach(g=>g.setAttribute('transform',`translate(${g.dataset.x} ${g.dataset.y}) scale(${f.toFixed(4)})`))};
  const zoom=(k,cx,cy)=>{const b=sv.getBoundingClientRect(),w=Math.min(1000,Math.max(8,IM_V[2]*k)),h=w*.52,px=(cx-b.left)/b.width,py=(cy-b.top)/b.height;IM_V=[IM_V[0]+(IM_V[2]-w)*px,IM_V[1]+(IM_V[3]-h)*py,w,h];set()};
  const pts={};let pd=0;
  sv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.2:1/1.2,e.clientX,e.clientY)},{passive:false});
  sv.addEventListener('dblclick',e=>zoom(.5,e.clientX,e.clientY));
  sv.addEventListener('pointerdown',e=>{pts[e.pointerId]=[e.clientX,e.clientY];sv.setPointerCapture(e.pointerId);sv.style.cursor='grabbing'});
  sv.addEventListener('pointermove',e=>{if(!pts[e.pointerId])return;const ids=Object.keys(pts),b=sv.getBoundingClientRect();
    if(ids.length===2){pts[e.pointerId]=[e.clientX,e.clientY];const a=pts[ids[0]],c=pts[ids[1]],d=Math.hypot(a[0]-c[0],a[1]-c[1]);if(pd)zoom(pd/d,(a[0]+c[0])/2,(a[1]+c[1])/2);pd=d;return}
    const o=pts[e.pointerId];IM_V[0]-=(e.clientX-o[0])*IM_V[2]/b.width;IM_V[1]-=(e.clientY-o[1])*IM_V[3]/b.height;pts[e.pointerId]=[e.clientX,e.clientY];set()});
  const up=e=>{delete pts[e.pointerId];pd=0;sv.style.cursor='grab'};sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up);
  box.querySelector('.imnav').onclick=e=>{const a=e.target.dataset.a,b=sv.getBoundingClientRect();if(a==='r'){IM_V=IMZ[ST.imz||'world'].slice();set()}else if(a)zoom(a==='+'?.6:1/.6,b.left+b.width/2,b.top+b.height/2)};set()}

function imImpianti(){const X=D.impianti,W=D.world,P=X.p,FN=Object.fromEntries(X.fam),Z0=ST.imz||'world',HM=ST.imh||'p',VM=ST.imvm||'t';
  const yrs=[...new Set(X.r.map(r=>r[0]))].sort();
  const okY=r=>!ST.imy||String(r[0])===ST.imy,okF=r=>!ST.imf||r[3]===ST.imf,okM=r=>!ST.imm||r[2]===ST.imm,okC=r=>!ST.imc||P[r[1]][3]===ST.imc,
    okX=r=>(!ST.imar||imArea(P[r[1]])===ST.imar)&&(!ST.imca||r[4]===ST.imca)&&(!ST.imv||r[5]===ST.imv)&&(!ST.ims||r[6]===ST.ims)&&(!ST.imo||r[7]===ST.imo)&&(!ST.imty||r[8]===ST.imty);
  const AR=(D.aree||{}).p||[],ARN=Object.fromEntries(AR.map(p=>[p[0],p[1]])),arN={};X.r.forEach(r=>{const k=imArea(P[r[1]])||'-';arN[k]=(arN[k]||0)+1});
  const mods=imCnt(X.r.filter(r=>okF(r)&&okX(r)),r=>r[2]);if(ST.imm&&!mods.some(m=>m[0]===ST.imm))ST.imm='';
  const cs=imCnt(X.r.filter(r=>okY(r)&&okF(r)&&okM(r)&&okX(r)),r=>P[r[1]][3]);if(ST.imc&&!cs.some(c=>c[0]===ST.imc))ST.imc='';
  const R=X.r.filter(r=>okY(r)&&okF(r)&&okM(r)&&okC(r)&&okX(r));
  // filtri (come nella v1)
  const fl=(l,c)=>`<div class="imf"><span class="imuk">${l}</span>${c}</div>`;
  const filt=fl('Anno',imSeg('imy',[['','Tutti'],...yrs.map(y=>[String(y),String(y)])]))+fl('Famiglia',imSeg('imf',[['','Tutte'],...X.fam]))
    +fl('Area commerciale',imSeg('imar',[['','Tutte'],...AR.filter(p=>arN[p[0]]).map(p=>[p[0],p[1]+' ('+arN[p[0]]+')']),...(arN['-']?[['-','Non assegnata ('+arN['-']+')']]:[])]))
    +fl('Vendita',imSeg('imv',[['','Tutte'],['Diretta','Diretta'],['Indiretta','Indiretta']]))+fl('Fornitura',imSeg('imo',[['','Tutte'],['Singolo macchinario','Singolo macchinario'],['Impianto completo','Impianto completo']]))
    +fl('Tipologia',imSeg('imty',[['','Tutte'],['Standard','Standard'],['Speciale','Speciale']]))
    +fl('Canale',imSel('imca',[['','Tutti i canali'],...imCnt(X.r,r=>r[4]).map(c=>[c[0],c[0]+' ('+c[1]+')'])]))
    +fl('Settore',imSel('ims',[['','Tutti i settori'],...imCnt(X.r,r=>r[6]).map(c=>[c[0],c[0]+' ('+c[1]+')'])]))
    +fl('Macchina',imSel('imm',[['','Tutte le macchine'],...mods.map(m=>[m[0],m[0]+' ('+m[1]+')'])]))
    +fl('Paese',imSel('imc',[['','Tutti i paesi'],...cs.map(c=>[c[0],c[0]+' ('+c[1]+')'])]))
    +`<div class="imf"><button type="button" class="imbt" data-st="imy:;imf:;imm:;imc:;imv:;imo:;imca:;ims:;imty:;imar:">Azzera filtri</button></div>`;
  // numeri
  const np=imCnt(R,r=>P[r[1]][3]).length,nl=imCnt(R,r=>r[1]).length,yl=ST.imy||yrs[0]+'–'+yrs[yrs.length-1];
  const kp=[[R.length,'macchine',yl],[np,'paesi',''],[imCnt(R,r=>r[10]).length,'commesse','ordini distinti · '+nl+' località'],[R.length?imCnt(R,r=>FN[r[3]])[0][0]:'—','famiglia più venduta','']]
    .map(k=>`<div class="kpi"><small>${esc(k[1])}</small><b${typeof k[0]==='number'?'':' style="font-size:18px"'}>${esc(String(k[0]))}</b><span>${esc(k[2])}</span></div>`).join('');
  // mappa
  if(IM_Vk!==Z0||!IM_V){IM_V=IMZ[Z0].slice();IM_Vk=Z0}const f=Math.max(IM_V[2]/1000,.02),inC={};R.forEach(r=>{const c=P[r[1]][4];inC[c]=(inC[c]||0)+1});
  const pth=(c,fill,op,tp)=>`<path d="${c.d}" fill="${fill}" fill-opacity="${op}" stroke="#1d2c3e" stroke-width=".9" vector-effect="non-scaling-stroke"${tp?` data-tip="${esc(tp)}"`:''}/>`;
  const HT=HM==='h',VA=HM==='v';let h='',MN='';
  if(HT)h=W.c.map(c=>pth(c,'#123a63',.55,c.n+'\n'+(inC[c.n]?inC[c.n]+' macchine nella selezione':'nessuna macchina: zona fredda'))).join('')+imHeat(R,P,Z0);
  else if(VA){const vl={},vc={},cnL={},oL={},oC={},ix=o=>{let m=0;for(const k in o)m=Math.max(m,o[k]);const r={};for(const k in o)if(o[k]>0)r[k]=Math.max(1,Math.ceil(10*Math.sqrt(o[k]/m)));return r};
    R.forEach(r=>{const v=r[9]||0,c=P[r[1]][4];vl[r[1]]=(vl[r[1]]||0)+v;vc[c]=(vc[c]||0)+v;cnL[r[1]]=(cnL[r[1]]||0)+1;(oL[r[1]]=oL[r[1]]||{})[r[10]]=1;(oC[c]=oC[c]||{})[r[10]]=1});
    const nO=o=>Object.keys(o).length,ms=(V,O)=>{const x={};Object.keys(V).forEach(k=>{const n=nO(O[k]);x[k]=VM==='n'?n:VM==='m'?V[k]/n:V[k]});return x},IL=ix(ms(vl,oL)),IC=ix(ms(vc,oC));
    MN={t:'indice valore',n:'indice commesse',m:'indice valore medio'}[VM];
    h=W.c.map(c=>{const n=IC[c.n];return pth(c,n?`hsl(${imHu(n)},60%,45%)`:'#0d1520',n?.32:1,c.n+'\n'+(n?MN+' '+n+'/10 · '+nO(oC[c.n])+' commesse':'nessuna vendita nella selezione'))}).join('');
    Object.keys(IL).sort((a,b)=>P[a][1]-P[b][1]).forEach(k=>{const n=IL[k],p=P[k],H=(6+11*n).toFixed(1),Wd=(2.6+.45*n).toFixed(1),c=`hsl(${imHu(n)},70%,50%)`,no=nO(oL[k]);
      h+=`<g data-s="1" data-x="${p[0]}" data-y="${p[1]}" transform="translate(${p[0]} ${p[1]}) scale(${f.toFixed(4)})" data-tip="${esc(p[2]+(p[2]!==p[3]?' · '+p[3]:'')+'\n'+MN+' '+n+'/10\n'+no+(no===1?' commessa · ':' commesse · ')+cnL[k]+(cnL[k]===1?' macchina':' macchine'))}"><ellipse rx="${Wd}" ry="${(Wd/2.6).toFixed(1)}" fill="#000" opacity=".35"/><path d="M-${Wd} 0L0 -${H}L0 ${(Wd/3).toFixed(1)}Z" fill="${c}"/><path d="M${Wd} 0L0 -${H}L0 ${(Wd/3).toFixed(1)}Z" fill="${c}" style="filter:brightness(.6)"/></g>`})}
  else{h=W.c.map(c=>{const n=inC[c.n];return pth(c,n?'#f5a524':'#101925',n?Math.min(.38,.1+n/120):1,n?c.n+'\n'+n+' macchine nella selezione':'')}).join('');
    const G={};R.forEach(r=>{const g=G[r[1]]||(G[r[1]]={n:0,f:{},m:{},y:{}});g.n++;g.f[r[3]]=(g.f[r[3]]||0)+1;g.m[r[2]]=(g.m[r[2]]||0)+1;g.y[r[0]]=(g.y[r[0]]||0)+1});
    Object.keys(G).sort((a,b)=>G[b].n-G[a].n).forEach(k=>{const g=G[k],p=P[k],top=Object.keys(g.f).sort((a,b)=>g.f[b]-g.f[a])[0],rad=1.8+1.5*Math.sqrt(g.n),
      tp=p[2]+(p[2]!==p[3]?' · '+p[3]:'')+'\n'+g.n+(g.n===1?' macchina':' macchine')+'\n'+Object.keys(g.m).sort((a,b)=>g.m[b]-g.m[a]).map(m=>m+' ×'+g.m[m]).join('\n')+'\n'+Object.keys(g.y).sort().map(y=>y+': '+g.y[y]).join(' · ');
      h+=`<circle cx="${p[0]}" cy="${p[1]}" r="${(rad*f).toFixed(3)}" data-k="${rad.toFixed(2)}" fill="${IMC[top]}" fill-opacity=".8" stroke="#0b0f14" stroke-width="1" vector-effect="non-scaling-stroke" data-tip="${esc(tp)}"/>`})}
  const famL=X.fam.map(x=>`<span><i class="dot" style="background:${IMC[x[0]]}"></i>${esc(x[1])}</span>`).join('');
  const lg=VA?imVScl()+`<span><b>${MN}</b> · altezza del picco = stesso indice</span><span class="imuk">Segui i soldi: l'altezza del picco è l'indice della misura scelta nel luogo (1-10, relativo al luogo più alto nella selezione): valore totale, numero di commesse o valore medio per commessa, dal verde al rosso; il colore del paese è lo stesso indice per paese. Segue i filtri. Nessun importo è pubblicato: il file contiene solo un valore per macchina normalizzato da 1 a 100.</span>`
    :HT?imHScl()+'<span class="imuk">Densità delle macchine installate: rosso dove sono più concentrate, blu dove ce ne sono poche, blu scuro dove non ce ne sono. Passa sul paese per il numero.</span>'
    :famL+'<span class="imuk">colore = famiglia più venduta nel luogo · grandezza = numero di macchine</span>';
  const map=`<div class="card"><div class="imct"><h3>Mappa</h3><span class="sp"></span>${imSeg('imh',[['p','Pallini'],['h','Heatmap'],['v','Valore']],'p')}${imSeg('imz',[['world','Mondo'],['eu','Europa'],['it','Italia']],'world')}</div>${VA?imSeg('imvm',[['t','Valore totale'],['n','N. commesse'],['m','Valore medio per commessa']],'t'):''}
    <div id="imMap"><div style="position:relative"><svg viewBox="${IM_V.join(' ')}">${h}</svg><div class="imnav"><button type="button" data-a="+" aria-label="Ingrandisci">+</button><button type="button" data-a="-" aria-label="Riduci">−</button><button type="button" data-a="r" aria-label="Vista iniziale">⟲</button></div></div></div>
    <p class="note">Rotella o pizzico per lo zoom, trascina per spostarti, doppio clic per avvicinarti.</p><div class="imlg">${lg}</div></div>`;
  // righe cliccabili (data-tg: un secondo clic toglie il filtro)
  const rows=(L,key,col,lab,n=12)=>{const m=L.length?L[0][1]:1;return L.slice(0,n).map(c=>`<button type="button" class="imrow${ST[key]===c[0]?' on':''}" data-tg="${esc(key+':'+c[0])}"><span>${esc(lab?lab(c[0]):c[0])}</span><div><i style="width:${100*c[1]/m}%${col?';background:'+col(c):''}"></i></div><b>${esc(String(c[2]||c[1]))}</b></button>`).join('')+(L.length>n?`<p class="note">e altri ${L.length-n}</p>`:'')+(L.length?'':'<p class="note">Nessun dato con questi filtri.</p>')};
  const RY=X.r.filter(r=>okF(r)&&okM(r)&&okC(r)&&okX(r));let mx=1;yrs.forEach(y=>{mx=Math.max(mx,RY.filter(r=>r[0]===y).length)});
  const byY=yrs.map(y=>{const a=RY.filter(r=>r[0]===y);return`<button type="button" class="imyb${String(y)===ST.imy?' on':''}" data-tg="imy:${y}"><span>${y}${y===yrs[yrs.length-1]?'*':''}</span><div>${X.fam.map(fa=>{const n=a.filter(r=>r[3]===fa[0]).length;return n?`<i style="width:${100*n/mx}%;background:${IMC[fa[0]]}" data-tip="${esc(fa[1]+': '+n)}"></i>`:''}).join('')}</div><b>${a.length}</b></button>`}).join('')+'<p class="note">* anno in corso. Tocca un anno per filtrare.</p>';
  const fam=m=>{const r=X.r.find(x=>x[2]===m);return r?r[3]:'alt'},fsl=`<div class="imlg">${famL}<span class="imuk">colore = famiglia</span></div>`,vsl=`<div class="imlg">${imVScl()}</div>`;
  const vp={};R.forEach(r=>{const k=P[r[1]][3];vp[k]=(vp[k]||0)+(r[9]||0)});const vm=Math.max(...Object.values(vp),1);
  const vaP=Object.keys(vp).filter(k=>vp[k]>0).map(k=>{const n=Math.max(1,Math.ceil(10*Math.sqrt(vp[k]/vm)));return [k,n,n+'/10']}).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1));
  const vix=g=>{const V={},N={};R.forEach(r=>{const k=g(r);if(k==null)return;V[k]=(V[k]||0)+(r[9]||0);N[k]=(N[k]||0)+1});const Mx={};Object.keys(V).forEach(k=>{Mx[k]=ST.imvr==='m'?V[k]/N[k]:V[k]});const m=Math.max(...Object.values(Mx),1e-9);
    return Object.keys(Mx).filter(k=>Mx[k]>0).map(k=>{const n=Math.max(1,Math.ceil(10*Math.sqrt(Mx[k]/m)));return [k,n,n+'/10 · '+N[k]]}).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1))};
  const card=(t,b,x='')=>`<div class="card"><h3>${t}</h3>${b}${x}</div>`;
  const grid=card('Macchine per anno',byY,fsl)+card('Paesi',rows(imCnt(R,r=>P[r[1]][3]),'imc'))+card('Macchine più vendute',rows(imCnt(R,r=>r[2]),'imm',c=>IMC[fam(c[0])]),fsl)
    +card('Settori dei clienti',rows(imCnt(R,r=>r[6]),'ims',null,null,10))+card('Canali di contatto',rows(imCnt(R,r=>r[4]),'imca',null,null,10))
    +card('Valore per paese <span class="imuk">indice 1-10</span>',rows(vaP,'imc',imHc,null,10),vsl)+card('Valore per macchina <span class="imuk">indice 1-10</span>',rows(vix(r=>r[2]),'imm',imHc,null,10),vsl)
    +card('Valore per area commerciale <span class="imuk">indice 1-10</span>',rows(vix(r=>imArea(P[r[1]])||'-'),'imar',imHc,k=>k==='-'?'Non assegnata':(ARN[k]||k),10),vsl)
    +card('Come leggere il valore',imSeg('imvr',[['t','Totale'],['m','Medio per macchina']],'t'),'<p class="note"><b>Totale</b>: dove si concentra il fatturato. <b>Medio per macchina</b>: quanto vale in media una macchina di quel tipo o in quella zona. Il numero dopo l\'indice è quante macchine. Il valore è il prezzo di vendita normalizzato: misura il fatturato, non il margine, quindi non dice quale macchina rende di più dopo i costi.</p>');
  const MXC=['#5b9cf0','#f5a524','#3fb950','#ef6f6c','#b48ef0','#4fc4cf','#8a9aae'],n0=R.length||1,
    mix=(t,g,key,cf)=>`<span class="imuk">${t}</span><div>${imCnt(R,g).map((c,i)=>{const lb=key==='imf'?FN[c[0]]||c[0]:c[0],pc=Math.round(100*c[1]/n0);return`<i data-tg="${esc(key+':'+c[0])}" style="width:${100*c[1]/n0}%;background:${cf?cf(c[0]):MXC[i%7]}${ST[key]===c[0]?';box-shadow:inset 0 0 0 2px #fff':''}" data-tip="${esc(lb+': '+c[1]+' ('+pc+'%)')}">${c[1]/n0>.12?esc(lb)+' '+pc+'%':''}</i>`}).join('')}</div>`;
  const mx2=`<div class="card"><h3>Come si vende</h3><div class="immx">${mix('Vendita',r=>r[5],'imv')+mix('Fornitura',r=>r[7],'imo')+mix('Tipologia',r=>r[8],'imty')+mix('Famiglia',r=>r[3],'imf',k=>IMC[k])}</div><p class="note">Quota di macchine nella selezione. Tocca un segmento per filtrare.</p></div>`;
  setTimeout(()=>{const b=document.getElementById('imMap');if(!b)return;imNav(b);const pb=document.getElementById('imPlay');if(pb)pb.onclick=()=>{
    if(IM_T){clearInterval(IM_T);IM_T=null;show();return}let i=0;ST.imy=String(yrs[0]);show();IM_T=setInterval(()=>{i++;if(i>=yrs.length||location.hash!=='#impianti'){clearInterval(IM_T);IM_T=null;ST.imy=''}else ST.imy=String(yrs[i]);if(location.hash==='#impianti')show()},1600)}},0);
  return`<p class="immf"><b>Solo MF TECNO.</b> Questa mappa riguarda esclusivamente le macchine MF TECNO: non include MIAL né altre aziende del gruppo.</p>
  <div class="kpis">${kp}</div><div class="imlay">${map}<div class="card imfp"><div class="imct"><h3>Filtri</h3><span class="sp"></span><button type="button" class="imbt" id="imPlay" title="Mostra gli anni uno dopo l'altro">${IM_T?'■ Ferma':'▶ Anno per anno'}</button></div>${filt}</div></div>
  <div class="img3">${grid}</div>${mx2}<p class="note">${sg(['', 'int', X.src])} Interno: ${esc(X.src)}, aggiornato al ${esc(X.at.split('-').reverse().join('/'))}. ${esc(X.nota)} Le famiglie sono un raggruppamento dei modelli del catalogo MF TECNO; i settori raggruppano i prodotti indicati nel file.</p>`;
}

// ══ Aree commerciali: paese → area (lettera, iniziali del commerciale, colore); concorrenti con la sede nell'area ══
// punto nel tracciato del paese (pari/dispari su tutti gli anelli M…L…Z; i tracciati di world.json sono assoluti)
const imRings=d=>d.split('M').filter(Boolean).map(s=>s.replace(/Z/g,'').split('L').map(p=>p.split(',').map(Number)));
const imIn=(x,y,d)=>{let ins=false;imRings(d).forEach(R=>{for(let i=0,j=R.length-1;i<R.length;j=i++){const[xi,yi]=R[i],[xj,yj]=R[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)ins=!ins}});return ins};
function imAree(){const Ar=D.aree,W=D.world,P={};Ar.p.forEach(p=>{P[p[0]]={k:p[0],n:p[1],c:p[2],cn:[],co:[]}});const mixC=Object.values(Ar.c).find(Array.isArray)||['E','C'];
  let h=`<defs><pattern id="imIt" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${P[mixC[1]].c}"/><rect width="3" height="6" fill="${P[mixC[0]].c}"/></pattern></defs>`;
  const CP={};
  h+=W.c.map(c=>{const k=Ar.c[c.n],mix=Array.isArray(k),p=!mix&&P[k];if(mix)k.forEach((x,i)=>P[x].cn.push(c.n+(i===0?' (nord)':' (centro-sud)')));else if(p)p.cn.push(c.n);if(k)CP[c.n]=[c,k];
    const who=mix?k.map(x=>P[x].n).join(' / '):p?p.n:'non assegnato',dub=(Ar.dub||[]).includes(c.n);
    return`<path d="${c.d}" fill="${mix?'url(#imIt)':p?p.c:'#0f1620'}" fill-opacity="${p||mix?(dub?.45:.8):1}" stroke="#0b0f14" stroke-width=".4" data-tip="${esc(c.n+'\n'+who+(mix?'\n'+Ar.it:'')+(dub?'\ncolore poco leggibile sulla mappa: da confermare':''))}"/>`}).join('');
  // sedi dei concorrenti (data/sedi.json) e area in cui cadono
  const itc=[],pts=A.map(a=>{const s=hq(a.id);return s?{id:a.id,q:pj(s.lon,s.lat)}:null}).filter(Boolean);
  pts.forEach(o=>{if(o.id===ME)return;const hit=Object.values(CP).find(([c])=>imIn(o.q[0],o.q[1],c.d));if(!hit)return;if(Array.isArray(hit[1]))itc.push(o.id);else if(P[hit[1]])P[hit[1]].co.push(o.id)});
  h+=pts.map(o=>`<circle cx="${o.q[0].toFixed(1)}" cy="${o.q[1].toFixed(1)}" r="${o.id===ME?3.2:2.2}" fill="${o.id===ME?'#f5a524':'#fff'}" stroke="#0b0f14" stroke-width=".6" data-tip="${esc(nm(o.id))}"/>`).join('');
  const lg=Ar.p.map(p=>`<span><i class="dot" style="background:${p[2]}"></i>${esc(p[1])}</span>`).join('')+'<span><i class="dot" style="background:#fff"></i>sede di un concorrente</span>';
  const nt=`${sg(['','int',Ar.src])} Interno: ${esc(Ar.src)}. ${esc(Ar.it)}${(Ar.dub||[]).length?' Più chiari = colore poco leggibile sulla mappa originale, da confermare: '+esc(Ar.dub.join(', '))+'.':''}${itc.length?` Sedi in Italia (nord a ${esc(P[mixC[0]].n)}, centro-sud a ${esc(P[mixC[1]].n)}, il confine regionale non è leggibile): ${esc(itc.map(nm).join(', '))}.`:''}`;
  const lk=id=>`<a href="#dossier" data-st="dz:${id}">${esc(nm(id))}</a>`;
  const per=Ar.p.map(p=>{const o=P[p[0]];return`<div class="imar"><b style="color:${o.c}">${esc(o.n)}</b> <span class="imuk">area ${esc(o.k)} · ${o.cn.length} paesi</span><div>${o.co.length?'Concorrenti con sede qui: '+o.co.map(lk).join(', '):'Nessun concorrente monitorato ha la sede qui.'}</div><p class="note">${esc(o.cn.slice(0,14).join(', '))}${o.cn.length>14?' e altri '+(o.cn.length-14):''}</p></div>`}).join('');
  return`<div class="card"><div id="arMap"><svg viewBox="0 0 ${W.W} ${W.H}">${h}</svg></div><div class="imlg" style="justify-content:center">${lg}</div><p class="note">${nt}</p></div>
  <div class="card"><h3>Per responsabile: paesi e concorrenti con sede nell'area</h3><div class="imarg">${per}</div><p class="note">I commerciali compaiono con le sole iniziali.</p></div>`;
}

// pagine riservate: impianti e aree arrivano cifrati in D.lk3 (render.js, mappa.pw). Una password apre tutte e due, solo in memoria, niente salvato
function imLock(fn){return function(){if(D.impianti&&D.aree)return fn();setTimeout(()=>{const B=document.getElementById('imLk');if(!B)return;const f=B.querySelector('form');f.onsubmit=async e=>{e.preventDefault();
  try{const L=D.lk3,b=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)),k=await crypto.subtle.importKey('raw',new TextEncoder().encode(f.p.value),'PBKDF2',false,['deriveKey']),
   key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b(L.s),iterations:L.n,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['decrypt']),O=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b(L.iv)},key,b(L.c))));
   D.impianti=O.impianti;D.aree=O.aree;show()}catch(x){f.p.value='';B.querySelector('.lkm').textContent='Password errata.'}}});
  return '<div class="card" id="imLk"><div class="ct">Pagina riservata</div><p class="bpp">La Mappa macchine (impianti installati e aree commerciali) è protetta. Inserisci la password per vederla.</p><form style="display:flex;gap:8px;margin-top:8px"><input name="p" type="password" autocomplete="current-password" aria-label="Password della Mappa macchine"><button type="submit" style="background:var(--me);color:#fff;border:0;border-radius:8px;padding:6px 14px;font:inherit;cursor:pointer">Apri</button></form><div class="note lkm" style="margin-top:6px" aria-live="polite"></div></div>'}}
function SEZX_impianti(){
  SEC.impianti=['Impianti installati',imLock(imImpianti),'Le macchine MF TECNO vendute dal 2023 a oggi, sulla mappa per anno e per tipo di macchina. Ogni pallino è il capoluogo della provincia o regione del cliente (o il paese, se la provincia non c\'è): niente nomi di clienti né importi; Pagina riservata: si apre con la password.','lk3'];
  SEC.aree=['Aree commerciali',imLock(imAree),'Chi segue quali paesi, dalla mappa interna MF TECNO del 29/12/2025, e quali concorrenti hanno la sede nell\'area di ciascuno. Pagina riservata: si apre con la password.','lk3'];
  const i=NAVA.findIndex(a=>a[0]==='relazioni');NAVA.splice(i<0?NAVA.length:i+1,0,['installato','Mappa macchine',['impianti','aree']]);
}
