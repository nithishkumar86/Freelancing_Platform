import { z } from "zod";

/**
 * Single source of truth for the enquiry form.
 * Must stay in sync with supabase/migrations/*_create_project_inquiries.sql
 * (the project_type CHECK list and every length / format CHECK).
 */
export const PROJECT_TYPES = [
  { slug: "sales_landing_page", label: "Sales landing page" },
  { slug: "product_page", label: "Product page" },
  { slug: "business_portfolio_website", label: "Business portfolio website" },
  { slug: "app_development", label: "App development" },
  { slug: "multi_tenant_website", label: "Multi-tenant website" },
  { slug: "3d_website", label: "3D website" },
  { slug: "automation_claude_codex", label: "Automation with Claude, Claude Code, Cowork and Codex" },
  { slug: "automation_n8n_make", label: "Automation with n8n and Make" },
] as const;

export type ProjectTypeSlug = (typeof PROJECT_TYPES)[number]["slug"];

const PROJECT_TYPE_SLUGS = PROJECT_TYPES.map((t) => t.slug) as [ProjectTypeSlug, ...ProjectTypeSlug[]];

// Same patterns as the database CHECK constraints.
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_PATTERN = /^\+?[0-9 ()-]{7,20}$/;

export const LIMITS = {
  nameMin: 2,
  nameMax: 120,
  emailMax: 254,
  locationMin: 2,
  locationMax: 120,
  descriptionMin: 10,
  descriptionMax: 5000,
} as const;

export const inquirySchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(LIMITS.nameMin, "Enter your name.")
    .max(LIMITS.nameMax, `Keep your name under ${LIMITS.nameMax} characters.`),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter your email address.")
    .max(LIMITS.emailMax, "That email address is too long.")
    .regex(EMAIL_PATTERN, "Enter an email address like name@company.com."),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || PHONE_PATTERN.test(v), "Use digits only, with an optional + and country code.")
    .transform((v) => (v === "" ? null : v)),
  location: z
    .string()
    .trim()
    .min(LIMITS.locationMin, "Enter your city or country.")
    .max(LIMITS.locationMax, `Keep the location under ${LIMITS.locationMax} characters.`),
  project_type: z.enum(PROJECT_TYPE_SLUGS, "Choose a project service."),
  project_description: z
    .string()
    .trim()
    .min(LIMITS.descriptionMin, `Describe your project in at least ${LIMITS.descriptionMin} characters.`)
    .max(LIMITS.descriptionMax, `Keep the description under ${LIMITS.descriptionMax} characters.`),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
export type InquiryField = keyof InquiryInput;
export type FieldErrors = Partial<Record<InquiryField, string>>;

export const INQUIRY_FIELDS: InquiryField[] = [
  "full_name",
  "email",
  "phone",
  "location",
  "project_type",
  "project_description",
];

/** Reads the form fields as plain strings (missing fields become ""). */
export function readInquiryForm(formData: FormData): Record<InquiryField, string> {
  const get = (name: InquiryField) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    full_name: get("full_name"),
    email: get("email"),
    phone: get("phone"),
    location: get("location"),
    project_type: get("project_type"),
    project_description: get("project_description"),
  };
}

export function validateInquiry(
  raw: Record<InquiryField, string>,
): { success: true; data: InquiryInput } | { success: false; fieldErrors: FieldErrors } {
  const result = inquirySchema.safeParse(raw);
  if (result.success) return { success: true, data: result.data };

  const fieldErrors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as InquiryField | undefined;
    if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors };
}

export type InquiryState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: FieldErrors }
  | { status: "success"; firstName: string; submittedAt: number };

// Hidden trap field. The name has no autofill meaning so browsers and password managers leave it empty.
export const HONEYPOT_FIELD = "nn_trap_field";
