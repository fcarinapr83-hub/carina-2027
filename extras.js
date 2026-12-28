(()=>{
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const box=(k)=>state[k]||(state[k]={});
const now=()=>iso(new Date());
document.head.insertAdjacentHTML("beforeend",`<style>
.cups{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.cup{font-size:28px;border:0;background:none;cursor:pointer;filter:grayscale(1);opacity:.35}.cup.on{filter:none;opacity:1}
.cal-head{display:flex;justify-content:space-between;align-items:center}.cal-head button{border:0;background:#eee6f5;color:#563477;border-radius:50%;width:38px;height:38px;font-size:20px}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:12px 0}.cal b{text-align:center;font-size:12px}.cal button{border:1px solid #e4d9ee;background:#fff;color:#333;border-radius:8px;padding:8px 0;cursor:pointer}
.cal button.ret{background:#fbdce8}.cal button.full{background:#dcefd9}.cal button.sel{outline:2px solid #563477}
.task{display:flex;gap:10px;padding:7px 0;align-items:center}.task input{width:20px;height:20px;flex:none}</style>`);

// Água
const water=document.createElement("article");water.className="panel";
document.querySelector("#page-home .content-grid").before(water);
function drawWater(){const goal=state.waterGoal||8,n=+box("water")[now()]||0;
water.innerHTML=`<div class="panel-head"><h2>💧 Beber água</h2><span class="date-chip">${n}/${goal} copos</span></div><div class="cups">${Array.from({length:goal},(_,i)=>`<button class="cup ${i<n?"on":""}" data-cup="${i+1}" aria-label="Copo ${i+1}">🥛</button>`).join("")}</div><label>Meta de copos <input type="number" min="1" max="20" value="${goal}"></label><p class="save-hint">${n>=goal?"Meta de hoje cumprida! 💜":"Toca num copo depois de beber."}</p>`;
water.querySelectorAll("[data-cup]").forEach(b=>b.onclick=()=>{const v=+b.dataset.cup===n?n-1:+b.dataset.cup;box("water")[now()]=v;const d=box("daily");d[now()]={...d[now()],water:String(v)};const f=document.getElementById("waterGlasses");if(document.getElementById("dailyDate").value===now())f.value=v;save();drawWater()});
water.querySelector("input").onchange=e=>{state.waterGoal=Math.min(20,Math.max(1,+e.target.value||8));save();drawWater()}}

// Pele: ciclo iniciado a 21/12/2026
function skin(d){const w=d.getDay(),early=d<new Date(2027,0,4);const ret=w===1||(w===4&&!early);
const am=["CeraVe limpeza","Glow Serum (2–3 gotas)","Dynasty Cream","SKIN1004 SPF50+"].map(t=>"☀️ "+t);
let pm=["CeraVe limpeza"];if(ret)pm.push("Retinal Celimax (camada fina, pele seca)");if(w!==0)pm.push("Dynasty Cream");if(w===5||w===0)pm.push("Cicaplast (se necessário)");if(w===0)pm.push("Máscara Medicube (semanal ou quinzenal)");
return{tasks:[...am,...pm.map(t=>"🌙 "+t)],mark:ret}}

// Limpeza familiar
function clean(d){const w=d.getDay(),n=Math.ceil(d.getDate()/7);
const t=["Varrer","Limpar as sanitas","Fazer a cama","Arrumar os próprios objetos","Loiça na máquina","Dar comida à gata","Arrumar a cozinha depois do jantar"].map(x=>x+" · Todos");
const week={1:["Aspirar piso de cima · Carina"],2:["Limpar o pó · Miúdos"],3:["Limpar sanitas a fundo · Carina ou Nuno"],4:["Aspirar piso de baixo · Carina"],5:["Manutenção da casa"],6:["Aspirar piso de baixo · Carina","Lavar o chão · Carina","Limpar escadas · Nuno","Mudar areia e limpar WC da gata · Nuno","Limpar os quartos · Cada um o seu","Quintais, Avançado e Barracão · Todos"],0:["Mudar lençóis · Cada um o seu","Lavar e dobrar roupa · Carina","Guardar e arrumar roupa · Cada um"]};
const extra=[];if(w===6){const m={1:["Limpar frigorífico","Limpar micro-ondas"],2:["Limpar portas e rodapés"],3:["Limpar janelas"],4:["Limpar armários da cozinha","Limpeza profunda da zona da gata"]}[n]||[];extra.push(...m.map(x=>"Mensal: "+x))}
if(w===0&&n===1&&d.getMonth()%3===0)extra.push(...["Limpeza profunda dos quartos","Limpar cortinas","Desengordurar cozinha","Limpeza de tapetes"].map(x=>"Trimestral: "+x));
return{tasks:[...t,...week[w],...extra],mark:extra.length>0}}

function calendar(page,title,key,fn){const el=document.createElement("article");el.className="panel";document.querySelector(`#page-${page} .page-heading`).after(el);
let sel=new Date().getFullYear()===2027?new Date():new Date(2027,0,1);
function draw(){const y=sel.getFullYear(),m=sel.getMonth(),k=iso(sel),done=box(key)[k]||[],{tasks}=fn(sel);
let days="STQQSSD".split("").map(x=>`<b>${x}</b>`).join("")+"<span></span>".repeat((new Date(y,m,1).getDay()+6)%7);
for(let i=1;i<=new Date(y,m+1,0).getDate();i++){const d=new Date(y,m,i),r=fn(d),c=(box(key)[iso(d)]||[]).length;days+=`<button data-d="${i}" class="${c>=r.tasks.length?"full":r.mark?"ret":""} ${i===sel.getDate()?"sel":""}">${i}</button>`}
el.innerHTML=`<h2>${title}</h2><div class="cal-head"><button data-m="-1" aria-label="Mês anterior">‹</button><b>${sel.toLocaleDateString("pt-PT",{month:"long",year:"numeric"})}</b><button data-m="1" aria-label="Mês seguinte">›</button></div><div class="cal">${days}</div><h3>${sel.toLocaleDateString("pt-PT",{weekday:"long",day:"numeric",month:"long"})}</h3>${tasks.map(t=>`<label class="task"><input type="checkbox" value="${esc(t)}" ${done.includes(t)?"checked":""}><span>${esc(t)}</span></label>`).join("")}`;
el.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{sel=new Date(y,m,+b.dataset.d);draw()});
el.querySelectorAll("[data-m]").forEach(b=>{const t=new Date(y,m+ +b.dataset.m,1);b.disabled=t.getFullYear()!==2027;b.onclick=()=>{sel=t;draw()}});
el.querySelectorAll(".task input").forEach(c=>c.onchange=()=>{box(key)[k]=[...el.querySelectorAll(".task input:checked")].map(x=>x.value);save();draw()})}
draw()}
drawWater();
calendar("beauty","Pele Renovada 2027 (rosa: noite de retinal)","skinCal",skin);
calendar("homefamily","Limpeza familiar 2027 (rosa: tarefas extra)","cleanCal",clean);
})();
(()=>{
const num=v=>parseFloat(String(v).replace(",","."))||0;
const fmt=n=>n.toLocaleString("pt-PT",{maximumFractionDigits:1});

// Peso
const w=()=>{state.weight||(state.weight={start:"",goal:"",log:{}});state.weight.log||(state.weight.log={});return state.weight};
const panel=document.createElement("article");panel.className="panel";
document.querySelector("#page-daily .page-heading").after(panel);
function drawWeight(){const s=w(),dates=Object.keys(s.log).sort(),vals=dates.map(d=>s.log[d]),cur=vals.at(-1);
let info="Escreve o peso inicial, a meta e vai registando.";
if(s.start&&cur){const lost=s.start-cur;info=`Atual: <b>${fmt(cur)} kg</b> · ${lost>=0?"Perdidos":"A mais"}: <b>${fmt(Math.abs(lost))} kg</b>`;if(s.goal)info+=cur<=s.goal?" · Meta alcançada 💜":` · Faltam: <b>${fmt(cur-s.goal)} kg</b>`}
let chart="";const pts=s.start?[+s.start,...vals]:vals;
if(pts.length>1){const all=s.goal?[...pts,+s.goal]:pts,lo=Math.min(...all)-1,hi=Math.max(...all)+1,y=v=>110-(v-lo)/(hi-lo)*100;
chart=`<svg viewBox="0 0 300 120" width="100%" role="img" aria-label="Evolução do peso">${s.goal?`<line x1="5" x2="295" y1="${y(s.goal)}" y2="${y(s.goal)}" stroke="#6a9b6a" stroke-dasharray="5"/>`:""}<polyline fill="none" stroke="#563477" stroke-width="3" points="${pts.map((v,i)=>`${5+i*290/(pts.length-1)},${y(v)}`).join(" ")}"/></svg>`}
panel.innerHTML=`<h2>⚖️ A minha perda de peso</h2><div class="form-grid"><label>Peso inicial (kg)<input inputmode="decimal" id="wStart" value="${s.start||""}"></label><label>Peso meta (kg)<input inputmode="decimal" id="wGoal" value="${s.goal||""}"></label><label>Data<input type="date" id="wDate" value="${today()}"></label><label>Peso (kg)<input inputmode="decimal" id="wKg"></label></div><button class="primary-btn" id="wAdd">Guardar</button><p>${info}</p>${chart}${dates.reverse().map(d=>`<div class="item-card"><span>${d.split("-").reverse().join("/")} · ${fmt(s.log[d])} kg</span><button data-wdel="${d}">Apagar</button></div>`).join("")}`;
panel.querySelector("#wAdd").onclick=()=>{const q=i=>panel.querySelector(i).value;s.start=num(q("#wStart"))||"";s.goal=num(q("#wGoal"))||"";if(num(q("#wKg")))s.log[q("#wDate")||today()]=num(q("#wKg"));save();drawWeight();toast("Peso guardado")};
panel.querySelectorAll("[data-wdel]").forEach(b=>b.onclick=()=>{delete s.log[b.dataset.wdel];save();drawWeight()})}

// Livros: páginas, horas e resumo
document.getElementById("bookReview").parentElement.insertAdjacentHTML("beforebegin",'<label>Número de páginas<input type="number" min="0" id="bookPages"></label><label>Horas de leitura<input inputmode="decimal" id="bookHours"></label>');
const add=document.getElementById("addBook"),orig=add.onclick;
add.onclick=e=>{const p=num(bookPages.value),h=num(bookHours.value),n=state.books.length;orig.call(add,e);if(state.books.length>n){Object.assign(state.books[0],{pages:p,hours:h});bookPages.value="";bookHours.value="";save();renderBooks()}};
const sum=document.createElement("article");sum.className="panel";document.getElementById("bookList").before(sum);
const base=renderBooks;
renderBooks=function(){base();
const read=state.books.filter(b=>b.status==="Lido"&&(!b.end||b.end.startsWith("2027")));
const total=k=>fmt(state.books.filter(b=>read.includes(b)||(k==="hours"&&b.status==="A ler")).reduce((a,b)=>a+(b[k]||0),0));
sum.innerHTML=`<h2>O meu ano de leitura 2027</h2><p><b>${read.length}</b> livros lidos · <b>${total("pages")}</b> páginas · <b>${total("hours")}</b> horas</p>`;
bookList.querySelectorAll("[data-del-book]").forEach(btn=>{const b=state.books.find(x=>x.id===btn.dataset.delBook),card=btn.closest(".item-card");
card.querySelector(".meta").insertAdjacentHTML("beforeend",`<label>Páginas<input data-k="pages" inputmode="numeric" value="${b.pages||""}"></label><label>Horas lidas<input data-k="hours" inputmode="decimal" value="${b.hours||""}"></label>`);
card.querySelectorAll("[data-k]").forEach(i=>i.onchange=()=>{b[i.dataset.k]=num(i.value);save();renderBooks()})})};
drawWeight();renderBooks();
})();
