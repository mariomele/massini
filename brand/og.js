// node brand/og.js (dopo node render.js) → brand/og.html e brand/og.png (1200x630): logo grande + anteprima vera della Home (Quadro generale e mappa).
// La Home si fotografa da index.html con Chrome headless a 1440 px; og.html ne mostra il ritaglio dalla barra LIVE alla fine della mappa.
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',ROOT=path.join(__dirname,'..');
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'og-')),home=path.join(prof,'home.png');
const chrome=a=>execFileSync(CH,['--headless=new','--disable-gpu','--user-data-dir='+prof,'--hide-scrollbars',...a],{stdio:'ignore'});
chrome(['--virtual-time-budget=6000','--window-size=1440,1700','--screenshot='+home,'file://'+path.join(ROOT,'index.html')]);
// ritaglio della Home in px a 1440: dalla barra LIVE (y 215) a sotto la mappa (y 1480)
const X0=0,Y0=215,W0=1440,H0=1265,WW=620,sc=WW/W0;
const logo=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="mb" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#132234"/><stop offset="1" stop-color="#080c12"/></radialGradient></defs><rect width="64" height="64" rx="14" fill="url(#mb)"/><path d="M11 20v-9h9M44 11h9v9M53 44v9h-9M20 53h-9v-9" fill="none" stroke="#4f6580" stroke-width="2.6"/><path d="M19.5 44V20.5L32 35l12.5-14.5V44" fill="none" stroke="#e8eef5" stroke-width="5" stroke-linejoin="miter" stroke-miterlimit="10"/><circle cx="32" cy="37" r="5.2" fill="#f5a524" stroke="#0c141e" stroke-width="2.6"/></svg>`;
const html=`<!doctype html><meta charset=utf-8><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:#05080d;color:#e8eef5;font-family:-apple-system,"SF Pro Display",system-ui,sans-serif;position:relative}
.mono{font-family:ui-monospace,"SF Mono",Menlo,monospace}
.bg{position:absolute;inset:0;background:radial-gradient(460px 360px at 220px 250px,rgba(245,165,36,.09),transparent 70%),linear-gradient(rgba(140,170,210,.04) 1px,transparent 1px) 0 0/30px 30px,linear-gradient(90deg,rgba(140,170,210,.04) 1px,transparent 1px) 0 0/30px 30px}
.lg{position:absolute;left:56px;top:70px;display:flex;flex-direction:column;align-items:flex-start}.lg svg{width:184px;height:184px;filter:drop-shadow(0 20px 40px rgba(0,0,0,.6))}
.lg b{margin-top:34px;font-size:68px;line-height:1;letter-spacing:.14em;font-weight:800}.lg em{margin-top:16px;font-style:normal;font-size:25px;line-height:1;letter-spacing:.5em;color:#f5a524;font-weight:600}
.tag{position:absolute;left:56px;top:450px;width:460px;font-size:31px;line-height:1.22;font-weight:700;letter-spacing:-.01em;color:#e8eef5}
.url{position:absolute;left:56px;bottom:46px;font-size:15px;letter-spacing:.08em;color:#6d7e93}
.win{position:absolute;left:548px;top:26px;width:${WW+2}px;background:#0a1018;border:1px solid #2a3b50;border-radius:12px;box-shadow:0 30px 80px rgba(0,0,0,.7),0 0 0 1px rgba(245,165,36,.07);overflow:hidden}
.wb{height:30px;display:flex;align-items:center;gap:7px;padding:0 12px;background:#0d151f;border-bottom:1px solid #1c2939}.wb i{width:8px;height:8px;border-radius:50%;background:#26364a}
.wb span{margin:0 auto;font-size:10.5px;letter-spacing:.1em;color:#7f90a5;background:#080d14;border:1px solid #1c2939;border-radius:5px;padding:3px 40px}
.sh{width:${WW}px;height:${Math.round(H0*sc)}px;background:url("file://${home}") ${-X0*sc}px ${-Y0*sc}px/${Math.round(1440*sc)}px auto no-repeat}
</style>
<div class="bg"></div>
<div class="lg">${logo}<b>MASSINI</b><em class="mono">INTELLIGENCE</em></div>
<p class="tag">Concorrenti, mercati e clienti di Massini in un'unica dashboard.</p>
<div class="win"><div class="wb"><i></i><i></i><i></i></div><div class="sh"></div></div>`;
fs.writeFileSync(path.join(__dirname,'og.html'),html);
chrome(['--allow-file-access-from-files','--window-size=1200,630','--screenshot='+path.join(__dirname,'og.png'),'file://'+path.join(__dirname,'og.html')]);
// og.html punta alla foto temporanea: resta valido solo finché esiste la cartella; og.png è il risultato
fs.rmSync(prof,{recursive:true,force:true});
console.log('og.png ok');
