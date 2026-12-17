const { createHmac, timingSafeEqual } = require("node:crypto");

// Razorpay is used through its REST API directly, so no extra package is needed.
function razorpayConfig(env = process.env) {
  const keyId = (env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (env.RAZORPAY_KEY_SECRET || "").trim();
  return { keyId, keySecret, webhookSecret: (env.RAZORPAY_WEBHOOK_SECRET || "").trim(), enabled: Boolean(keyId && keySecret) };
}

function hmacHex(secret, payload) {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

function safeEqualHex(a, b) {
  const left = Buffer.from(String(a || ""), "utf8");
  const right = Buffer.from(String(b || ""), "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}

// Checkout signature: HMAC-SHA256 of "<razorpay_order_id>|<razorpay_payment_id>" with the key secret.
function verifyPaymentSignature({ orderId, paymentId, signature }, secret) {
  if (!secret || !orderId || !paymentId || !signature) return false;
  return safeEqualHex(hmacHex(secret, `${orderId}|${paymentId}`), signature);
}

// Webhook signature: HMAC-SHA256 of the raw request body with the webhook secret.
function verifyWebhookSignature(rawBody, signature, secret) {
  if (!secret || !rawBody || !signature) return false;
  return safeEqualHex(hmacHex(secret, rawBody), signature);
}

const toPaise = (rupees) => Math.round(Number(rupees) * 100);

async function createRazorpayOrder({ amountRupees, receipt, notes }, config = razorpayConfig(), fetchImpl = fetch) {
  const response = await fetchImpl("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${config.keyId}:${config.keySecret}`).toString("base64")}`,
    },
    body: JSON.stringify({ amount: toPaise(amountRupees), currency: "INR", receipt: String(receipt).slice(0, 40), notes }),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.id) {
    const error = new Error(body?.error?.description || "Could not start the online payment.");
    error.status = 502;
    throw error;
  }
  return body;
}

module.exports = { createRazorpayOrder, razorpayConfig, toPaise, verifyPaymentSignature, verifyWebhookSignature };
