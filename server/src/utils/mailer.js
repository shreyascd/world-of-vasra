const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendResetEmail(email, token) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error('SMTP credentials are not configured on the server.');
  }

  const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
  
  await transporter.sendMail({
    from: '"World of Vasra" <noreply@vasra.com>',
    to: email,
    subject: 'Password Reset Request',
    html: `<p>You requested a password reset. Click the link below to reset it:</p>
           <a href="${resetLink}">Reset Password</a>`
  });
}

async function sendOtpEmail(email, otp) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error('SMTP credentials are not configured on the server.');
  }

  await transporter.sendMail({
    from: '"World of Vasra" <noreply@vasra.com>',
    to: email,
    subject: 'Your Login Code',
    html: `<p>Your single-use login code is:</p>
           <h2 style="letter-spacing: 4px; color: #C9A441;">${otp}</h2>
           <p>This code will expire in 5 minutes.</p>`
  });
}

module.exports = { sendResetEmail, sendOtpEmail };
