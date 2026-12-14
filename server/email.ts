import nodemailer, { Transporter, TestAccount } from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import type { Booking, User, Payment } from './db.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENV_PATH = path.resolve(__dirname, '../.env');

let cachedTransporter: Transporter | null = null;
let cachedConfigKey = '';
let etherealAccount: TestAccount | null = null;

/**
 * Initializes and retrieves the nodemailer Transporter.
 * 1. If SMTP credentials (like free Gmail or custom SMTP) are set in .env, uses them.
 * 2. If not, automatically creates a 100% free Ethereal test account with instant preview URLs.
 */
export async function getTransporter(): Promise<{ transporter: Transporter; fromEmail: string; isTest: boolean }> {
  // Always read freshest values from .env using absolute path
  dotenv.config({ path: ENV_PATH, override: true });

  const rawUser = process.env.SMTP_USER || process.env.GMAIL_USER || '';
  const rawPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '';
  const smtpUser = rawUser.trim();
  // Strip spaces from Google App Passwords (e.g., "crqa aeio hqhl tlwk" -> "crqaaeiohqhltlwk")
  const smtpPass = rawPass.replace(/\s+/g, '').trim();

  const isPlaceholder = smtpPass.toLowerCase() === 'abcdefghijklmnop' || smtpPass.toLowerCase().includes('your-16');

  const isGmail = smtpUser.toLowerCase().includes('@gmail.com');
  const currentConfigKey = `${smtpUser}:${smtpPass}:${isGmail}`;

  if (smtpUser && smtpPass && !isPlaceholder) {
    if (!cachedTransporter || cachedConfigKey !== currentConfigKey) {
      if (isGmail) {
        cachedTransporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });
      } else {
        const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
        const smtpPort = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
        cachedTransporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: process.env.SMTP_SECURE === 'true' || smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });
      }
      cachedConfigKey = currentConfigKey;
      console.log(`[EmailService] 🔌 Live Gmail/SMTP transporter initialized for ${smtpUser}`);
    }
    const from = process.env.EMAIL_FROM || `"BookMyWorker" <${smtpUser}>`;
    return { transporter: cachedTransporter, fromEmail: from, isTest: false };
  }

  if (isPlaceholder) {
    console.warn(`[EmailService] ⚠️ Notice: SMTP_PASS in .env is using the example placeholder ("${rawPass}"). Please replace it with your actual 16-character Google App Password from https://myaccount.google.com/apppasswords to deliver to real inboxes.`);
  }

  // Fallback: 100% Free Ethereal test email account
  if (!cachedTransporter) {
    try {
      if (!etherealAccount) {
        etherealAccount = await nodemailer.createTestAccount();
        console.log(`[EmailService] Created free Ethereal test account: ${etherealAccount.user}`);
      }

      cachedTransporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: etherealAccount.user,
          pass: etherealAccount.pass,
        },
      });
    } catch (err) {
      console.warn('[EmailService] Failed to create Ethereal account, falling back to jsonTransport:', err);
      cachedTransporter = nodemailer.createTransport({
        jsonTransport: true,
      });
    }
  }

  const from = process.env.EMAIL_FROM || '"BookMyWorker Orders" <orders@bookmyworker.local>';
  return { transporter: cachedTransporter, fromEmail: from, isTest: true };
}

/**
 * Sends a booking & purchase confirmation email to the user's respective email.
 */
