(()=>{
 'use strict';
 const api='https://upjxlxrvdnejrmbeiiys.supabase.co',key='sb_publishable_P4zWe5a3rlPQO1jS8dAmOQ_RoQUBekP';
 const get=id=>document.getElementById(id),form=get('deletion-form'),status=get('status'),btn=get('submit'),email=get('email'),password=get('password'),confirm=get('confirm');
 const msg=s=>{status.textContent=s};
 async function request(path,method,body,token){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);try{return await fetch(api+path,{method,headers:{apikey:key,Authorization:`Bearer ${token||key}`,'Content-Type':'application/json'},cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal,body:body===undefined?undefined:JSON.stringify(body)})}finally{clearTimeout(timer)}}
 form.addEventListener('submit',async e=>{e.preventDefault();if(btn.disabled||!confirm.checked)return;btn.disabled=true;let token=null;try{msg('Verifica account…');const r=await request('/auth/v1/token?grant_type=password','POST',{email:email.value.trim(),password:password.value});password.value='';if(!r.ok){msg('Accesso non riuscito. Controlla le credenziali.');return}const session=await r.json();token=session?.access_token;if(!token)throw Error('session');const out=await request('/rest/v1/rpc/request_account_deletion','POST',{},token);if(!out.ok)throw Error('request');
 const body=(await out.text()).trim();
 if(body&&body!=='null'&&body!=='{}')throw Error('unexpected response');
 email.value='';confirm.checked=false;form.hidden=true;msg('Richiesta di cancellazione registrata. Le nuove attività di gioco e le notifiche push sono sospese. La richiesta non equivale ancora alla cancellazione effettiva.')}catch{msg('Richiesta non confermata. Verifica lo stato nell’app prima di riprovare.')}finally{password.value='';if(token){try{await request('/auth/v1/logout?scope=local','POST',undefined,token)}catch{}}token=null;confirm.checked=false;btn.disabled=false}});
 btn.disabled=false;
})();
