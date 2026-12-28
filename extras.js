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
