"use client";

import { useSearchParams } from "next/navigation";
import { keepWhole } from "@/components/ui";
import { CONTACT_HEADLINE, OFFERS, TOPIC_HEADLINES, TYPE_HEADLINES, TYPE_PARAM } from "@/lib/offers";

/** The headline text for the button that was clicked: its offer, else its topic, else its enquiry type. Render inside <Suspense>. */
export function ContactHeadline() {
  const params = useSearchParams();
  const offerKey = params.get("offer") ?? "";
  const topic = params.get("topic") ?? "";
  const typeKey = params.get("type") ?? "";
  const text = offerKey in OFFERS ? OFFERS[offerKey as keyof typeof OFFERS].headline
    : TOPIC_HEADLINES[topic] ?? (TYPE_PARAM[typeKey] && TYPE_HEADLINES[TYPE_PARAM[typeKey]]);
  return <>{keepWhole(text || CONTACT_HEADLINE)}</>;
}
