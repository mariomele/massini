// Menu: l'area Marketing (28 sezioni dopo il passaggio dalla v1) torna divisa come nella v1: Brand, Social, Digitale e Google, Risposte AI.
// Gira per ultima (SEZX_ in ordine alfabetico), dopo che le altre sezioni si sono registrate; le sezioni non elencate qui restano in «Marketing».
function SEZX_zz(){
  const i=NAVA.findIndex(a=>a[0]==='marketing');if(i<0)return;
  const mk=NAVA[i][2],G=[
    ['brand','Brand',['standing','etnografia','messaggi','architettura','marchio']],
    ['social','Social',['linkedin','fdclass','lifeed','tecom','pubblico','social','engag','tono','oltre','persone']],
    ['web','Digitale e Google',['digitale','sito','trends','parole','pubblicita','seo','seo2']],
    ['ai','Risposte AI',['reputazione','geo2','geolive','geonuovi','geositi','llmm']]
  ].map(([id,t,ids])=>[id,t,ids.filter(x=>mk.includes(x))]);
  const resto=mk.filter(x=>!G.some(g=>g[2].includes(x)));
  NAVA.splice(i,1,...G.slice(0,1),...(resto.length?[['marketing','Marketing',resto]]:[]),...G.slice(1));
  // Branding strategy subito dopo Brand, come nella v1
  const b=NAVA.findIndex(a=>a[0]==='branding');if(b>=0){const [x]=NAVA.splice(b,1);NAVA.splice(NAVA.findIndex(a=>a[0]==='brand')+1,0,x)}
}
