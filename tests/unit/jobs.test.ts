import { describe, expect, it } from "vitest";
import { applicationInput, CV_MAX_BYTES, cvAttachmentName, cvContentMatches, cvFileProblem, jobApplicationSchema } from "@/lib/jobs";
import { jsonLd } from "@/lib/json-ld";

const valid = {
  name: "Asha Rao", email: "asha@example.com", phone: "+91 98765 43210", city: "Pune", workLocations: ["vijayapura"],
  experience: "3.5", employer: "Acme", jobTitle: "SAP Consultant", noticePeriod: "30 days", currentCtc: "₹6 LPA", expectedCtc: "₹8 LPA",
  linkedin: "", coverNote: "", consent: "on",
};
function form(values: Record<string, string | string[]>) {
  return {
    get: (k: string) => (Array.isArray(values[k]) ? values[k][0] : values[k]) ?? null,
    getAll: (k: string) => (values[k] === undefined ? [] : ([] as string[]).concat(values[k])),
  };
}

describe("job application fields", () => {
  it("accepts a complete application, with experience as a number", () => {
    const r = jobApplicationSchema.safeParse(applicationInput(form(valid)));
    expect(r.success && r.data.experience).toBe(3.5);
  });

  it("accepts 0 years for a fresher", () => {
    expect(jobApplicationSchema.safeParse(applicationInput(form({ ...valid, experience: "0" }))).success).toBe(true);
  });

  it("requires every field except LinkedIn and the cover note", () => {
    const empty = Object.fromEntries(Object.keys(valid).map((k) => [k, ""]));
    const r = jobApplicationSchema.safeParse(applicationInput(form({ ...empty, workLocations: [] })));
    expect(r.success).toBe(false);
    if (!r.success) {
      const fields = new Set(r.error.issues.map((i) => String(i.path[0])));
      expect([...fields].sort()).toEqual(["city", "consent", "currentCtc", "email", "employer", "expectedCtc", "experience", "jobTitle", "name", "noticePeriod", "phone", "workLocations"]);
    }
  });

  it("only accepts web addresses for LinkedIn", () => {
    expect(jobApplicationSchema.safeParse(applicationInput(form({ ...valid, linkedin: "javascript:alert(1)" }))).success).toBe(false);
    expect(jobApplicationSchema.safeParse(applicationInput(form({ ...valid, linkedin: "https://www.linkedin.com/in/asha" }))).success).toBe(true);
  });
});

describe("CV checks", () => {
  it("accepts PDF and Word files up to 4 MB", () => {
    expect(cvFileProblem({ name: "cv.PDF", size: 1000, type: "application/pdf" })).toBeNull();
    expect(cvFileProblem({ name: "cv.doc", size: 1000, type: "" })).toBeNull();
    expect(cvFileProblem({ name: "cv.docx", size: CV_MAX_BYTES, type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" })).toBeNull();
  });

  it("refuses a missing, oversized or other file", () => {
    expect(cvFileProblem(null)).toMatch(/Attach/);
    expect(cvFileProblem({ name: "cv.pdf", size: 0 })).toMatch(/Attach/);
    expect(cvFileProblem({ name: "cv.pdf", size: CV_MAX_BYTES + 1, type: "application/pdf" })).toMatch(/limit is 4 MB/);
    expect(cvFileProblem({ name: "cv.exe", size: 10, type: "application/x-msdownload" })).toMatch(/PDF or Word/);
    expect(cvFileProblem({ name: "cv.pdf", size: 10, type: "text/html" })).toMatch(/PDF or Word/);
  });

  it("checks the file content matches its type", () => {
    const bytes = (s: number[]) => new Uint8Array([...s, 0, 0, 0, 0]);
    expect(cvContentMatches("pdf", new TextEncoder().encode("%PDF-1.7"))).toBe(true);
    expect(cvContentMatches("pdf", new TextEncoder().encode("<html>"))).toBe(false);
    expect(cvContentMatches("docx", bytes([0x50, 0x4b, 0x03, 0x04]))).toBe(true);
    expect(cvContentMatches("doc", bytes([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]))).toBe(true);
    expect(cvContentMatches("doc", bytes([0x50, 0x4b, 0x03, 0x04]))).toBe(false);
  });

  it("names the attachment after the applicant, without unsafe characters", () => {
    expect(cvAttachmentName("Asha Rao", "pdf")).toBe("CV - Asha Rao.pdf");
    expect(cvAttachmentName("../../etc/passwd\r\n", "docx")).toBe("CV - ....etcpasswd.docx");
  });
});

describe("JSON-LD", () => {
  it("can't close the script tag", () => {
    expect(jsonLd({ title: "</script><script>alert(1)</script>" })).not.toContain("</script>");
  });
});
