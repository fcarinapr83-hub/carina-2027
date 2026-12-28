// Cloud sync for CARINA 2027. Uses only Supabase Publishable key + RLS.
(() => {
  const CONFIG_KEY = 'carina2027_supabase_config';
  let client = null, user = null, timer = null, applyingCloud = false;
  const $ = id => document.getElementById(id);
  const status = (id, msg) => { if ($(id)) $(id).textContent = msg; };
  function config(){ try { return JSON.parse(localStorage.getItem(CONFIG_KEY)||'{}'); } catch { return {}; } }
  function initClient(){
    const c=config();
    if (!window.supabase?.createClient || !c.url || !c.key) { client=null; return false; }
    try { client=window.supabase.createClient(c.url,c.key); return true; } catch(e) { client=null; return false; }
  }
  function showUser(){ status('authStatus', user ? `Sessão iniciada: ${user.email}` : 'Sem sessão iniciada.'); }
  async function loadCloud(){
    if(!client || !user) return;
    status('cloudStatus','A procurar os teus dados na nuvem…');
    const {data,error}=await client.from('planner_data').select('data').eq('user_id',user.id).maybeSingle();
    if(error){status('cloudStatus',`Não foi possível ler a nuvem: ${error.message}`);return;}
    if(data?.data){
      // Cloud copy becomes the current copy after login; local data is kept as a backup export.
      applyingCloud=true;
      try { const merged={...window.defaultState,...data.data}; const stable=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(n=>[n,x[n]])):x); const local=JSON.parse(localStorage.getItem('carina2027_v1')||'{}'); if(stable(local)!==stable(merged)){ localStorage.setItem('carina2027_v1',JSON.stringify(merged)); location.reload(); } }
      finally { applyingCloud=false; }
    } else {
      await pushCloud();
    }
    status('cloudStatus','Ligação ativa. Os teus dados estão sincronizados com esta conta.');
  }
  async function pushCloud(){
    if(!client || !user || applyingCloud) return;
    const raw=localStorage.getItem('carina2027_v1'); if(!raw) return;
    const data=JSON.parse(raw);
    const {error}=await client.from('planner_data').upsert({user_id:user.id,data,updated_at:new Date().toISOString()},{onConflict:'user_id'});
    if(error) status('cloudStatus',`Erro ao sincronizar: ${error.message}`);
    else status('cloudStatus','Sincronizado ☁');
  }
  window.queueCloudSave=()=>{ if(!client||!user||applyingCloud)return; clearTimeout(timer); timer=setTimeout(pushCloud,900); };
  async function refreshSession(){
    if(!initClient()){status('cloudStatus','Guarda primeiro a URL e a Publishable key.');return;}
    const {data,error}=await client.auth.getSession();
    if(error){status('authStatus',error.message);return;}
    user=data.session?.user||null; showUser();
    if(user) await loadCloud();
  }
  $('saveConfig')?.addEventListener('click',()=>{
    const url=$('sbUrl').value.trim().replace(/\/$/,''); const key=$('sbKey').value.trim();
    if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)||!key.startsWith('sb_publishable_')){status('cloudStatus','Confirma a Project URL e a chave sb_publishable_.');return;}
    localStorage.setItem(CONFIG_KEY,JSON.stringify({url,key})); $('sbKey').value=''; initClient(); status('cloudStatus','Ligação guardada neste dispositivo. Agora inicia sessão.');
  });
  $('testConfig')?.addEventListener('click',async()=>{if(!initClient()){status('cloudStatus','Preenche e guarda primeiro a URL e a chave.');return;}const {error}=await client.from('planner_data').select('user_id').limit(1);status('cloudStatus',error?`A ligação respondeu, mas a tabela/políticas ainda podem faltar: ${error.message}`:'Ligação à base de dados concluída.');});
  $('signUp')?.addEventListener('click',async()=>{if(!initClient())return status('authStatus','Configura primeiro a ligação.');const email=$('authEmail').value.trim(),password=$('authPassword').value;if(!email||password.length<8)return status('authStatus','Introduz email e uma palavra-passe com pelo menos 8 caracteres.');const {data,error}=await client.auth.signUp({email,password});status('authStatus',error?error.message:(data.session?'Conta criada e sessão iniciada.':'Conta criada. Confirma o email se o Supabase pedir.'));if(data.session){user=data.user;showUser();await loadCloud();}});
  $('signIn')?.addEventListener('click',async()=>{if(!initClient())return status('authStatus','Configura primeiro a ligação.');const {data,error}=await client.auth.signInWithPassword({email:$('authEmail').value.trim(),password:$('authPassword').value});if(error)return status('authStatus',error.message);user=data.user;showUser();await loadCloud();});
  $('signOut')?.addEventListener('click',async()=>{if(client)await client.auth.signOut();user=null;showUser();status('cloudStatus','Sessão terminada. Os dados locais continuam neste dispositivo.');});
  const c=config(); if(c.url)$('sbUrl').value=c.url;
  initClient(); refreshSession();
})();
