import nodemailer from 'nodemailer';

const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

export const sendResetEmail = async (email, username, token) => {
  const transporter = createTransporter();
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;

  await transporter.sendMail({
    from: `"Memory Timeline" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Reset your Memory Timeline password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; background: #f9fafb; border-radius: 12px;">
        <h2 style="color: #0284c7; margin-bottom: 8px;">Reset Your Password</h2>
        <p style="color: #374151;">Hi <strong>${username}</strong>,</p>
        <p style="color: #6b7280;">We received a request to reset your password. Click the button below to set a new password. This link expires in 1 hour.</p>
        <a href="${resetUrl}" style="display: inline-block; margin: 20px 0; padding: 12px 28px; background: #0284c7; color: white; border-radius: 8px; text-decoration: none; font-weight: bold;">Reset Password</a>
        <p style="color: #9ca3af; font-size: 13px;">If you didn't request this, you can safely ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #9ca3af; font-size: 12px;">Memory Timeline &mdash; Your personal memory keeper</p>
      </div>
    `
  });
};

export const sendVerificationEmail = async (email, username, token) => {
  const transporter = createTransporter();
  const verifyUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`;

  await transporter.sendMail({
    from: `"Memory Timeline" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Verify your Memory Timeline email',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; background: #f9fafb; border-radius: 12px;">
        <h2 style="color: #0284c7;">Welcome to Memory Timeline!</h2>
        <p style="color: #374151;">Hi <strong>${username}</strong>, thanks for joining!</p>
        <p style="color: #6b7280;">Please verify your email address to get started.</p>
        <a href="${verifyUrl}" style="display: inline-block; margin: 20px 0; padding: 12px 28px; background: #0284c7; color: white; border-radius: 8px; text-decoration: none; font-weight: bold;">Verify Email</a>
        <p style="color: #9ca3af; font-size: 12px;">Memory Timeline &mdash; Your personal memory keeper</p>
      </div>
    `
  });
};
