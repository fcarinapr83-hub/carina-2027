(() => {
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const DAYS = ['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
const todayIdx = () => (new Date().getDay()+6)%7;
const dateOf = i => { const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-todayIdx()+i); return d; };
const $ = id => document.getElementById(id);
const panel = (id) => { const a=document.createElement('article'); a.className='panel'; a.id=id; return a; };
let skinDay = todayIdx(), cleanDay = todayIdx();

/* Água */
const GOAL = 8;
const water = panel('waterPanel');
document.querySelector('#page-home .content-grid').before(water);
function renderWater(){
  const n = Number(state.daily[today()]?.water)||0;
  water.innerHTML = `<div class="panel-head"><h2>💧 Beber água</h2><span class="date-chip">${n}/${GOAL} copos</span></div>
  <div class="drops">${Array.from({length:GOAL},(_,i)=>`<button class="drop ${i<n?'on':''}" data-water="${i+1}" aria-label="${i+1} copos">💧</button>`).join('')}</div>
  <div class="button-row"><button class="secondary-btn" data-water="${Math.max(0,n-1)}">−1 copo</button><button class="primary-btn" data-water="${n+1}">+1 copo</button></div>
  ${n>=GOAL?'<p class="save-hint">Meta de hoje cumprida 💜</p>':''}`;
  if($('dailyDate').value===today()) $('waterGlasses').value = n||'';
}

/* Listas com visto */
const row = (store,key,label,who='') => `<label class="checkline"><input type="checkbox" data-store="${store}" data-key="${esc(key)}" ${state[store]?.[key]?'checked':''}> <span>${esc(label)}${who?` <small>· ${esc(who)}</small>`:''}</span></label>`;
const tabs = (kind,sel) => `<div class="day-tabs">${DAYS.map((d,i)=>`<button class="${i===sel?'sel':''}" data-${kind}="${i}">${d}<small>${dateOf(i).getDate()}</small></button>`).join('')}</div>`;

/* Skincare: 90 dias, 21 dez 2026 a 20 mar 2027 */
const skin = panel('skinPanel');
const old = document.querySelector('#page-beauty .panel'); old.hidden = true; old.before(skin);
function renderSkin(){
  const date = dateOf(skinDay), k = iso(date);
  const n = Math.round((date - new Date(2026,11,21,12))/864e5);
  let body = '<p class="save-hint">Fora dos 90 dias (21 dez a 20 mar).</p>';
  if(n>=0 && n<90){
    const week = Math.floor(n/7)+1;
    const retinal = skinDay===0 || (skinDay===3 && week>2);
    const night = ['CeraVe Limpeza'];
    if(retinal) night.push('Retinal Celimax (camada fina, pele seca)','Dynasty Cream');
    else if(skinDay===6) night.push('Cicaplast B5+ (se necessário)');
    else night.push('Dynasty Cream');
    if(skinDay===4) night.push('Cicaplast B5+ (se necessário)');
    if(!retinal) night.push('Máscara Medicube (opcional, 1x por semana ou de 15 em 15 dias)');
    const list = (p,items) => items.map(t=>row('skinChecks',`${k}|${p}|${t}`,t)).join('');
    body = `<p class="save-hint">Semana ${week} · Dia ${n+1} de 90 · ${retinal?'Noite de retinal':skinDay===5?'Noite de hidratação':'Noite de recuperação'}</p>
    <div class="check-columns"><div><h3>☀️ Manhã</h3>${list('m',['CeraVe Limpeza','Glow Serum (2–3 gotas; de início ter. e sáb.)','Dynasty Cream','SKIN1004 SPF50+'])}</div><div><h3>🌙 Noite</h3>${list('n',night)}</div></div>`;
  }
  skin.innerHTML = `<h2>Calendário de skincare</h2>${tabs('skin',skinDay)}${body}<p class="save-hint">Se houver irritação, reduz a frequência do retinal.</p>`;
}

/* Limpeza da família */
const DAILY = ['Varrer','Limpar as sanitas','Fazer a cama de cada um','Arrumar os próprios objetos','Pôr a loiça na máquina','Dar comida à gata','Arrumar a cozinha depois do jantar'];
const PLAN = [
  [['Aspirar piso de cima','Carina']],
  [['Limpar o pó','Miúdos']],
  [['Limpar sanitas a fundo','Carina ou Nuno']],
  [['Aspirar piso de baixo','Carina']],
  [['Manutenção da casa','']],
  [['Aspirar piso de baixo','Carina'],['Limpar escadas','Nuno'],['Lavar o chão','Carina'],['Mudar areia e limpar WC da gata','Nuno'],['Limpeza completa dos quartos','Cada um o seu'],['Quintais, avançado e barracão','Todos']],
  [['Mudar lençóis','Cada um o seu'],['Lavar e dobrar roupa','Carina'],['Guardar roupa','Cada um o seu'],['Arrumar a roupa','Cada um']]
];
const MONTHLY = [['Limpar frigorífico','Limpar micro-ondas'],['Limpar portas e rodapés'],['Limpar janelas'],['Limpar armários da cozinha']];
const QUARTER = ['Limpeza profunda dos quartos (roupeiros, debaixo da cama)','Limpar cortinas','Desengordurar cozinha (exaustor, armários)','Limpeza de tapetes'];
const clean = panel('cleanPanel');
document.querySelector('#page-homefamily .page-heading').after(clean);
function renderClean(){
  const date = dateOf(cleanDay), k = iso(date), q = `${date.getFullYear()}-T${Math.floor(date.getMonth()/3)+1}`;
  const month = cleanDay===5 ? (MONTHLY[Math.ceil(date.getDate()/7)-1]||[]) : [];
  const list = (items) => items.map(([t,w])=>row('cleanChecks',`${k}|${t}`,t,w)).join('');
  clean.innerHTML = `<h2>Calendário de limpeza da família</h2>${tabs('clean',cleanDay)}
  <h3>Tarefas do dia</h3>${list(PLAN[cleanDay])}
  ${month.length?`<h3>Este mês</h3>${list(month.map(t=>[t,'']))}`:''}
  <h3>Todos os dias</h3>${list(DAILY.map(t=>[t,'Todos']))}
  <h3>Este trimestre</h3>${QUARTER.map(t=>row('cleanChecks',`${q}|${t}`,t)).join('')}`;
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-water],[data-skin],[data-clean]'); if(!b) return;
  if(b.dataset.water!==undefined){ const d=state.daily[today()]||{}; d.water=Number(b.dataset.water); state.daily[today()]=d; save(); renderWater(); }
  else if(b.dataset.skin!==undefined){ skinDay=Number(b.dataset.skin); renderSkin(); }
  else { cleanDay=Number(b.dataset.clean); renderClean(); }
});
document.addEventListener('change', e => {
  const c = e.target.closest('[data-store]'); if(!c) return;
  state[c.dataset.store] = state[c.dataset.store]||{};
  state[c.dataset.store][c.dataset.key] = c.checked; save();
});
const extra = () => { renderWater(); renderSkin(); renderClean(); };
const base = renderAll;
renderAll = () => { base(); extra(); };
extra();
})();
