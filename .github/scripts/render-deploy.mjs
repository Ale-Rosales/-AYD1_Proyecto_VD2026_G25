const token=process.env.RENDER_API_KEY;
const sha=process.env.GITHUB_SHA;
const services=[process.env.RENDER_BACKEND_SERVICE_ID,process.env.RENDER_FRONTEND_SERVICE_ID];
if(!token||!sha||services.some(s=>!s)||!process.env.FIXHUB_PUBLIC_URL)throw new Error('Falta configuración de Render');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function call(path,options={}) {
 const response=await fetch('https://api.render.com/v1'+path,{...options,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw new Error('Render API HTTP '+response.status);
 return response.json();
}
for(const service of services){
const base='/services/'+encodeURIComponent(service)+'/deploys';
 const deployment=await call(base,{method:'POST',body:JSON.stringify({commitId:sha})});
 if(!deployment.id)throw new Error('Render no devolvió el ID del despliegue');
 let live=false;
 for(let i=0;i<120;i++){
  const status=await call(base+'/'+encodeURIComponent(deployment.id));
  console.log(service, status.status);
  if(status.status==='live'){
   if(status.commit?.id!==sha)throw new Error('El commit publicado no coincide');
   live=true;break;
  }
if(['build_failed','update_failed','canceled','pre_deploy_failed','deactivated'].includes(status.status))throw new Error('Falló el despliegue: '+status.status);
  await wait(15000);
 }
 if(!live)throw new Error('Render no terminó dentro del límite');
}
const url=process.env.FIXHUB_PUBLIC_URL.replace(/\/$/,'');
for(let i=0;i<12;i++){
 try{
const frontend=await fetch(url+'/healthz',{signal:AbortSignal.timeout(30000)});
  const api=await fetch(url+'/api/v1/health',{signal:AbortSignal.timeout(120000)});
  const health=await api.json();
  if(frontend.ok&&api.ok&&health.status==='ok'&&health.database==='connected'){console.log('Frontend, API y PostgreSQL saludables');process.exit(0);}
 }catch{console.log('Esperando activación de servicios');}
 await wait(10000);
}

throw new Error('No se comprobó la salud del sistema publicado');
