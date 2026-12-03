import nodemailer from "nodemailer";

// Check whether the required SMTP configuration exists.
// The reset endpoint can report a configuration problem
// Without pretending that an email was sent.

export const isMailerConfigured = () => {
  return Boolean(
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    process.env.EMAIL_FROM,
  );
};

// Create the SMTP transporter only when sending an email.
// This avoids creating a connection at module import time.
const createTransporter = () => {
  if (!isMailerConfigured()) {
    throw new Error("SMTP email configuration is incomplete.");
  }

  return nodemailer.createTransport({
    host: process.env.SMPT_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const sendPasswordResetEmail = async (email, resetUrl) => {
  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Reset your ThinkBoard password",

    // Plain-text version for email clients that don't render HTML.
    text: `You requested a password reset. Open this link to reset your password: ${resetUrl}. This link expires soon. If you did not request this, ignore this email.`,

    // HTML version for email clients that support HTML.
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto;">
        <h2>Reset your ThinkBoard password</h2>
        <p>We received a request to reset your password.</p>
        <p>
          <a href="${resetUrl}"
             style="display:inline-block;padding:12px 18px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px;">
            Reset password
          </a>
        </p>
        <p>This link expires in ${process.env.PASSWORD_RESET_TOKEN_TTL_MINUTES || 15} minutes.</p>
        <p>If you did not request a password reset, you can ignore this email.</p>
      </div>
    `,
  });
};
