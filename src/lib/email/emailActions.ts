import { DateTime } from "luxon";
import { createTransport } from "nodemailer";
import { resetPasswordPath } from "@/constants/routes";
import { BASE_URL, NOREPLY_EMAIL, SITE_DOMAIN, SITE_NAME, SUPPORT_EMAIL } from "@/constants/site";

const SMTP_HOST = "smtp.hostinger.com";
const SMTP_SSL_PORT = 465;

if (!process.env.NOREPLY_EMAIL_PASSWORD) {
   throw new Error("email password env variable not set");
}

const transporter = createTransport({
   host: SMTP_HOST,
   port: SMTP_SSL_PORT,
   secure: true,
   auth: {
      user: NOREPLY_EMAIL,
      pass: process.env.NOREPLY_EMAIL_PASSWORD,
   }
});

type Email = {
   to: string;
   subject: string;
   bodyHtml: string;
   // logged on the server once the email is sent
   logMessage: string;
};

export async function sendPasswordResetEmail(userEmail: string, resetToken: string, tokenExpiryDate: string) {
   const resetLink = `${BASE_URL}${resetPasswordPath(resetToken)}`;
   const expiry = DateTime.fromISO(tokenExpiryDate).toLocaleString(DateTime.DATETIME_MED_WITH_WEEKDAY);

   await sendEmail({
      to: userEmail,
      subject: "Password Reset Request",
      bodyHtml: `
         <p>We received a password reset request for your account on ${SITE_DOMAIN}. 我们刚收到您的账户密码重置要求。 To proceed, please click the link below: 要继续，请点击以下的链接：</p>
         <a href="${resetLink}">${resetLink}</a>
         <p>If you didn't request for a password reset, you may ignore this email. Your password will remain unchanged. 若您没要求重置密码，可忽略此邮件。</p>
         <p>For security reasons, this link will expire at ${expiry}. If you require assistance, feel free to contact support at ${SUPPORT_EMAIL}. Please do not reply to this email.</p>
      `,
      logMessage: `User ${userEmail} requested for password reset.`,
   });
}

export async function sendResetPasswordUpdateEmail(userEmail: string) {
   await sendEmail({
      to: userEmail,
      subject: "Your Password Has Been Reset",
      bodyHtml: `
         <p>Your password for your ${SITE_DOMAIN} account has just been changed. If this was intentional, you may ignore this email.</p>
         <p>If you did not authorise this change, please contact us at ${SUPPORT_EMAIL} immediately to secure your account. Please do not reply to this email.</p>
      `,
      logMessage: `User ${userEmail} has just reset their password.`,
   });
}

// failing to send an email is logged, but does not interrupt the caller
async function sendEmail({ to, subject, bodyHtml, logMessage }: Email) {
   try {
      const html = renderEmail(to, bodyHtml);
      const { response } = await transporter.sendMail({ from: NOREPLY_EMAIL, to, subject, html });

      console.log(`${logMessage} Email sent: ${response}`);
   } catch (error) {
      console.error("Error sending email:", error);
   }
}

function renderEmail(recipient: string, bodyHtml: string): string {
   return `
      <div>
         <div>
            <p>Hi ${recipient},</p>
            <br/>
            ${bodyHtml}
            <br/>
         </div>
         <div>
            <p>Best Regards,<br/>${SITE_NAME}</p>
         </div>
      </div>
   `;
}
