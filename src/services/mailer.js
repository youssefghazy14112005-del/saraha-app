import nodemailer from 'nodemailer';
import { config } from '../config.js';

let transporter;
if (config.smtp.host && config.smtp.user && config.smtp.password) {
  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: { user: config.smtp.user, pass: config.smtp.password }
  });
}

export async function sendAppEmail({ to, subject, text, html }) {
  if (!transporter) {
    console.info(`\n[Sarah App email preview]\nTo: ${to}\nSubject: ${subject}\n${text}\n`);
    return;
  }
  await transporter.sendMail({ from: config.smtp.from, to, subject, text, html });
}