export async function sendBookingConfirmationEmail(
  booking: Booking,
  user: User
): Promise<{ success: boolean; previewUrl?: string | false; messageId?: string; error?: string }> {
  try {
    const recipient = user.user_email?.trim();
    if (!recipient) {
      console.warn(`[EmailService] User #${user.user_id} has no valid email address.`);
      return { success: false, error: 'User has no email address' };
    }

    const { transporter, fromEmail, isTest } = await getTransporter();

    const subject = `Booking Confirmation & Invoice #BMW-${booking.booking_id} | BookMyWorker`;
    const formattedAmount = `₹${Number(booking.booking_amount || 0).toLocaleString('en-IN')}`;
    const bookingDate = booking.booking_date || new Date().toLocaleDateString('en-GB');

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f3f4f6; padding: 30px 10px;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 14px rgba(0,0,0,0.08);" cellspacing="0" cellpadding="0">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 35px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">BookMyWorker</h1>
              <p style="margin: 8px 0 0 0; color: #e0e7ff; font-size: 14px; font-weight: 500;">On-Demand Professional Services & Maintenance</p>
            </td>
          </tr>

          <!-- Success Icon & Title -->
          <tr>
            <td style="padding: 30px 30px 15px 30px; text-align: center;">
              <div style="display: inline-block; background-color: #ecfdf5; border-radius: 50%; width: 56px; height: 56px; line-height: 56px; font-size: 26px; margin-bottom: 12px;">
                🎉
              </div>
              <h2 style="margin: 0 0 6px 0; font-size: 22px; color: #111827; font-weight: 700;">Purchase Confirmed!</h2>
              <p style="margin: 0; color: #6b7280; font-size: 15px;">
                Hello <strong>${escapeHtml(user.user_name || 'Valued Customer')}</strong>, your service appointment has been scheduled successfully.
              </p>
            </td>
          </tr>

          <!-- Order Summary Card -->
          <tr>
            <td style="padding: 10px 30px 25px 30px;">
              <table role="presentation" width="100%" style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px;" cellspacing="0" cellpadding="14">
                <tr>
                  <td colspan="2" style="border-bottom: 1px solid #e5e7eb; font-weight: 700; color: #374151; font-size: 15px;">
                    📋 Order & Service Receipt Details
                  </td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px; width: 45%;">Booking Reference ID</td>
                  <td style="font-weight: 700; color: #4f46e5; font-size: 14px; text-align: right;">#BMW-${booking.booking_id}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Service Category</td>
                  <td style="font-weight: 600; color: #111827; font-size: 14px; text-align: right;">${escapeHtml(booking.category_name || 'General Maintenance')}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Assigned Technician</td>
                  <td style="font-weight: 600; color: #111827; font-size: 14px; text-align: right;">${escapeHtml(booking.worker_name || 'Professional Worker')}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Technician Contact</td>
                  <td style="font-weight: 600; color: #111827; font-size: 14px; text-align: right;">${escapeHtml(String(booking.worker_phone || 'Available in App'))}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Scheduled Date</td>
                  <td style="font-weight: 600; color: #111827; font-size: 14px; text-align: right;">${escapeHtml(bookingDate)}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Service Area</td>
                  <td style="font-weight: 600; color: #111827; font-size: 14px; text-align: right;">${escapeHtml(booking.area_name || 'Registered Area')}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Reported Issue</td>
                  <td style="font-weight: 500; color: #374151; font-size: 14px; text-align: right;">${escapeHtml(booking.booking_problem || booking.booking_details || 'General Inspection')}</td>
                </tr>
                <tr>
                  <td style="border-top: 2px solid #e5e7eb; font-weight: 700; color: #111827; font-size: 16px;">Total Paid / Due</td>
                  <td style="border-top: 2px solid #e5e7eb; font-weight: 800; color: #059669; font-size: 18px; text-align: right;">${formattedAmount}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 13px;">Status</td>
                  <td style="font-weight: 700; color: #2563eb; font-size: 13px; text-align: right;">Confirmed (Pending Service)</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Customer Delivery Address -->
          <tr>
            <td style="padding: 0 30px 25px 30px;">
              <table role="presentation" width="100%" style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 14px;" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <div style="font-weight: 700; font-size: 14px; color: #1e40af; margin-bottom: 4px;">📍 Customer Address & Contact</div>
                    <div style="font-size: 13px; color: #1e3a8a; line-height: 1.5;">
                      <strong>${escapeHtml(user.user_name)}</strong><br />
                      ${escapeHtml(user.address || 'Address provided on profile')}<br />
                      Contact: ${escapeHtml(String(user.user_mobileno || 'Not provided'))} • Email: ${escapeHtml(user.user_email)}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Next Steps Note -->
          <tr>
            <td style="padding: 0 30px 30px 30px; font-size: 13px; color: #6b7280; line-height: 1.6;">
              <strong style="color: #374151;">What's next?</strong><br />
              1. Our technician will contact you on your registered mobile number prior to visiting.<br />
              2. Please make sure the service location is accessible.<br />
              3. You can review and track your booking status anytime in your BookMyWorker Customer Portal.
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; border-top: 1px solid #e5e7eb; padding: 20px 30px; text-align: center; color: #9ca3af; font-size: 12px;">
              <p style="margin: 0 0 6px 0;">This is an automated purchase receipt sent to <strong>${escapeHtml(recipient)}</strong>.</p>
              <p style="margin: 0;">© ${new Date().getFullYear()} BookMyWorker. All rights reserved.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    const textContent = `
BookMyWorker - Booking Confirmation & Invoice
============================================
Hello ${user.user_name || 'Customer'},

Your purchase and service booking has been confirmed!

Booking Details:
- Booking Reference ID: #BMW-${booking.booking_id}
- Service: ${booking.category_name || 'General Maintenance'}
- Assigned Worker: ${booking.worker_name || 'Professional Technician'}
- Worker Phone: ${booking.worker_phone || 'N/A'}
- Scheduled Date: ${bookingDate}
- Area: ${booking.area_name || 'Local Area'}
- Problem/Details: ${booking.booking_problem || booking.booking_details || 'Standard Service'}
- Total Amount: ${formattedAmount}
- Status: Confirmed

Customer Information:
- Name: ${user.user_name}
- Phone: ${user.user_mobileno || 'N/A'}
- Address: ${user.address || 'On File'}

Thank you for choosing BookMyWorker!
    `.trim();

    const info = await transporter.sendMail({
      from: fromEmail,
      to: recipient,
      subject,
      text: textContent,
      html: htmlContent,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);

    console.log(`[EmailService] ✅ Email successfully sent to ${recipient} for Booking #${booking.booking_id}`);
    if (previewUrl) {
      console.log(`[EmailService] 🔗 Free Preview URL: ${previewUrl}`);
    } else if (isTest) {
      console.log(`[EmailService] Sent via local test transport.`);
    }

    return {
      success: true,
      messageId: info.messageId,
      previewUrl: previewUrl || false,
    };
  } catch (error: any) {
    console.error(`[EmailService] ❌ Error sending booking email:`, error);
    return {
      success: false,
      error: error.message || 'Unknown error sending email',
    };
  }
}

/**
 * Sends a payment receipt email to the user when a payment record is processed.
 */
export async function sendPaymentConfirmationEmail(
  payment: Payment,
  user: User,
  booking?: Booking | null
): Promise<{ success: boolean; previewUrl?: string | false; messageId?: string; error?: string }> {
  try {
    const recipient = user.user_email?.trim();
    if (!recipient) {
      return { success: false, error: 'User has no email address' };
    }

    const { transporter, fromEmail } = await getTransporter();

    const subject = `Payment Receipt - Ref #${payment.payment_id} | BookMyWorker`;
    const formattedAmount = `₹${Number(payment.amount || 0).toLocaleString('en-IN')}`;

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<body style="font-family: Arial, sans-serif; background-color: #f9fafb; padding: 20px; color: #1f2937;">
  <div style="max-width: 550px; margin: auto; background: #ffffff; border-radius: 8px; border: 1px solid #e5e7eb; overflow: hidden;">
    <div style="background: #059669; color: white; padding: 20px; text-align: center;">
      <h2 style="margin: 0;">Payment Received</h2>
      <p style="margin: 5px 0 0 0; opacity: 0.9;">BookMyWorker Transaction Confirmation</p>
    </div>
    <div style="padding: 24px;">
      <p>Hello <strong>${escapeHtml(user.user_name)}</strong>,</p>
      <p>We have successfully recorded your payment of <strong>${formattedAmount}</strong>.</p>
      <table style="width: 100%; border-collapse: collapse; margin-top: 15px;" cellpadding="8">
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="color: #6b7280;">Payment ID</td>
          <td style="font-weight: bold; text-align: right;">#PAY-${payment.payment_id}</td>
        </tr>
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="color: #6b7280;">Booking Reference</td>
          <td style="font-weight: bold; text-align: right;">#BMW-${payment.booking_id}</td>
        </tr>
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="color: #6b7280;">Date</td>
          <td style="text-align: right;">${escapeHtml(payment.payment_date)}</td>
        </tr>
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="color: #6b7280;">Method</td>
          <td style="text-align: right;">${escapeHtml(payment.payment_method)}</td>
        </tr>
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="color: #6b7280; font-weight: bold;">Amount</td>
          <td style="font-weight: bold; color: #059669; text-align: right; font-size: 16px;">${formattedAmount}</td>
        </tr>
      </table>
      ${booking ? `<p style="margin-top: 20px; font-size: 14px; color: #4b5563;">Service: <strong>${escapeHtml(booking.category_name || '')}</strong> by <strong>${escapeHtml(booking.worker_name || '')}</strong></p>` : ''}
    </div>
    <div style="background: #f9fafb; padding: 12px; text-align: center; font-size: 12px; color: #9ca3af;">
      Thank you for choosing BookMyWorker.
    </div>
  </div>
</body>
</html>
    `;

    const info = await transporter.sendMail({
      from: fromEmail,
      to: recipient,
      subject,
      text: `Payment Receipt: Received ${formattedAmount} for Booking #BMW-${payment.booking_id}. Payment ID: #PAY-${payment.payment_id}.`,
      html: htmlContent,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log(`[EmailService] ✅ Payment receipt sent to ${recipient} (Pay #${payment.payment_id})`);
    if (previewUrl) {
      console.log(`[EmailService] 🔗 Preview URL: ${previewUrl}`);
    }

    return { success: true, messageId: info.messageId, previewUrl: previewUrl || false };
  } catch (error: any) {
    console.error(`[EmailService] ❌ Failed to send payment email:`, error);
    return { success: false, error: error.message };
  }
}

/**
 * Sends a welcome message & registration confirmation email to the newly registered user's email only.
 */
export async function sendWelcomeRegistrationEmail(
  user: User
): Promise<{ success: boolean; previewUrl?: string | false; messageId?: string; error?: string }> {
  try {
    const recipient = user.user_email?.trim();
    if (!recipient) {
      console.warn(`[EmailService] User #${user.user_id} has no valid email.`);
      return { success: false, error: 'User has no email address' };
    }

    const { transporter, fromEmail } = await getTransporter();

    const subject = `Welcome to BookMyWorker, ${user.user_name || 'Member'}! 🎉 (Account Created)`;

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f3f4f6; padding: 30px 10px;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 14px rgba(0,0,0,0.08);" cellspacing="0" cellpadding="0">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 35px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">BookMyWorker</h1>
              <p style="margin: 8px 0 0 0; color: #e0e7ff; font-size: 14px; font-weight: 500;">On-Demand Professional Services & Maintenance</p>
            </td>
          </tr>

          <!-- Welcome Title -->
          <tr>
            <td style="padding: 30px 30px 15px 30px; text-align: center;">
              <div style="display: inline-block; background-color: #ecfdf5; border-radius: 50%; width: 56px; height: 56px; line-height: 56px; font-size: 26px; margin-bottom: 12px;">
                🎉
              </div>
              <h2 style="margin: 0 0 6px 0; font-size: 22px; color: #111827; font-weight: 700;">Account Successfully Created!</h2>
              <p style="margin: 0; color: #4b5563; font-size: 15px; line-height: 1.5;">
                Hello <strong>${escapeHtml(user.user_name || 'Valued Customer')}</strong>,<br />
                Welcome to BookMyWorker! Your account has been registered with this email address.
              </p>
            </td>
          </tr>

          <!-- Account Details Card -->
          <tr>
            <td style="padding: 10px 30px 25px 30px;">
              <table role="presentation" width="100%" style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px;" cellspacing="0" cellpadding="14">
                <tr>
                  <td colspan="2" style="border-bottom: 1px solid #e5e7eb; font-weight: 700; color: #374151; font-size: 15px;">
                    👤 Your Registered Profile Details
                  </td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px; width: 40%;">Full Name</td>
                  <td style="font-weight: 600; color: #111827; font-size: 14px; text-align: right;">${escapeHtml(user.user_name)}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Registered Email</td>
                  <td style="font-weight: 600; color: #4f46e5; font-size: 14px; text-align: right;">${escapeHtml(user.user_email)}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Contact Number</td>
                  <td style="font-weight: 600; color: #111827; font-size: 14px; text-align: right;">${escapeHtml(String(user.user_mobileno || 'Not provided'))}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Service Address</td>
                  <td style="font-weight: 500; color: #111827; font-size: 14px; text-align: right;">${escapeHtml(user.address || 'Ahmedabad')}</td>
                </tr>
                <tr>
                  <td style="border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px;">Account Status</td>
                  <td style="border-top: 1px solid #e5e7eb; font-weight: 700; color: #059669; font-size: 14px; text-align: right;">Active & Ready to Book</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Services Overview -->
          <tr>
            <td style="padding: 0 30px 25px 30px;">
              <table role="presentation" width="100%" style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px;" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <div style="font-weight: 700; font-size: 14px; color: #1e40af; margin-bottom: 8px;">🛠️ What you can do right now:</div>
                    <div style="font-size: 13px; color: #1e3a8a; line-height: 1.6;">
                      • <strong>Find Local Workers:</strong> Hire certified Electricians, Plumbers, Carpenters, AC Technicians, Painters & Cleaners.<br />
                      • <strong>Easy Booking:</strong> Schedule convenient service slots right from your dashboard.<br />
                      • <strong>Verified & Safe:</strong> All service providers are background-verified with transparent pricing.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; border-top: 1px solid #e5e7eb; padding: 20px 30px; text-align: center; color: #9ca3af; font-size: 12px;">
              <p style="margin: 0 0 6px 0;">This registration confirmation was sent to <strong>${escapeHtml(recipient)}</strong>.</p>
              <p style="margin: 0;">© ${new Date().getFullYear()} BookMyWorker. All rights reserved.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    const textContent = `
Welcome to BookMyWorker!
========================
Hello ${user.user_name || 'Customer'},

Your account has been registered successfully on BookMyWorker with this email address: ${user.user_email}.

Account Details:
- Name: ${user.user_name}
- Email: ${user.user_email}
- Phone: ${user.user_mobileno || 'N/A'}
- Address: ${user.address || 'N/A'}
- Status: Active

You can now log in and book electricians, plumbers, carpenters, and technicians on demand.

Thank you for registering with BookMyWorker!
    `.trim();

    const info = await transporter.sendMail({
      from: fromEmail,
      to: recipient,
      subject,
      text: textContent,
      html: htmlContent,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log(`[EmailService] ✅ Registration welcome email sent to ${recipient}`);
    if (previewUrl) {
      console.log(`[EmailService] 🔗 Registration Email Preview URL: ${previewUrl}`);
    }

    return {
      success: true,
      messageId: info.messageId,
      previewUrl: previewUrl || false,
    };
  } catch (error: any) {
    console.error(`[EmailService] ❌ Failed to send registration email:`, error);
    return {
      success: false,
      error: error.message || 'Unknown error sending registration email',
    };
  }
}

/**
 * Sends a contact inquiry email to the admin email (mjshah2005@gmail.com).
 */
export async function sendContactInquiryEmail(data: {
  name: string;
  email: string;
  message: string;
}): Promise<{ success: boolean; messageId?: string; previewUrl?: string | false; error?: string }> {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'mjshah2005@gmail.com';
    const { transporter, fromEmail } = await getTransporter();

    const subject = `📬 New Support Query: ${data.name} (${data.email}) | BookMyWorker`;

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f3f4f6; padding: 30px 10px;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 14px rgba(0,0,0,0.08);" cellspacing="0" cellpadding="0">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 800;">BookMyWorker Support</h1>
              <p style="margin: 6px 0 0 0; color: #dbeafe; font-size: 14px;">Customer Inquiry Received</p>
            </td>
          </tr>

          <!-- Title -->
          <tr>
            <td style="padding: 25px 30px 15px 30px;">
              <div style="display: inline-block; background-color: #eff6ff; color: #1d4ed8; font-weight: 700; font-size: 12px; padding: 4px 12px; border-radius: 9999px; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px;">
                Contact Form Message
              </div>
              <h2 style="margin: 0 0 8px 0; font-size: 20px; color: #111827; font-weight: 700;">New Customer Query</h2>
              <p style="margin: 0; color: #6b7280; font-size: 14px;">
                A user has submitted the contact support form on BookMyWorker.
              </p>
            </td>
          </tr>

          <!-- Sender Details Card -->
          <tr>
            <td style="padding: 10px 30px;">
              <table role="presentation" width="100%" style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px;" cellspacing="0" cellpadding="12">
                <tr>
                  <td style="color: #6b7280; font-size: 14px; width: 35%;">Sender Name</td>
                  <td style="font-weight: 700; color: #111827; font-size: 14px;">${escapeHtml(data.name)}</td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Sender Email</td>
                  <td style="font-weight: 600; color: #2563eb; font-size: 14px;">
                    <a href="mailto:${escapeHtml(data.email)}" style="color: #2563eb; text-decoration: none;">${escapeHtml(data.email)}</a>
                  </td>
                </tr>
                <tr>
                  <td style="color: #6b7280; font-size: 14px;">Submitted At</td>
                  <td style="color: #374151; font-size: 13px;">${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} (IST)</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Message Box -->
          <tr>
            <td style="padding: 15px 30px 25px 30px;">
              <div style="font-size: 13px; font-weight: 700; color: #374151; margin-bottom: 6px; text-transform: uppercase;">Message Content:</div>
              <div style="background-color: #f8fafc; border-left: 4px solid #2563eb; padding: 16px; border-radius: 4px; font-size: 14px; color: #1e293b; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(data.message)}</div>
            </td>
          </tr>

          <!-- Quick Reply Note -->
          <tr>
            <td style="padding: 0 30px 25px 30px;">
              <p style="margin: 0; font-size: 13px; color: #64748b; background-color: #f1f5f9; padding: 12px 16px; border-radius: 8px;">
                💡 <strong>Tip:</strong> You can simply hit <strong>Reply</strong> in your email client to respond directly to <strong>${escapeHtml(data.name)}</strong> (${escapeHtml(data.email)}).
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; border-top: 1px solid #e5e7eb; padding: 20px 30px; text-align: center; color: #9ca3af; font-size: 12px;">
              <p style="margin: 0 0 4px 0;">Delivered to Admin: <strong>${escapeHtml(adminEmail)}</strong></p>
              <p style="margin: 0;">© ${new Date().getFullYear()} BookMyWorker Platform Support.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    const textContent = `
BookMyWorker Support - New Contact Query
========================================
Sender Name:  ${data.name}
Sender Email: ${data.email}
Time:         ${new Date().toLocaleString()}

Message:
${data.message}

Reply to this email directly to answer ${data.name}.
    `.trim();

    const info = await transporter.sendMail({
      from: fromEmail,
      to: adminEmail,
      replyTo: data.email,
      subject,
      text: textContent,
      html: htmlContent,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log(`[EmailService] 📩 Contact form email sent to Admin (${adminEmail}) from ${data.email}`);
    if (previewUrl) {
      console.log(`[EmailService] 🔗 Preview URL: ${previewUrl}`);
    }

    return {
      success: true,
      messageId: info.messageId,
      previewUrl: previewUrl || false,
    };
  } catch (error: any) {
    console.error(`[EmailService] ❌ Failed to send contact inquiry email:`, error);
    return {
      success: false,
      error: error.message || 'Failed to send message',
    };
  }
}


function escapeHtml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
