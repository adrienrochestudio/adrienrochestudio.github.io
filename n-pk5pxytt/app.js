const $=s=>document.querySelector(s);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const J=["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"],MO="janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" ");
const pd=d=>{const[a,m,j]=d.split("-").map(Number);return new Date(a,m-1,j)};
const nj=x=>x.getDate()==1?"1er":x.getDate();
const date=d=>{const x=pd(d);return J[x.getDay()]+" "+nj(x)+" "+MO[x.getMonth()]};
const court=d=>{const x=pd(d);return J[x.getDay()]+" "+nj(x)};
const iso=x=>x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");
const AUJ=iso(new Date());
// Sur le téléphone (page en ligne), les billets s'affichent dans la page et les recettes sont en texte.
const TEL=location.protocol!="file:";
const NEIGE_J=typeof NEIGE!="undefined"&&NEIGE.jour==AUJ;
const ONGLETS=[["jour","Aujourd'hui"],["agenda","Agenda"],["neige","Neige"]].filter(o=>o[0]!="neige"||NEIGE_J);
function image(im,p){im.src=p}
// Une adresse : le nom, une ligne, et un bouton qui dit où il mène.
const adr=([n,x,u],t)=>{const r=el("div","re"),g=el("div");g.append(el("b","",n),el("span","d",x));r.append(g,lien(t||(/reservation/.test(u)?"Réserver":"Voir la fiche"),u,"pil"));return r};
function neige_(N){N.src="neige/index.html"}
// Billet dans la page : à la largeur de l'écran, un toucher sur la page l'agrandit.
function voir(titre,pages){const d=el("dialog","visu"),t=el("div","tete"),b=el("button","pil fort","Fermer"),z=el("div","feuilles");d.setAttribute("aria-label",titre);b.onclick=()=>d.close();d.onclose=()=>d.remove();t.append(el("h2","",titre),b);
 pages.forEach((p,i)=>{const im=el("img");im.src=p;im.alt=titre+", page "+(i+1)+". Toucher pour agrandir.";im.onclick=()=>z.classList.toggle("grand");z.append(im)});d.append(t,z);document.body.append(d);d.showModal()}
const doc=(t,r)=>{if(!TEL)return lien(t,r.doc,"pil");const b=el("button","pil",t);b.onclick=()=>voir(r.nom,BILLETS[r.doc]||[]);return b};
let onglet="jour",vise=null,ouvert=false,fiche_=null;
const JS=[];for(let x=pd("2026-12-21");iso(x)<="2027-01-10";x.setDate(x.getDate()+1))JS.push(iso(x));
let jour=AUJ<JS[0]||AUJ>JS[JS.length-1]?"2026-12-24":AUJ;
const lien=(t,u,c)=>{const a=el("a",c,t);a.href=u;return a};
const sorties=d=>((Array.isArray(ACTIVITES)&&ACTIVITES.find(x=>x.date==d)?.activites)||[]).filter(a=>!(DEJA[d]||[]).some(m=>a.nom.includes(m)));
const heures=t=>{t=t||"";if(/accès libre|Rues publiques/i.test(t))return"Libre";
 return t.replace(/\s*\([^)]*\)/g,"").replace(/^(\d+h\d*), fermeture des salles à (\d+h\d*).*/,"$1 à $2").replace(/^.*à partir de (\d+h\d*).*$/i,"Dès $1").replace(/ le \d+(er)? (décembre|janvier)/,"")
  .replace(/, (dernière entrée|dernier accès|billetterie|tous les jours|sur le chemin)[^,.]*/g,"").replace(/\. .*$/,"").replace(/[.\s]+$/,"")};
const prix=t=>{t=(t||"").split(" (")[0].replace(" par adulte","");if(!t)return"";if(/^accès libre aux halles/i.test(t))return"halles gratuites";if(/^(entrée )?(gratuit|libre)/i.test(t))return"gratuit";return t.replace(/^À partir de/,"dès").replace(/exposition payante/,"expo payante").replace(/^./,x=>x.toLowerCase())};

const mn=t=>{const[h,m]=t.split(":").map(Number);return h*60+m},hh=t=>{const[h,m]=t.split(":").map(Number);return h+"h"+(m?String(m).padStart(2,"0"):"")};
const duree=(a,b)=>{const m=mn(b)-mn(a);return Math.floor(m/60)+" h "+String(m%60).padStart(2,"0")};
const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},garder=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};

