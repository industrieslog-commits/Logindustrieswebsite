import Link from "next/link";

import { InfoPage } from "@/components/info-page";
import { canonicalMetadata, publicRoutes } from "@/lib/seo";

export const metadata = { ...canonicalMetadata(publicRoutes.terms), title: "Terms & Conditions | LOG Industries" };

export default function TermsAndConditionsPage() {
  return (
    <InfoPage
      title="Terms & Conditions"
      intro="These terms apply when you browse or use the LOG Industries online store."
      sections={[
        {
          title: "Product information",
          paragraphs: [
            "We aim to keep product descriptions, photographs, and prices useful and up to date. Product availability, specifications, and prices may change; please contact us to confirm details before ordering.",
          ],
        },
        {
          title: "Orders, payment, and delivery",
          paragraphs: [
            "Submitting an order or enquiry through the store is not by itself confirmation of availability, dispatch, or delivery timing. You can pay online through Razorpay or choose Cash on Delivery. We will contact you if there is any problem with availability or delivery.",
            "If an online payment is not completed, the order stays unpaid and may be cancelled. If we cannot fulfil a paid order, we refund the amount.",
          ],
        },
        {
          title: "Using the store",
          paragraphs: [
            "Please provide accurate contact and delivery information, keep your account credentials secure, and use the website lawfully. Product installation and use should follow the instructions provided with that product.",
          ],
        },
        {
          title: "Questions",
          paragraphs: [
            <>For questions about these terms or an order, visit <Link href="/contact" className="font-semibold text-cyan-900 hover:underline">Contact Us</Link>.</>,
          ],
        },
      ]}
    />
  );
}
