import nodemailer from 'nodemailer';
import logger from '../../../core/logger/logger';

class EmailService {
  private transporter: nodemailer.Transporter | null = null;
  private isConfigured = false;

  constructor() {
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass }
      });
      this.isConfigured = true;
      logger.info('SMTP Email Service initialized successfully.');
    } else {
      logger.warn(
        'SMTP configurations missing (SMTP_HOST, SMTP_USER, SMTP_PASS). Falling back to Console Log email transport.'
      );
    }
  }

  private async sendEmail(options: { to: string; subject: string; html: string; text?: string }) {
    if (this.isConfigured && this.transporter) {
      try {
        await this.transporter.sendMail({
          from: `"NovaCart Support" <${process.env.SMTP_USER}>`,
          to: options.to,
          subject: options.subject,
          html: options.html,
          text: options.text || 'Please use an HTML-compatible client to read this message.'
        });
        logger.info(`Email sent successfully to ${options.to} (Subject: ${options.subject})`);
      } catch (err: any) {
        logger.error(`Error sending email to ${options.to}: ${err.message}`);
        // Log links anyway so flow is not broken
        logger.info(`Fallback Content:\n${options.html}`);
      }
    } else {
      logger.info(
        `[MOCK EMAIL TRANSPORT - TO: ${options.to}] SUBJECT: ${options.subject}\nBODY:\n${options.html.replace(/<[^>]*>/g, '')}`
      );
    }
  }

  public async sendWelcome(to: string, name: string) {
    const html = `
      <div style="font-family: sans-serif; padding: 20px; line-height: 1.6;">
        <h2>Welcome to NovaCart, ${name}!</h2>
        <p>Your account has been successfully created. We are excited to have you with us on the trail!</p>
        <p>&mdash; The NovaCart Team</p>
      </div>
    `;
    await this.sendEmail({ to, subject: 'Welcome to NovaCart!', html });
  }

  public async sendVerification(to: string, token: string) {
    const clientUrl = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
    const verifyLink = `${clientUrl}/verify-email?token=${token}`;
    const html = `
      <div style="font-family: sans-serif; padding: 20px; line-height: 1.6;">
        <h2>Verify Your Email Address</h2>
        <p>Please click the button below to verify your email address and activate your account:</p>
        <div style="margin: 24px 0;">
          <a href="${verifyLink}" style="background: #e65f2b; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Verify Email</a>
        </div>
        <p>If you did not request this, please ignore this email.</p>
        <p>Link: <a href="${verifyLink}">${verifyLink}</a></p>
      </div>
    `;
    await this.sendEmail({ to, subject: 'Verify Your Email Address &mdash; NovaCart', html });
  }

  public async sendPasswordReset(to: string, token: string) {
    const clientUrl = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
    const resetLink = `${clientUrl}/reset-password?token=${token}`;
    const html = `
      <div style="font-family: sans-serif; padding: 20px; line-height: 1.6;">
        <h2>Reset Your Password</h2>
        <p>You requested a password reset. Click the button below to establish a new password:</p>
        <div style="margin: 24px 0;">
          <a href="${resetLink}" style="background: #e65f2b; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Reset Password</a>
        </div>
        <p>If you did not request a password reset, please ignore this email. The link will expire in 1 hour.</p>
        <p>Link: <a href="${resetLink}">${resetLink}</a></p>
      </div>
    `;
    await this.sendEmail({ to, subject: 'Reset Your Password &mdash; NovaCart', html });
  }

  public async sendPasswordChangedNotification(to: string) {
    const html = `
      <div style="font-family: sans-serif; padding: 20px; line-height: 1.6;">
        <h2>Password Updated Successfully</h2>
        <p>Your NovaCart account password has been updated. If you did not make this change, please contact support immediately.</p>
        <p>&mdash; The NovaCart Team</p>
      </div>
    `;
    await this.sendEmail({ to, subject: 'Security Notice: Password Updated &mdash; NovaCart', html });
  }
}

export const emailService = new EmailService();
export default emailService;
