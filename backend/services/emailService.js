const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

async function sendBookingConfirmationEmail(booking) {
  if (!booking.customer_email) {
    return { sent: false, skipped: 'customer_email_not_provided' };
  }

  const subject = `Booking Confirmed: ${booking.booking_code} | AzureLagoon Boating`;
  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #0A192F 0%, #0D9488 100%); color: #ffffff; padding: 28px 32px;">
        <h1 style="margin: 0; font-size: 22px; letter-spacing: 0.5px;">AzureLagoon Boating</h1>
        <p style="margin: 6px 0 0; opacity: 0.9; font-size: 14px;">Your Backwater Voyage is Confirmed</p>
      </div>
      <div style="padding: 28px 32px; background: #ffffff; color: #1e293b;">
        <p style="margin-top: 0;">Dear <strong>${booking.customer_name}</strong>,</p>
        <p>Thank you for booking with AzureLagoon Boating. Your reservation has been verified and confirmed.</p>
        <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px 20px; margin: 20px 0;">
          <p style="margin: 4px 0;"><strong>Booking ID:</strong> ${booking.booking_code}</p>
          <p style="margin: 4px 0;"><strong>Destination:</strong> ${booking.destination_name}</p>
          <p style="margin: 4px 0;"><strong>Package:</strong> ${booking.package_name}</p>
          <p style="margin: 4px 0;"><strong>Boat:</strong> ${booking.boat_name} (${booking.boat_category})</p>
          <p style="margin: 4px 0;"><strong>Date & Slot:</strong> ${booking.booking_date} | ${booking.slot_label}</p>
          <p style="margin: 4px 0;"><strong>Passengers:</strong> ${booking.passenger_count}</p>
          <p style="margin: 4px 0;"><strong>Total Fare:</strong> INR ${Number(booking.total_amount).toFixed(2)}</p>
          <p style="margin: 4px 0;"><strong>Amount Paid:</strong> INR ${Number(booking.paid_amount).toFixed(2)}</p>
          <p style="margin: 4px 0;"><strong>Balance Due at Jetty:</strong> INR ${Number(booking.due_amount).toFixed(2)}</p>
        </div>
        <p style="font-size: 13px; color: #475569;">Please arrive at the Chunnambar Main Jetty 20 minutes prior to your departure slot with a valid photo ID.</p>
      </div>
      <div style="background: #0A192F; color: #cbd5e1; padding: 16px 32px; font-size: 12px; text-align: center;">
        AzureLagoon Boating & Coastal Tourism • Puducherry • ${process.env.SUPPORT_PHONE || '+91 98765 43210'}
      </div>
    </div>
  `;

  const mailer = getTransporter();
  if (!mailer) {
    console.info(`[Email Service - Dev Preview] Confirmation email queued for ${booking.customer_email} (${booking.booking_code})`);
    return { sent: false, preview: true };
  }

  try {
    const info = await mailer.sendMail({
      from: process.env.SMTP_FROM || '"AzureLagoon Boating" <bookings@azurelagoon.in>',
      to: booking.customer_email,
      subject,
      html,
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('[Email Service Error]', err.message);
    return { sent: false, error: err.message };
  }
}

module.exports = { sendBookingConfirmationEmail };
