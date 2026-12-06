const crypto = require('crypto');
const Razorpay = require('razorpay');

const KEY_ID = process.env.RAZORPAY_KEY_ID || '';
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';
const IS_SIMULATION_ENABLED = process.env.RAZORPAY_TEST_SIMULATION === 'true';

function hasConfiguredRazorpayKeys() {
  return (
    KEY_ID &&
    KEY_SECRET &&
    !KEY_ID.includes('YourTestKeyId') &&
    !KEY_SECRET.includes('YourTestKeySecret')
  );
}

function getRazorpayClient() {
  if (!hasConfiguredRazorpayKeys()) return null;
  return new Razorpay({
    key_id: KEY_ID,
    key_secret: KEY_SECRET,
  });
}

async function createRazorpayOrder({ amountInr, receipt, notes = {} }) {
  const amountPaise = Math.round(Number(amountInr) * 100);
  const client = getRazorpayClient();

  if (client) {
    const order = await client.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes,
    });
    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: KEY_ID,
      mode: 'razorpay_live_test',
    };
  }

  if (!IS_SIMULATION_ENABLED) {
    throw new Error('Razorpay test keys are not configured on the server.');
  }

  // Test-mode sandbox order with HMAC-signed token so backend still enforces strict signature verification
  const orderId = `order_test_${crypto.randomBytes(8).toString('hex')}`;
  return {
    orderId,
    amount: amountPaise,
    currency: 'INR',
    keyId: KEY_ID || 'rzp_test_sandbox',
    mode: 'razorpay_sandbox_simulation',
  };
}

function generateExpectedSignature(orderId, paymentId) {
  const secret = hasConfiguredRazorpayKeys()
    ? KEY_SECRET
    : (KEY_SECRET || 'azurelagoon_test_hmac_secret');
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  if (!orderId || !paymentId || !signature) return false;
  const expected = generateExpectedSignature(orderId, paymentId);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signature), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function signTestPaymentForSandbox({ orderId, paymentId }) {
  if (hasConfiguredRazorpayKeys() || !IS_SIMULATION_ENABLED) {
    return null;
  }
  return generateExpectedSignature(orderId, paymentId);
}

module.exports = {
  hasConfiguredRazorpayKeys,
  createRazorpayOrder,
  verifyRazorpaySignature,
  signTestPaymentForSandbox,
};
