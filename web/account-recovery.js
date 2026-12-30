(()=>{
 'use strict';
 const api='https://upjxlxrvdnejrmbeiiys.supabase.co/auth/v1';
 const key='sb_publishable_P4zWe5a3rlPQO1jS8dAmOQ_RoQUBekP';
 const get=id=>document.getElementById(id),form=get('recovery-form'),status=get('status'),btn=get('submit'),password=get('password'),confirmation=get('confirmation');
 const fragment=new URLSearchParams(location.hash.slice(1));
 let verified=false,verifiedId=null;
 const clean=fragment.getAll('type').length===1&&fragment.getAll('access_token').length===1&&!fragment.has('error_code')&&!fragment.has('error_description');
 let token=clean&&fragment.get('type')==='recovery'&&!fragment.has('error')?fragment.get('access_token'):null;
 // Strip both access and refresh tokens before any request or navigation. Never persist them.
 try{history.replaceState(null,'',location.pathname)}catch{token=null}
 const msg=s=>{status.textContent=s};
 async function request(path,method='GET',body){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);try{return await fetch(api+path,{method,headers:{apikey:key,Authorization:`Bearer ${token}`,'Content-Type':'application/json'},cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal,body:body===undefined?undefined:JSON.stringify(body)})}finally{clearTimeout(timer)}}
 async function validResponse(r){
   if(!r.ok)return false;
   const data=await r.json();
   if(typeof data?.id!=='string'||!data.id||data.error)return false;
   if(verifiedId!==null&&verifiedId!==data.id)return false;
   verifiedId=data.id;return true;
 }
 async function init(){if(!token)return msg('Link non valido o scaduto. Richiedi un nuovo link dall’app.');try{const r=await request('/user');if(!await validResponse(r)||!token)throw Error('invalid');verified=true;form.hidden=false;msg('Scegli una nuova password di almeno 8 caratteri.')}catch{token=null;msg('Impossibile verificare il link. Richiedine uno nuovo.')}}
 form.addEventListener('submit',async e=>{e.preventDefault();if(!token||!verified||btn.disabled)return;if(password.value.length<8||password.value!==confirmation.value)return msg('Le password devono coincidere e contenere almeno 8 caratteri.');btn.disabled=true;try{const r=await request('/user','PUT',{password:password.value});if(!await validResponse(r)){msg('Password non aggiornata. Controlla i requisiti o richiedi un nuovo link.');return}verified=false;form.hidden=true;msg('Password aggiornata. Torna all’app e accedi di nuovo.');try{const out=await request('/logout?scope=global','POST');if(!out.ok)throw Error('logout')}catch{msg('Password aggiornata. Chiusura delle altre sessioni non confermata. Accedi di nuovo e contatta l’assistenza se necessario.')}token=null;}catch{msg('Aggiornamento non confermato. Controlla l’accesso prima di riprovare.')}finally{password.value='';confirmation.value='';btn.disabled=false}});
 if(typeof window!=='undefined')window.addEventListener('pagehide',()=>{token=null;verified=false;form.hidden=true;password.value='';confirmation.value='';msg('Riapri il link di recupero per continuare.')});
 void init();
})();