// Accueil : la liste du jour. Cocher, puis retirer les tâches cochées.
function jour_(){
 const c=el("div","accueil"),K="jour6-"+AUJ;let L=lire(K,null);if(!L){L=(TACHES[AUJ]||[]).flatMap(([g,l])=>l.map(([t,r])=>({g,t,r,f:false})));garder(K,L)}
 const b=el("button","pil fort","Retirer les tâches cochées"),maj=()=>{b.hidden=!L.some(x=>x.f)};
 const tete=el("div","tete");tete.append(el("h1","",date(AUJ)),b);c.append(tete);
 const S=typeof SORTIES!="undefined"&&SORTIES[AUJ];
 if(S){const s=el("section","g todo sortie");s.append(el("h2","",S.titre),el("p","d",S.sous));if(S.alerte){const a=el("div","alerte");a.append(el("p","",S.alerte[0]),lien(S.alerte[1],S.alerte[2],"pil fort"));s.append(a)}const t=el("div","hr");S.heures.forEach(([h,x])=>{const r=el("div","lig");r.append(el("b","",h),el("span","",x));t.append(r)});s.append(t);
  const p=el("p","ls");S.liens.forEach(([x,u])=>p.append(lien(x,u,"pil fort")));if(NEIGE_J){const m=el("button","pil","Météo et autres lieux");m.onclick=()=>aller("neige");p.append(m)}s.append(p);c.append(s)}
 if(!L.length&&!S)c.append(el("p","vide g","Rien à faire aujourd'hui."));
 [...new Set(L.map(x=>x.g))].forEach(g=>{const s=el("section","g todo");s.append(el("h2","",g));
  L.filter(x=>x.g==g).forEach(x=>{const r=el("div","tache"),l=el("label"),i=el("input");i.type="checkbox";i.checked=x.f;i.onchange=()=>{x.f=i.checked;garder(K,L);maj()};l.append(i,el("span","",x.t));r.append(l);
   if(x.r){const o=el("button","pil","Recette");o.setAttribute("aria-label","Recette, "+x.t);o.onclick=()=>{vise=x.r;aller("recettes")};r.append(o)}s.append(r)});c.append(s)});
 if(S){const s=el("section","g todo");s.append(el("h2","",S.titreManger||"Où déjeuner sur la route"));S.manger.forEach(m=>s.append(adr(m)));if(S.manger.length)c.append(s);
  const r=el("section","g todo");r.append(el("h2","",S.titreReplis||"Si ça coince"));S.replis.forEach(([n,x])=>{const a=el("div","so");a.append(el("span","",n),el("span","d",x));r.append(a)});c.append(r)}
 const DM=iso(new Date(new Date(AUJ+"T12:00").getTime()+864e5)),D=typeof SORTIES!="undefined"&&SORTIES[DM];
 if(D){const s=el("section","g todo sortie");s.append(el("h2","","Demain : "+D.titre));const t=el("div","hr");D.heures.forEach(([h,x])=>{const r=el("div","lig");r.append(el("b","",h),el("span","",x));t.append(r)});s.append(t);c.append(s)}
 maj();b.onclick=()=>{garder(K,L.filter(x=>!x.f));rendre()};
 // Les repas sont passés : les recettes restent accessibles ici, en archives.
 const ar=el("p","arch"),ab=el("button","pil","Archives : recettes de Noël");ab.onclick=()=>{fiche_=null;aller("recettes")};ar.append(ab);c.append(ar);return c}

// Recettes : toutes les fiches à la suite, on défile de l'une à l'autre.
function recettes(){
 if(TEL&&typeof TEXTES!="undefined")return recettesTel();
 const g=el("div","rec"),n=el("nav","g"),c=el("div","fiches");n.setAttribute("aria-label","Recettes");let j;
 RECETTES.forEach(r=>{const t=r.jour=="25"?"Déjeuner de Noël":"Aussi";if(t!=j){j=t;n.append(el("p","",t))}
  const b=el("button","",r.titre);b.onclick=()=>document.getElementById(r.id).scrollIntoView({behavior:"smooth",block:"start"});n.append(b);
  const s=el("section");s.id=r.id;s.append(el("h2","vh",r.titre));r.pages.forEach((p,i)=>{const im=el("img");image(im,"recettes/"+p);im.alt=r.titre+", page "+(i+1);s.append(im)});c.append(s)});
 g.append(n,c);return g}

