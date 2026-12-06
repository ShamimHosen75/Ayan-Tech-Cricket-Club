import { describe, expect, it } from "vitest";
import { readInquiry, validateInquiry } from "@/lib/inquiry";

const fd = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};

describe("inquiry validation", () => {
  it("accepts a complete email inquiry", () => {
    const v = readInquiry(fd({ name: " Sample Name ", method: "email", contact: "name@example.com", message: "I would like to join the nets." }));
    expect(v.name).toBe("Sample Name");
    expect(validateInquiry(v)).toEqual({});
  });
  it("requires every field", () => {
    const e = validateInquiry(readInquiry(fd({})));
    expect(Object.keys(e).sort()).toEqual(["contact", "message", "name"]);
  });
  it("checks the contact detail against the chosen method", () => {
    expect(validateInquiry(readInquiry(fd({ name: "A", method: "phone", contact: "123", message: "long enough message" }))).contact).toMatch(/phone number/);
    expect(validateInquiry(readInquiry(fd({ name: "A", method: "whatsapp", contact: "+880 1712 345678", message: "long enough message" })))).toEqual({});
    expect(validateInquiry(readInquiry(fd({ name: "A", method: "email", contact: "not-an-email", message: "long enough message" }))).contact).toMatch(/email/);
  });
  it("falls back to email for an unknown method", () => {
    expect(readInquiry(fd({ method: "fax" })).method).toBe("email");
  });
});
