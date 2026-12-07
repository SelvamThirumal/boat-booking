const https = require('https');

function sendJsonRequest(path, accessToken, payload) {
  const body = JSON.stringify(payload);

  return new Promise((resolve, reject) => {
    const request = https.request(
      {
        hostname: 'graph.facebook.com',
        path,
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
        },
      },
      (response) => {
        let responseBody = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => {
          responseBody += chunk;
        });
        response.on('end', () => {
          let result;
          try {
            result = JSON.parse(responseBody);
          } catch {
            result = null;
          }

          if (response.statusCode < 200 || response.statusCode >= 300) {
            reject(
              new Error(
                result?.error?.message ||
                  `WhatsApp API returned HTTP ${response.statusCode || 'unknown'}`
              )
            );
            return;
          }

          resolve(result);
        });
      }
    );

    request.setTimeout(10000, () => {
      request.destroy(new Error('WhatsApp API request timed out'));
    });
    request.on('error', reject);
    request.end(body);
  });
}

function buildBookingTemplateParameters(booking) {
  const date = String(booking.booking_date).slice(0, 10);
  const slot = booking.slot_label || `${booking.start_time} - ${booking.end_time}`;
  const values = [
    booking.booking_code,
    booking.customer_name,
    booking.customer_phone,
    booking.package_name,
    booking.boat_name,
    `${date} | ${slot}`,
    booking.passenger_count,
    Number(booking.total_amount).toFixed(2),
    booking.booking_status,
    booking.payment_status,
  ];

  return values.map((value) => ({ type: 'text', text: String(value || '-') }));
}

async function sendAdminBookingWhatsAppNotification(booking) {
  const requiredVariables = [
    'WHATSAPP_ACCESS_TOKEN',
    'WHATSAPP_PHONE_NUMBER_ID',
    'WHATSAPP_ADMIN_PHONE',
  ];
  const missing = requiredVariables.filter((name) => !process.env[name]?.trim());
  if (missing.length) {
    return { status: 'not_configured', missing };
  }

  const apiVersion = process.env.WHATSAPP_GRAPH_API_VERSION || 'v27.0';
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID.trim();
  const recipient = process.env.WHATSAPP_ADMIN_PHONE.replace(/\D/g, '');
  const templateName = process.env.WHATSAPP_BOOKING_TEMPLATE || 'booking_admin_notification';
  const templateLanguage = process.env.WHATSAPP_TEMPLATE_LANGUAGE || 'en_US';

  if (!/^v\d+\.\d+$/.test(apiVersion)) {
    throw new Error('WHATSAPP_GRAPH_API_VERSION must look like v27.0');
  }
  if (!/^\d+$/.test(phoneNumberId)) {
    throw new Error('WHATSAPP_PHONE_NUMBER_ID must contain only digits');
  }
  if (!/^[1-9]\d{7,14}$/.test(recipient)) {
    throw new Error('WHATSAPP_ADMIN_PHONE must be a valid international phone number');
  }
  if (!/^[a-z0-9_]+$/.test(templateName) || !/^[a-z]{2}_[A-Z]{2}$/.test(templateLanguage)) {
    throw new Error('WhatsApp booking template name or language is invalid');
  }

  const result = await sendJsonRequest(
    `/${apiVersion}/${encodeURIComponent(phoneNumberId)}/messages`,
    process.env.WHATSAPP_ACCESS_TOKEN.trim(),
    {
      messaging_product: 'whatsapp',
      to: recipient,
      type: 'template',
      template: {
        name: templateName,
        language: { code: templateLanguage },
        components: [
          {
            type: 'body',
            parameters: buildBookingTemplateParameters(booking),
          },
        ],
      },
    }
  );

  return {
    status: 'sent',
    messageId: result?.messages?.[0]?.id || null,
  };
}

module.exports = { sendAdminBookingWhatsAppNotification };
