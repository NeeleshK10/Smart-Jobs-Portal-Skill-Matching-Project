import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

let transporter;
let isMailerConfigured = false;

// Create SMTP Transporter
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;

if (smtpUser && smtpPass) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.mailtrap.io",
    port: parseInt(process.env.SMTP_PORT || "2525"),
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
  isMailerConfigured = true;
  console.log("[MAILER] Nodemailer SMTP transporter configured successfully");
} else {
  // Mock transporter that logs to console
  transporter = {
    sendMail: async (mailOptions) => {
      console.log(`=============================================`);
      console.log(`[SMTP MOCK EMAIL SENT]`);
      console.log(`To     : ${mailOptions.to}`);
      console.log(`Subject: ${mailOptions.subject}`);
      console.log(`From   : ${mailOptions.from || process.env.SMTP_FROM || 'noreply@smartjobs.com'}`);
      console.log(`---------------------------------------------`);
      console.log(`Text   : ${mailOptions.text}`);
      console.log(`=============================================`);
      return { messageId: `mock_${Date.now()}` };
    }
  };
  console.warn(
    "[MAILER] SMTP credentials missing in .env. Falling back to Console mock email service."
  );
}

export const getMailerStatus = () => isMailerConfigured;
export default transporter;
