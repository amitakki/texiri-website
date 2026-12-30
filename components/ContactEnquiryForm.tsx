"use client";

import { Suspense, useLayoutEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { EnquiryType } from "@/lib/enquiry";
import { OFFERS, TYPE_PARAM } from "@/lib/offers";
import { EnquiryForm } from "./EnquiryForm";

type Prefill = { type?: EnquiryType; message?: string };

/** Reads ?type= and ?offer= on the client so /contact/ can stay a static page. Renders nothing itself. */
function PrefillFromUrl({ onChange }: { onChange: (prefill: Prefill) => void }) {
  const params = useSearchParams();
  const type = params.get("type");
  const offerKey = params.get("offer");
  const offer = offerKey && offerKey in OFFERS ? OFFERS[offerKey as keyof typeof OFFERS] : undefined;
  const enquiryType = (type && TYPE_PARAM[type]) || undefined;
  const message = offer?.message;
  useLayoutEffect(() => onChange({ type: enquiryType, message }), [onChange, enquiryType, message]);
  return null;
}

/**
 * The form stays outside <Suspense>. Inside it, React would replace the form in the static HTML with a new one once the
 * scripts load, and everything a visitor on a slow connection had typed by then would be lost.
 */
export function ContactEnquiryForm({ headingId }: { headingId: string }) {
  const [prefill, setPrefill] = useState<Prefill>({});
  return (
    <>
      <Suspense fallback={null}><PrefillFromUrl onChange={setPrefill} /></Suspense>
      <EnquiryForm defaultType={prefill.type} defaultMessage={prefill.message} headingId={headingId} />
    </>
  );
}
