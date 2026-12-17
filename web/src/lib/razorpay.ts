import { getApiBaseUrl } from "@/lib/api-url";

export type PaymentSession = { key_id: string; razorpay_order_id: string; amount: number; currency: string; order_number: string };

type RazorpaySuccess = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayOptions = {
  key: string; amount: number; currency: string; order_id: string; name: string; description: string;
  prefill?: { contact?: string; email?: string }; theme?: { color: string };
  handler: (response: RazorpaySuccess) => void;
  modal?: { ondismiss?: () => void };
};
declare global {
  interface Window { Razorpay?: new (options: RazorpayOptions) => { open: () => void; on: (event: string, callback: (response: { error?: { description?: string } }) => void) => void } }
}

function loadCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export type PaymentResult = "paid" | "dismissed" | "failed";

// Opens Razorpay Checkout for an order we already created, then asks our API to verify the signature.
export async function payForOrder(orderId: string, session: PaymentSession, token: string, prefill?: { contact?: string }): Promise<PaymentResult> {
  if (!(await loadCheckoutScript()) || !window.Razorpay) throw new Error("Could not load the payment window. Check your connection and try again.");
  const Razorpay = window.Razorpay;
  return new Promise<PaymentResult>((resolve, reject) => {
    const checkout = new Razorpay({
      key: session.key_id,
      amount: session.amount,
      currency: session.currency,
      order_id: session.razorpay_order_id,
      name: "LOG Industries",
      description: `Order ${session.order_number}`,
      prefill: { contact: prefill?.contact },
      theme: { color: "#1b2d45" },
      handler: (response) => {
        fetch(`${getApiBaseUrl()}/api/account/orders/${encodeURIComponent(orderId)}/verify-payment`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(response),
        })
          .then(async (result) => {
            if (!result.ok) throw new Error((await result.json().catch(() => null))?.error || "Payment could not be verified.");
            resolve("paid");
          })
          .catch(reject);
      },
      modal: { ondismiss: () => resolve("dismissed") },
    });
    checkout.on("payment.failed", () => resolve("failed"));
    checkout.open();
  });
}

export async function requestPaymentSession(orderId: string, token: string): Promise<PaymentSession> {
  const response = await fetch(`${getApiBaseUrl()}/api/account/orders/${encodeURIComponent(orderId)}/pay`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error || "Could not start the payment.");
  return body.payment;
}
