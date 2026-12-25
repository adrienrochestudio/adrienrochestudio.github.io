// Version téléphone : le contenu privé (billets, références, numéros) est déchiffré sur l'appareil avec le code.
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));let CLE=null;
async function cle(code){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(code),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt:b64(SEL),iterations:310000,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["decrypt"])}
async function clair(chemin){const b=new Uint8Array(await(await fetch("./"+chemin)).arrayBuffer());return crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},CLE,b.slice(12))}
const script=t=>{const s=document.createElement("script");s.textContent=t;document.body.append(s)},charge=u=>new Promise((ok,ko)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=ko;document.body.append(s)});
async function ouvrir(code){CLE=await cle(code);const t=new TextDecoder().decode(await clair("prive/donnees.bin"));
 try{localStorage.setItem("code",code)}catch{}
 document.getElementById("page").replaceChildren();script(t);await charge("./app.js");
 const vus={};window.image=async(im,p)=>{im.src=vus[p]||(vus[p]=URL.createObjectURL(new Blob([await clair(CHIFFRES[p])],{type:"image/jpeg"})))};
 window.neige_=async N=>{N.srcdoc=new TextDecoder().decode(await clair("prive/neige.bin"))};
 // Billets : déchiffrés à la demande, affichés dans la page.
 const brut=window.voir;window.voir=async(titre,pages)=>{const u=await Promise.all(pages.map(async p=>URL.createObjectURL(new Blob([await clair(p)],{type:"image/jpeg"}))));brut(titre,u)};
 if(!navigator.standalone&&!matchMedia("(display-mode: standalone)").matches&&/iPhone|iPad/.test(navigator.userAgent)){const a=document.createElement("div");a.id="aide";a.className="g";const p=document.createElement("p");p.textContent="Pour l'installer : bouton Partager, puis « Sur l'écran d'accueil ».";const b=document.createElement("button");b.className="pil";b.textContent="Fermer";b.onclick=()=>a.remove();a.append(p,b);document.body.append(a)}}
function demander(err){const P=document.getElementById("page"),s=document.createElement("section");s.className="g code";
 const h=document.createElement("h1");h.textContent="Noël";const p=document.createElement("p");p.className="d";p.textContent="Le code, une seule fois sur ce téléphone.";
 const f=document.createElement("form"),i=document.createElement("input"),b=document.createElement("button");i.type="text";i.autocomplete="off";i.autocapitalize="none";i.spellcheck=false;i.setAttribute("aria-label","Code");b.className="pil fort";b.textContent="Ouvrir";f.append(i,b);
 f.onsubmit=e=>{e.preventDefault();ouvrir(i.value.trim().toLowerCase().replace(/[^a-z0-9]/g,"")).catch(()=>demander(true))};s.append(h,p,f);
 if(err){const e=document.createElement("p");e.className="err";e.textContent="Ce n'est pas le bon code.";s.append(e)}P.replaceChildren(s);i.focus()}
let c=null;try{c=localStorage.getItem("code")}catch{}
if(c)ouvrir(c).catch(()=>demander(false));else demander(false);
if("serviceWorker"in navigator){navigator.serviceWorker.register("./sw.js");let r=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!r&&!document.querySelector("input:focus")){r=true;location.reload()}})}
// Tirer vers le bas, tout en haut de la page, recharge l'app et prend la dernière version.
{let y0=null,t=null;const P=document.getElementById("page"),SEUIL=90;
 addEventListener("touchstart",e=>{y0=P.scrollTop<=0&&!P.hidden&&!document.querySelector("dialog[open]")&&e.touches.length==1?e.touches[0].clientY:null},{passive:true});
 addEventListener("touchmove",e=>{if(y0==null)return;const d=e.touches[0].clientY-y0;if(d<12){if(t){t.remove();t=null}return}
  if(!t){t=document.createElement("div");t.id="tirer";t.className="g";document.body.append(t)}t.textContent=d>SEUIL?"Relâcher pour recharger":"Tirer pour recharger";t.dataset.ok=d>SEUIL?1:"";t.style.transform="translate(-50%,"+Math.min(d/2,70)+"px)"},{passive:true});
 addEventListener("touchend",async()=>{if(!t)return;const ok=t.dataset.ok;if(!ok){t.remove();t=null;return}t.textContent="Rechargement";
  try{const g=await navigator.serviceWorker?.getRegistration();await g?.update()}catch{}location.reload()})}
// Au retour dans l'app, vérifier s'il y a une nouvelle version.
document.addEventListener("visibilitychange",()=>{if(!document.hidden)navigator.serviceWorker?.getRegistration().then(g=>g?.update())});
