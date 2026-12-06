"use server";

import { readInquiry, validateInquiry, type InquiryErrors, type InquiryInput } from "@/lib/inquiry";

export type InquiryState =
  | { status: "idle" }
  | { status: "invalid"; errors: InquiryErrors; values: InquiryInput }
  | { status: "preview"; values: InquiryInput }
  | { status: "sent"; name: string; method: InquiryInput["method"] }
  | { status: "failed"; values: InquiryInput };

/** Submissions already delivered, so a repeated click or resubmission is not sent twice. */
const delivered = new Map<string, number>();
const DEDUPE_MS = 10 * 60 * 1000;

function rememberDelivery(id: string) {
  const now = Date.now();
  for (const [k, t] of delivered) if (now - t > DEDUPE_MS) delivered.delete(k);
  delivered.set(id, now);
}

export async function submitInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  // Honeypot: real people never fill this hidden field.
  if (String(form.get("company") ?? "").trim()) return { status: "idle" };

  const values = readInquiry(form);
  const errors = validateInquiry(values);
  if (Object.keys(errors).length) return { status: "invalid", errors, values };

  const endpoint = process.env.INQUIRY_WEBHOOK_URL;
  if (!endpoint) {
    // No delivery destination agreed yet: never pretend the message was received.
    return { status: "preview", values };
  }

  const submissionId = String(form.get("submissionId") ?? "").slice(0, 64);
  if (submissionId && delivered.has(submissionId)) {
    return { status: "sent", name: values.name, method: values.method };
  }

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(process.env.INQUIRY_WEBHOOK_SECRET ? { authorization: `Bearer ${process.env.INQUIRY_WEBHOOK_SECRET}` } : {}),
      },
      body: JSON.stringify({ ...values, submissionId, submittedAt: new Date().toISOString(), source: "website-join-form" }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Delivery failed with HTTP ${res.status}`);
  } catch (err) {
    console.error("Inquiry delivery failed", err);
    return { status: "failed", values };
  }

  if (submissionId) rememberDelivery(submissionId);
  return { status: "sent", name: values.name, method: values.method };
}
