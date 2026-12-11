"use server";

import {
  HONEYPOT_FIELD,
  readInquiryForm,
  validateInquiry,
  type InquiryState,
} from "@/lib/inquiry";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const GENERIC_ERROR = "Your enquiry wasn't sent. Check your connection and try again in a moment.";

function firstNameOf(fullName: string): string {
  return fullName.split(/\s+/)[0] ?? fullName;
}

export async function submitInquiry(_prev: InquiryState, formData: FormData): Promise<InquiryState> {
  // Bots fill every field, people never see this one. Pretend it worked.
  const trap = formData.get(HONEYPOT_FIELD);
  if (typeof trap === "string" && trap.trim() !== "") {
    console.warn("[inquiry] honeypot hit; submission ignored");
    return { status: "success", firstName: "there", submittedAt: Date.now() };
  }

  const parsed = validateInquiry(readInquiryForm(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Some details need fixing. Check the highlighted fields.",
      fieldErrors: parsed.fieldErrors,
    };
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    console.error("[inquiry] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set.");
    return {
      status: "error",
      message: "The enquiry form isn't connected yet, so your details weren't saved. Please try again later.",
    };
  }

  const { data } = parsed;
  let error: { code?: string; message?: string } | null;
  try {
    ({ error } = await supabase.from("project_inquiries").insert({
      full_name: data.full_name,
      email: data.email,
      phone: data.phone,
      location: data.location,
      project_type: data.project_type,
      project_description: data.project_description,
    }));
  } catch (thrown) {
    console.error("[inquiry] insert threw:", thrown);
    return { status: "error", message: GENERIC_ERROR };
  }

  if (error) {
    if (error.message?.includes("too_many_inquiries")) {
      return {
        status: "error",
        message: "You've already sent several enquiries in the last hour. We have them, and we'll be in touch.",
      };
    }
    console.error("[inquiry] insert failed:", error.code, error.message);
    return { status: "error", message: GENERIC_ERROR };
  }

  return { status: "success", firstName: firstNameOf(data.full_name), submittedAt: Date.now() };
}
