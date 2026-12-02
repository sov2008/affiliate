import nodemailer from 'nodemailer';

export async function sendOtpEmail(toEmail: string, code: string): Promise<void> {
  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.MAIL_FROM || 'PromoRadar <noreply@promoradar.store>';

  const subject = `Your PromoRadar sign-in code: ${code}`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:16px;">
      <h2 style="margin:0 0 12px;font-size:20px;color:#111827;">PromoRadar Personal Hub</h2>
      <p style="margin:0 0 20px;font-size:14px;color:#4b5563;">Use the 6-digit verification code below to sign in. It expires in 10 minutes.</p>
      <div style="font-size:32px;font-weight:800;letter-spacing:8px;text-align:center;padding:16px;background:#f3f4f6;border-radius:12px;color:#111827;">
        ${code}
      </div>
      <p style="margin:20px 0 0;font-size:12px;color:#9ca3af;">If you did not request this code, you can safely ignore this email.</p>
    </div>
  `;

  if (resendKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ from: fromEmail, to: [toEmail], subject, html })
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Resend API error: ${errText}`);
    }
    return;
  }

  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpHost && smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: smtpUser, pass: smtpPass }
    });
    await transporter.sendMail({ from: fromEmail, to: toEmail, subject, html });
    return;
  }

  console.warn(`[Mailer] No RESEND_API_KEY or SMTP configured. OTP for ${toEmail}: ${code}`);
}
