import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let cachedTransporter = null;

/**
 * Check whether required SMTP environment variables are present
 */
export const isSmtpConfigured = (smtpCfg = env.smtp) => {
  return Boolean(
    smtpCfg &&
      smtpCfg.host &&
      smtpCfg.port &&
      smtpCfg.user &&
      smtpCfg.pass
  );
};

/**
 * Create a Nodemailer SMTP transporter from configuration
 */
export const createSmtpTransporter = (smtpCfg = env.smtp) => {
  if (!isSmtpConfigured(smtpCfg)) {
    return null;
  }

  return nodemailer.createTransport({
    host: smtpCfg.host,
    port: Number(smtpCfg.port),
    secure: Boolean(smtpCfg.secure),
    auth: {
      user: smtpCfg.user,
      pass: smtpCfg.pass
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });
};

/**
 * Build localized (Arabic RTL + English) Password Reset OTP Email template
 */
export const buildPasswordResetEmailTemplate = ({
  fullName = 'عميلنا العزيز',
  otpCode,
  expiresMinutes = env.jwt.resetExpiresMinutes,
  isAdmin = false
}) => {
  const safeName = String(fullName || 'عميلنا العزيز').replace(/[<>]/g, '');
  const portalLabelAr = isAdmin ? 'لوحة إدارة مكتبة ريهام' : 'مكتبة ريهام';
  const portalLabelEn = isAdmin ? 'Reham Bookstore Admin Panel' : 'Reham Bookstore';

  const subject = isAdmin
    ? 'رمز استعادة كلمة المرور - لوحة إدارة مكتبة ريهام | Admin Password Reset'
    : 'رمز استعادة كلمة المرور - مكتبة ريهام | Password Reset Code';

  const text = [
    `مرحباً ${safeName}،`,
    `لقد طلبت استعادة كلمة المرور لحسابك في ${portalLabelAr}.`,
    `رمز التحقق الخاص بك هو: ${otpCode}`,
    `هذا الرمز صالح لمدة ${expiresMinutes} دقيقة فقط.`,
    'تنبيه أمني: لا تشارك هذا الرمز مع أي شخص.',
    '',
    `Hello ${safeName},`,
    `Your ${portalLabelEn} password reset OTP code is: ${otpCode}`,
    `Valid for ${expiresMinutes} minutes. Do not share this code with anyone.`
  ].join('\n');

  const html = `
  <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #f8fafc; padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0;">
    <div style="background: #2d126b; color: #ffffff; padding: 20px 24px; border-radius: 12px 12px 0 0; text-align: center;">
      <h1 style="margin: 0; font-size: 20px;">${portalLabelAr}</h1>
      <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.85;">${portalLabelEn}</p>
    </div>
    <div style="background: #ffffff; padding: 24px; border-radius: 0 0 12px 12px; color: #1e293b;">
      <p style="margin: 0 0 12px; font-size: 15px;">مرحباً <strong>${safeName}</strong>،</p>
      <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.7; color: #475569;">
        تم استلام طلب لاستعادة كلمة المرور الخاصة بحسابك. يرجى استخدام رمز التحقق التالي لإتمام العملية:
      </p>
      <div style="background: #f1f5f9; border: 2px dashed #2d126b; border-radius: 12px; padding: 16px; text-align: center; margin: 20px 0;">
        <span style="font-family: monospace; font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #2d126b;">${otpCode}</span>
      </div>
      <p style="margin: 0 0 10px; font-size: 13px; color: #64748b;">
        هذا الرمز صالح لمدة <strong>${expiresMinutes} دقيقة</strong> فقط. إذا لم تطلب تغيير كلمة المرور، يرجى تجاهل هذه الرسالة.
      </p>
      <p style="margin: 16px 0 0; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8;" dir="ltr">
        Your ${portalLabelEn} verification code is <strong>${otpCode}</strong> (expires in ${expiresMinutes} minutes). Never share this code with anyone.
      </p>
    </div>
  </div>`;

  return { subject, text, html };
};

class NotificationService {
  /**
   * Retrieve or initialize the cached Nodemailer SMTP transporter
   */
  getTransporter() {
    if (!isSmtpConfigured(env.smtp)) {
      return null;
    }
    if (!cachedTransporter) {
      cachedTransporter = createSmtpTransporter(env.smtp);
    }
    return cachedTransporter;
  }

  /**
   * Safely verify SMTP transporter connectivity
   */
  async verifySmtpConnection(customTransporter = null) {
    const transporter = customTransporter || this.getTransporter();
    if (!transporter) {
      return { ok: false, error: 'SMTP is not configured' };
    }
    try {
      await transporter.verify();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  /**
   * Dispatch password reset OTP via Nodemailer SMTP (Email) or configured SMS gateway.
   *
   * - Never logs OTP codes or SMTP passwords in production
   * - Never falls back to console logging in production
   * - Never returns delivered=true unless transport confirms delivery
   *
   * @param {Object} params
   * @param {string} params.to - Email address or normalized phone number
   * @param {'email'|'sms'} params.channel - Delivery channel
   * @param {string} params.otpCode - The 6-digit OTP code
   * @param {string} [params.fullName] - Recipient name
   * @param {boolean} [params.isAdmin] - Whether this is an admin recovery email
   * @param {Object} [params.transporterOverride] - Optional Nodemailer transport for isolated testing
   */
  async sendPasswordResetOtp({
    to,
    channel = 'email',
    otpCode,
    fullName = 'عميلنا العزيز',
    isAdmin = false,
    transporterOverride = null
  }) {
    const isProd = env.nodeEnv === 'production';

    // 1. Email Delivery via Nodemailer SMTP
    if (channel === 'email') {
      const transporter = transporterOverride || this.getTransporter();

      if (transporter) {
        const fromAddress =
          env.smtp.from || env.smtp.user || 'no-reply@rehambookstore.com';
        const template = buildPasswordResetEmailTemplate({
          fullName,
          otpCode,
          expiresMinutes: env.jwt.resetExpiresMinutes,
          isAdmin
        });

        try {
          const info = await transporter.sendMail({
            from: fromAddress,
            to,
            subject: template.subject,
            text: template.text,
            html: template.html
          });

          const hasAccepted =
            Boolean(info?.messageId) ||
            (Array.isArray(info?.accepted) && info.accepted.length > 0);

          if (!hasAccepted) {
            return {
              delivered: false,
              provider: 'smtp',
              channel: 'email',
              message: 'SMTP server did not confirm recipient acceptance'
            };
          }

          return {
            delivered: true,
            provider: 'smtp',
            channel: 'email',
            messageId: info.messageId,
            message: 'Password reset code dispatched via SMTP'
          };
        } catch (smtpErr) {
          // Never log OTP codes or SMTP credentials
          console.error(`[NotificationService] SMTP delivery failed to ${to}: ${smtpErr.message}`);
          return {
            delivered: false,
            provider: 'smtp',
            channel: 'email',
            error: smtpErr.message,
            message: 'SMTP delivery failed'
          };
        }
      }

      // No SMTP configured
      if (isProd) {
        console.error('[NotificationService] Production email failed: SMTP is not configured.');
        return {
          delivered: false,
          provider: 'none_configured',
          channel: 'email',
          message: 'SMTP email delivery is not configured in production'
        };
      }
    }

    // 2. SMS Delivery (when SMS Gateway configured)
    if (channel === 'sms' && process.env.SMS_API_KEY) {
      return {
        delivered: false,
        provider: 'sms_not_wired',
        channel: 'sms',
        message: 'SMS gateway transport is not wired yet'
      };
    }

    // 3. Development-only console fallback (strictly disabled in production)
    if (!isProd) {
      console.log('------------------------------------------------------------');
      console.log(`[NotificationService: DEV] Dispatching Password Reset Code`);
      console.log(`To: ${to} | Channel: ${channel} | Recipient: ${fullName}`);
      console.log(`Reset Code (OTP): [ ${otpCode} ] (Valid for ${env.jwt.resetExpiresMinutes} minutes)`);
      console.log('------------------------------------------------------------');

      return {
        delivered: true,
        provider: 'dev_console_logger',
        channel,
        message: 'Development notice: OTP logged to server console for testing'
      };
    }

    return {
      delivered: false,
      provider: 'none_configured',
      channel,
      message: 'No active delivery provider configured in production'
    };
  }
}

export const notificationService = new NotificationService();
export default notificationService;
