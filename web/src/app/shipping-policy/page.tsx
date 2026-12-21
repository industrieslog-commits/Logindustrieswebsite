import type { Metadata } from "next";

import { InfoPage } from "@/components/info-page";
import { canonicalMetadata, publicRoutes } from "@/lib/seo";

export const metadata: Metadata = {
  ...canonicalMetadata(publicRoutes.shipping),
  title: "Shipping Policy | LOG Industries",
  description: "Information about order confirmation and shipping arrangements at LOG Industries.",
};

export default function ShippingPolicyPage() {
  return (
    <InfoPage
      title="Shipping Policy"
      intro="How orders, payment and home delivery work at LOG Industries."
      sections={[
        {
          title: "Order and delivery confirmation",
          paragraphs: [
            "Submitting an order or enquiry through the store is not by itself confirmation of availability, dispatch, or delivery timing.",
            "You can pay online or choose Cash on Delivery. We will contact you if there is any problem with availability or delivery.",
          ],
        },
      ]}
    />
  );
}