// Sur le téléphone : la liste, puis une recette à la fois, en texte, avec la précédente et la suivante en bas.
function recettesTel(){
 if(vise){fiche_=vise;vise=null}
 const i=RECETTES.findIndex(r=>r.id==fiche_),va=id=>{fiche_=id;rendre();$("#page").scrollTop=0};
 if(i<0){const c=el("div","accueil"),t=el("div","tete");t.append(el("h1","","Recettes"));c.append(t);let j,s;
  RECETTES.forEach(r=>{const g=r.jour=="25"?"Déjeuner de Noël":"Aussi";if(g!=j){j=g;s=el("section","g todo");s.append(el("h2","",g));c.append(s)}
   const b=el("button","ligne",r.titre);b.onclick=()=>va(r.id);s.append(b)});return c}
 const r=RECETTES[i],T=TEXTES[r.id],c=el("div","accueil lire"),t=el("div","tete"),b=el("button","pil","Toutes les recettes");b.onclick=()=>va(null);t.append(b);
 const a=el("article","g");a.append(el("h1","",T.titre));if(T.intro)a.append(el("p","d",T.intro));
 T.parts.forEach(p=>{if(p.h)a.append(el("h2","",p.h));if(p.note)a.append(el("p","",p.note));
  if(p.items?.length){const u=el("ul");p.items.forEach(x=>u.append(el("li","",x)));a.append(u)}
  if(p.etapes?.length){const o=el("ol");p.etapes.forEach(([n,x])=>{const l=el("li");if(n)l.append(el("b","",n+". "));l.append(x);o.append(l)});a.append(o)}
  if(p.verif){const v=el("p","");v.append(el("b","","Vérifier. "),p.verif);a.append(v)}});
 const bas=el("div","bas");[[RECETTES[i-1],"Précédente"],[RECETTES[i+1],"Suivante"]].forEach(([x,m])=>{const k=el("button","g suite");if(x){k.append(el("span","d",m),el("b","",x.titre));k.onclick=()=>va(x.id)}else k.style.visibility="hidden";bas.append(k)});
 c.append(t,a,bas);return c}

// Neige : les lieux du jour en cartes, avec le temps prévu sur place, lu en direct.
const CIEL=c=>c<=1?"ciel dégagé":c==2?"nuageux":c==3?"couvert":c<=48?"brouillard":[56,57,66,67].includes(c)?"pluie verglaçante":c<=67?"pluie":c<=77?"neige":c<=82?"averses":c<=86?"averses de neige":"orage";
let METEO=null;
function neige(){
 const c=el("div","accueil"),t=el("div","tete");t.append(el("h1","","Neige, "+date(NEIGE.jour).toLowerCase()));c.append(t);
 NEIGE.lieux.forEach((l,i)=>{const s=el("section","g todo lieu"),e=el("div","tete");e.append(el("h2","",l.nom),el("span",i?"av":"av fort",l.avis));s.append(e);
  const ligne=(a,b)=>{const r=el("div","lig");r.append(el("b","",a),el("span","",b));s.append(r);return r.lastChild};
  ligne("Route",l.route);ligne("Neige",l.neige);const m=ligne("Temps",METEO?METEO[i]:"Lecture de la météo");m.dataset.m=i;
  ligne("Sur place",l.place);
  if(l.restos){s.append(el("p","st","Déjeuner"));l.restos.forEach(m=>s.append(adr(m)))}
  if(l.louer){s.append(el("p","st","Location"));l.louer.forEach(m=>s.append(adr(m)))}
  const p=el("p","ls");l.liens.forEach(([x,u],k)=>p.append(lien(x,u,k?"pil":"pil fort")));s.append(p);c.append(s)});
 const D=el("details"),S=el("summary","","Lieux écartés");D.append(S);NEIGE.ecartes.forEach(([n,x])=>{const a=el("div","so");a.append(el("span","",n),el("span","d",x));D.append(a)});const w=el("section","g todo");w.append(D);c.append(w);
 if(!METEO){const L=NEIGE.lieux,q=k=>L.map(l=>l[k]).join(",");
  fetch("https://api.open-meteo.com/v1/forecast?latitude="+q("lat")+"&longitude="+q("lon")+"&elevation="+q("alt")+"&hourly=temperature_2m,weather_code&timezone=Europe%2FParis&start_date="+NEIGE.jour+"&end_date="+NEIGE.jour)
   .then(r=>r.json()).then(j=>{METEO=[].concat(j).map(x=>[11,14,16].map(h=>h+"h : "+Math.round(x.hourly.temperature_2m[h])+"°, "+CIEL(x.hourly.weather_code[h])).join(". ")+".");document.querySelectorAll("[data-m]").forEach(e=>e.textContent=METEO[e.dataset.m])})
   .catch(()=>document.querySelectorAll("[data-m]").forEach(e=>e.textContent="Météo illisible pour l'instant. Hier soir : gris, autour de 0°, neige fine dès la fin de matinée."))}
 return c}

