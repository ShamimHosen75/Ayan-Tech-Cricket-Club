export const CONTACT_METHODS = ["email", "phone", "whatsapp"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

export type InquiryInput = {
  name: string;
  method: ContactMethod;
  contact: string;
  message: string;
};

export type InquiryErrors = Partial<Record<keyof InquiryInput, string>>;

export const CONTACT_LABELS: Record<ContactMethod, { label: string; field: string; type: string; autoComplete: string }> = {
  email: { label: "Email", field: "Email address", type: "email", autoComplete: "email" },
  phone: { label: "Phone", field: "Phone number", type: "tel", autoComplete: "tel" },
  whatsapp: { label: "WhatsApp", field: "WhatsApp number", type: "tel", autoComplete: "tel" },
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function readInquiry(form: FormData): InquiryInput {
  const raw = (k: string) => String(form.get(k) ?? "").trim();
  const method = raw("method") as ContactMethod;
  return {
    name: raw("name").slice(0, 120),
    method: CONTACT_METHODS.includes(method) ? method : "email",
    contact: raw("contact").slice(0, 160),
    message: raw("message").slice(0, 3000),
  };
}

export function validateInquiry(v: InquiryInput): InquiryErrors {
  const errors: InquiryErrors = {};
  if (!v.name) errors.name = "Enter your name";
  if (v.method === "email") {
    if (!EMAIL.test(v.contact)) errors.contact = "Enter an email address like name@example.com";
  } else {
    const digits = v.contact.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15) {
      errors.contact = `Enter a ${v.method === "whatsapp" ? "WhatsApp" : "phone"} number with 8 to 15 digits`;
    }
  }
  if (v.message.length < 10) errors.message = "Add a short message (at least 10 characters)";
  return errors;
}
