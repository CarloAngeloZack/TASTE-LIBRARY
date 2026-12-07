const $=s=>document.querySelector(s), pad=n=>String(n).padStart(2,"0");
const total=ENTRIES.length, cats=[...new Set(ENTRIES.map(e=>e.category))];
let cat="ALL", term="";
const img=e=>e.image?`style="background-image:url('${e.image}')"`:"";
const driveId=u=>(u.match(/[?&]id=([^&]+)/)||[])[1];
const media=(e,big)=>e.video&&driveId(e.video)?`<div class="img"><iframe src="https://drive.google.com/file/d/${driveId(e.video)}/preview" loading="lazy" allow="autoplay; fullscreen" allowfullscreen style="width:100%;height:${big?"62vh":"100%"};border:0;display:block;${big?"":"pointer-events:none"}"></iframe></div>`:e.video?(big?`<video class="vid" src="${e.video}" poster="${e.image}" controls autoplay loop muted playsinline></video>`:`<div class="img"><video src="${e.video}#t=0.1" poster="${e.image}" muted loop playsinline preload="auto" referrerpolicy="no-referrer"></video></div>`):`<div class="img" ${img(e)}></div>`;
const io=new IntersectionObserver(es=>es.forEach(x=>x.isIntersecting?x.target.play().catch(()=>{}):x.target.pause()),{threshold:.5});
function chips(){
  $("#chips").innerHTML=["ALL",...cats].map(c=>{
    const n=c==="ALL"?total:ENTRIES.filter(e=>e.category===c).length;
    return `<button class="chip ${c===cat?"on":""}" data-c="${c}">${c}<small>${n}</small></button>`}).join("");
}
function render(){
  const list=ENTRIES.map((e,i)=>({...e,i})).filter(e=>(cat==="ALL"||e.category===cat)&&
    (e.name+e.vibe+e.category+e.tags.join(" ")).toLowerCase().includes(term));
  $("#grid").innerHTML=list.map(e=>`<article class="card" data-i="${e.i}">${media(e)}
    <div class="body"><div class="meta"><b>${e.category}</b><span>${e.video?"▶ ":""}${pad(e.i+1)} / ${total}</span></div>
    <h3>${e.name}</h3><p class="vibe">${e.vibe}</p>
    <div class="tags">${e.tags.slice(0,3).map(t=>`<span class="tag">${t}</span>`).join("")}${e.tags.length>3?`<span class="tag">+${e.tags.length-3} more</span>`:""}</div></div></article>`).join("")
    ||'<p class="empty">No matches.</p>';
  document.querySelectorAll(".card video").forEach(v=>io.observe(v));
}
function open(i){
  const e=ENTRIES[i];
  $("#sheet").innerHTML=`<button class="x" aria-label="Close">×</button>${media(e,1)}<div class="in">
    <div class="meta"><b>${e.category}</b><span>${pad(i+1)} / ${total}</span></div><h2>${e.name}</h2><p class="vibe">${e.vibe}</p>
    <div class="tags">${e.tags.map(t=>`<span class="tag">${t}</span>`).join("")}</div>
    <h4>Description</h4><p>${e.description}</p>
    <h4>Components</h4><ul>${e.components.map(c=>`<li>${c}</li>`).join("")}</ul>
    <h4>Reusable prompt</h4><pre id="pr">${e.prompt}</pre><button class="btn" id="cp">Copy prompt</button></div>`;
  $("#modal").classList.add("open");
}
const close=()=>{$("#modal").classList.remove("open");$("#sheet").innerHTML=""};
$("#chips").onclick=e=>{const c=e.target.closest(".chip");if(c){cat=c.dataset.c;chips();render()}};
$("#q").oninput=e=>{term=e.target.value.toLowerCase();render()};
$("#grid").onclick=e=>{const c=e.target.closest(".card");if(c)open(+c.dataset.i)};
$("#modal").onclick=e=>{
  if(e.target.id==="modal"||e.target.closest(".x"))close();
  if(e.target.id==="cp"){navigator.clipboard.writeText($("#pr").textContent);e.target.textContent="Copied ✓";setTimeout(()=>e.target.textContent="Copy prompt",1500)}};
document.onkeydown=e=>e.key==="Escape"&&close();
chips();render();