// Agenda : une semaine, grille horaire, puis le jour choisi à droite.
const H0=6,H1=24,PX=42;
function agenda(){
 const g=el("div","ag"),sem=el("div","sem g"),cote=el("aside","g");
 const i0=Math.floor(JS.indexOf(jour)/7)*7,S=JS.slice(i0,i0+7);
 const tete=el("div","tete"),av=el("button","pil","Semaine précédente"),ap=el("button","pil","Semaine suivante");
 av.disabled=i0==0;ap.disabled=i0+7>=JS.length;av.onclick=()=>{jour=JS[i0-7];rendre()};ap.onclick=()=>{jour=JS[i0+7];rendre()};
 const a=pd(S[0]),z=pd(S[6]);tete.append(el("h1","",nj(a)+(a.getMonth()!=z.getMonth()?" "+MO[a.getMonth()]:"")+" au "+nj(z)+" "+MO[z.getMonth()]),av,ap);
 const cols=el("div","cols"),ent=el("div","ent"),sej=el("div","sej"),gr=el("div","grille");
 ent.append(el("span"));S.forEach(d=>{const x=pd(d),b=el("button",d==jour?"on":"");b.append(el("span","",J[x.getDay()].slice(0,3)+"."),el("b","",String(x.getDate())));if(d==AUJ)b.classList.add("auj");b.setAttribute("aria-label",date(d));b.setAttribute("aria-pressed",d==jour);b.onclick=()=>{jour=d;rendre()};ent.append(b)});
 SEJOURS.forEach(([a,z,t])=>{const i=Math.max(0,S.indexOf(a)),k=S.indexOf(z)<0?(z>S[6]?6:-1):S.indexOf(z);if(a>S[6]||z<S[0]||k<0)return;const e=el("div","se",t);e.style.gridColumn=(i+2)+"/"+(k+3);sej.append(e)});
 const hs=el("div","hs");for(let h=H0;h<H1;h++){const p=el("span","",h+"h");p.style.top=(h-H0)*PX+"px";hs.append(p)}gr.append(hs);
 S.forEach(d=>{const c=el("div","col"+(d==jour?" on":""));c.onclick=()=>{jour=d;rendre()};
  const E=EVTS.filter(e=>e[0]==d).sort((x,y)=>mn(x[1])-mn(y[1]));
  E.forEach((e,n)=>{const[,a,z,t,o]=e,b=el("button","ev"+(o.r?" res":"")),ch=E.filter((f,m)=>m<n&&mn(f[2])>mn(a)).length;
   b.style.top=(mn(a)/60-H0)*PX+"px";b.style.height=Math.max(26,(mn(z)-mn(a))/60*PX-2)+"px";const ap=E.some((f,m)=>m!=n&&mn(f[1])<mn(z)&&mn(f[2])>mn(a));if(ap){b.style.width="calc(50% - 3px)";b.style.left=ch?"50%":"2px"}
   b.append(el("b","",t),el("span","",hh(a)+(o.tr?", "+duree(a,z):"")));b.onclick=x=>{x.stopPropagation();jour=d;rendre()};c.append(b)});
  gr.append(c)});
 gr.style.height=(H1-H0)*PX+"px";cols.append(gr);sem.append(tete,ent,sej,cols);
 // Le jour choisi : programme, documents, puis ce qui est ouvert.
 cote.append(el("h2","",date(jour)));
 const E=EVTS.filter(e=>e[0]==jour).sort((x,y)=>mn(x[1])-mn(y[1]));
 if(!E.length)cote.append(el("p","d","Rien de prévu."));
 const fiche=(t,sous,r,va)=>{const f=el("div","fi"+(r?" res":""));f.append(el("p","n",t),el("p","d",sous));
  if(r){f.append(el("p","d",r.t));const p=el("p","ls");if(r.doc)p.append(doc(/Airbnb/.test(r.nom)?"Réservation":"Billet",r));(r.liens||[]).forEach(([t,u])=>p.append(lien(t,u,"pil")));if(p.children.length)f.append(p)}
  if(va){const p=el("p","ls"),b=el("button","pil",va=="neige"?"Météo et pistes":"Recettes");b.onclick=()=>aller(va);p.append(b);f.append(p)}return f};
 E.forEach(([,a,z,t,o])=>cote.append(fiche(t,o.tr?hh(a)+" à "+hh(z)+", "+duree(a,z)+" de trajet":hh(a),RESAS.find(r=>r.id==o.r),o.va)));
 SEJOURS.filter(([a,z])=>a<=jour&&jour<=z).forEach(([a,z,t,r])=>{if(!E.some(e=>e[4].r==r))cote.append(fiche(t,"Du "+nj(pd(a))+" au "+nj(pd(z)),RESAS.find(x=>x.id==r)))});
 const hd=t=>{const m=/(\d+)h(\d*)/.exec(t);return m?+m[1]*60+(+m[2]||0):9999},A=sorties(jour).map(a=>({...a,hh:heures(a.horaires)})).sort((x,y)=>hd(x.hh)-hd(y.hh));
 if(A.length){const D=el("details"),S=el("summary","",A.length+" sorties ouvertes ce jour-là");D.open=ouvert;D.ontoggle=()=>{ouvert=D.open};D.append(S);cote.append(D);const cote2=D;A.forEach(a=>{const p=el("a","so");p.href=a.lien;const q=a.hh=="Libre"?"":prix(a.prix);p.append(el("span","",a.nom),el("span","d",(a.hh=="Libre"?"Accès libre":a.hh)+(q?", "+q:"")));cote2.append(p)})}
 g.append(sem,cote);return g}

