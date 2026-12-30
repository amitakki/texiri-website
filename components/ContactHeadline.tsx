"use client";

import { useSearchParams } from "next/navigation";
import { CONTACT_HEADLINE, OFFERS, TOPIC_HEADLINES, TYPE_HEADLINES, TYPE_PARAM } from "@/lib/offers";

export function ContactHeading({ text = CONTACT_HEADLINE }: { text?: string }) {
  return <h1 id="hero-h" className="m-0 -ml-[0.04em] max-w-[22ch] text-display">{text}</h1>;
}

/** The headline for the button that was clicked: its offer, else its topic, else its enquiry type. Render inside <Suspense>. */
export function ContactHeadline() {
  const params = useSearchParams();
  const offerKey = params.get("offer") ?? "";
  const topic = params.get("topic") ?? "";
  const typeKey = params.get("type") ?? "";
  const text = offerKey in OFFERS ? OFFERS[offerKey as keyof typeof OFFERS].headline
    : TOPIC_HEADLINES[topic] ?? (TYPE_PARAM[typeKey] && TYPE_HEADLINES[TYPE_PARAM[typeKey]]);
  return <ContactHeading text={text} />;
}
