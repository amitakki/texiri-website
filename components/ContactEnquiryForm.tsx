"use client";

import { useSearchParams } from "next/navigation";
import { OFFERS, TYPE_PARAM } from "@/lib/offers";
import { EnquiryForm } from "./EnquiryForm";

/** Reads ?type= and ?offer= on the client so /contact/ can stay a static page. Render inside <Suspense>. */
export function ContactEnquiryForm({ headingId }: { headingId: string }) {
  const params = useSearchParams();
  const type = params.get("type");
  const offerKey = params.get("offer");
  const offer = offerKey && offerKey in OFFERS ? OFFERS[offerKey as keyof typeof OFFERS] : undefined;
  return <EnquiryForm defaultType={(type && TYPE_PARAM[type]) || undefined} defaultMessage={offer?.message} headingId={headingId} />;
}