const VUES={jour:jour_,agenda,recettes,neige};
function rendre(){
 document.body.dataset.o=onglet;
 document.querySelectorAll("[role=tab]").forEach(b=>{const s=b.dataset.id==onglet;b.setAttribute("aria-selected",s);b.tabIndex=s?0:-1});
 const P=$("#page");
 P.setAttribute("aria-labelledby","t-"+onglet);
 const y=P.querySelector(".sem .cols")?.scrollTop;
 P.replaceChildren(...(onglet=="recettes"?[el("h1","vh","Recettes")]:[]),VUES[onglet]());
 if(onglet=="agenda"){const c=P.querySelector(".cols");c.scrollTop=y??(8-H0)*PX}
 if(onglet=="recettes"&&vise&&!TEL){document.getElementById(vise)?.scrollIntoView({block:"start"});vise=null}}
function aller(id){onglet=id;rendre();if(TEL)$("#page").scrollTop=0}
ONGLETS.forEach(([id,t])=>{const b=el("button","",t);b.setAttribute("role","tab");b.id="t-"+id;b.dataset.id=id;b.setAttribute("aria-controls","page");b.onclick=()=>{fiche_=null;aller(id)};$("#onglets").append(b)});
$("#onglets").addEventListener("keydown",e=>{const i=ONGLETS.findIndex(o=>o[0]==onglet),k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;const n=ONGLETS[(i+k+ONGLETS.length)%ONGLETS.length][0];aller(n);$("#t-"+n).focus();e.preventDefault()});
addEventListener("keydown",e=>{if(e.metaKey&&e.key>="1"&&e.key<=String(ONGLETS.length)){aller(ONGLETS[e.key-1][0]);e.preventDefault()}});
// Si la date change pendant que l'app reste ouverte, elle se remet sur le jour courant.
const frais=()=>{if(iso(new Date())!=AUJ)location.reload()};setInterval(frais,60000);addEventListener("focus",frais);document.addEventListener("visibilitychange",frais);
$("#page").setAttribute("role","tabpanel");
rendre();
