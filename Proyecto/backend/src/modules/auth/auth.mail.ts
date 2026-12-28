import nodemailer from 'nodemailer';
let cached:{token:string;expires:number}|undefined;
async function gmailToken():Promise<string> {
if(cached&&cached.expires>Date.now()+60000)return cached.token;
 const clientId=process.env.GMAIL_CLIENT_ID,clientSecret=process.env.GMAIL_CLIENT_SECRET,refreshToken=process.env.GMAIL_REFRESH_TOKEN;
 if(!clientId||!clientSecret||!refreshToken)throw new Error('Configura OAuth de Gmail');
 const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({client_id:clientId,client_secret:clientSecret,refresh_token:refreshToken,grant_type:'refresh_token'}),signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw new Error('No se pudo renovar el permiso de correo');
 const data=await response.json() as {access_token?:string;expires_in?:number};
if(!data.access_token)throw new Error('Respuesta OAuth inválida');
 cached={token:data.access_token,expires:Date.now()+Number(data.expires_in??3600)*1000};
 return cached.token;
}
async function sendGmail(to:string,subject:string,text:string) {
 const from=process.env.MAIL_FROM;
 if(!from||![from,to].every(v=>/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(v)))throw new Error('Dirección de correo inválida');
 const subjectMime='=?UTF-8?B?'+Buffer.from(subject).toString('base64')+'?=';

const body=Buffer.from(text).toString('base64').match(/.{1,76}/g)?.join('\r\n')??'';
 const mime=['From: '+from,'To: '+to,'Subject: '+subjectMime,'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',body].join('\r\n');
 const response=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:'Bearer '+await gmailToken(),'Content-Type':'application/json'},body:JSON.stringify({raw:Buffer.from(mime).toString('base64url')}),signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw new Error('Gmail no aceptó el correo (HTTP '+response.status+')');
}
export async function sendMail(to:string,subject:string,text:string) {
if(process.env.MAIL_TRANSPORT==='gmail')return sendGmail(to,subject,text);
 const transport=nodemailer.createTransport({host:process.env.SMTP_HOST??'mailpit',port:Number(process.env.SMTP_PORT??1025),secure:process.env.SMTP_SECURE==='true',...(process.env.SMTP_USER?{auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD??''}}:{}),connectionTimeout:5000,greetingTimeout:5000,socketTimeout:10000});
 await transport.sendMail({from:process.env.MAIL_FROM??'notificaciones@fixhub.test',to,subject,text});
}
