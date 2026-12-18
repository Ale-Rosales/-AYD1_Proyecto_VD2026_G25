import nodemailer from 'nodemailer';
export async function sendMail(to:string,subject:string,text:string) {
 const transport=nodemailer.createTransport({host:process.env.SMTP_HOST??'mailpit',port:Number(process.env.SMTP_PORT??1025),secure:process.env.SMTP_SECURE==='true',...(process.env.SMTP_USER?{auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD??''}}:{}),connectionTimeout:5000,greetingTimeout:5000,socketTimeout:10000});
 await transport.sendMail({from:process.env.MAIL_FROM??'notificaciones@fixhub.test',to,subject,text});
}
