import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { HONEYPOT_FIELD, readInquiryForm, validateInquiry, type InquiryState } from "@/lib/inquiry";

/**
 * Runs in the browser (the site is a static export, so there is no server).
 * Uses the PUBLISHABLE key, which is safe to expose: the database only lets it
 * INSERT the six form columns into project_inquiries. It cannot read, update or
 * delete anything. See supabase/migrations/*_allow_public_enquiry_insert.sql.
 * Never put the secret key in a NEXT_PUBLIC_ variable.
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient | null {
  if (client) return client;
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) return null;
  client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return client;
}

const GENERIC_ERROR = "Your enquiry wasn't sent. Check your connection and try again in a moment.";

function firstNameOf(fullName: string): string {
  return fullName.split(/\s+/)[0] ?? fullName;
}

export async function submitInquiry(_prev: InquiryState, formData: FormData): Promise<InquiryState> {
  // Bots fill every field; people never see this one. Pretend it worked.
  const trap = formData.get(HONEYPOT_FIELD);
  if (typeof trap === "string" && trap.trim() !== "") {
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

  const supabase = getClient();
  if (!supabase) {
    console.error("[inquiry] NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY was not set at build time.");
    return {
      status: "error",
      message: "The enquiry form isn't connected yet, so your details weren't saved. Please try again later.",
    };
  }

  const { data } = parsed;
  let error: { code?: string; message?: string } | null;
  try {
    // No .select(): the publishable key has no read access, so ask for no rows back.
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
