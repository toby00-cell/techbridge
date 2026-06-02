import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const PAYSTACK_API = "https://api.paystack.co";

export const initializePayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({
      courseSlug: z.string().min(1).max(200),
      callbackUrl: z.string().url(),
    }).parse(input)
  )
  .handler(async ({ data, context }) => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) throw new Error("Payments not configured");

    const { userId } = context;

    // Get course + its category (with price)
    const { data: course, error: courseErr } = await supabaseAdmin
      .from("courses")
      .select("id, title, slug, category_id, categories:category_id(id, name, price, currency)")
      .eq("slug", data.courseSlug)
      .maybeSingle();
    if (courseErr) throw new Error(courseErr.message);
    if (!course) throw new Error("Course not found");

    const category = course.categories as any;
    const categoryId = category?.id ?? course.category_id;
    const priceNaira = Number(category?.price ?? 5000);
    if (!priceNaira || priceNaira <= 0) throw new Error("Invalid category price");

    // Already enrolled at category level?
    const { data: existing } = await supabaseAdmin
      .from("enrollments")
      .select("id, paid_at")
      .eq("user_id", userId)
      .eq("category_id", categoryId)
      .maybeSingle();
    if (existing?.paid_at) {
      return { alreadyEnrolled: true, authorizationUrl: null, reference: null };
    }

    // Get user email
    const { data: userRes } = await supabaseAdmin.auth.admin.getUserById(userId!);
    const email = userRes?.user?.email;
    if (!email) throw new Error("User email not found");

    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("full_name")
      .eq("id", userId)
      .maybeSingle();

    const amountKobo = Math.round(priceNaira * 100);
    const reference = `tb_cat_${categoryId.slice(0, 8)}_${userId!.slice(0, 8)}_${Date.now()}`;

    const res = await fetch(`${PAYSTACK_API}/transaction/initialize`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: amountKobo,
        currency: "NGN",
        reference,
        callback_url: data.callbackUrl,
        metadata: {
          user_id: userId,
          category_id: categoryId,
          category_name: category?.name ?? "",
          course_id: course.id,
          course_slug: course.slug,
          full_name: profile?.full_name ?? null,
          payment_type: "category",
        },
      }),
    });

    const json: any = await res.json();
    if (!res.ok || !json.status) {
      throw new Error(json?.message ?? "Failed to initialize payment");
    }

    return {
      alreadyEnrolled: false,
      authorizationUrl: json.data.authorization_url as string,
      reference: json.data.reference as string,
    };
  });

export const verifyPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ reference: z.string().min(1).max(200) }).parse(input)
  )
  .handler(async ({ data, context }) => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) throw new Error("Payments not configured");
    const { userId } = context;

    // Verify with Paystack
    const res = await fetch(
      `${PAYSTACK_API}/transaction/verify/${encodeURIComponent(data.reference)}`,
      { headers: { Authorization: `Bearer ${secret}` } }
    );
    const json: any = await res.json();
    if (!res.ok || !json.status || json.data?.status !== "success") {
      throw new Error(json?.data?.gateway_response ?? "Payment not successful");
    }

    const meta = json.data.metadata ?? {};
    if (meta.user_id !== userId) throw new Error("Payment does not belong to this user");

    const categoryId = meta.category_id as string;
    const courseSlug = meta.course_slug as string;
    const amountNaira = Number(json.data.amount ?? 0) / 100;

    if (!categoryId) throw new Error("Category not found in payment metadata");

    // Get all courses in this category
    const { data: courses } = await supabaseAdmin
      .from("courses")
      .select("id, slug")
      .eq("category_id", categoryId)
      .eq("published", true);

    if (!courses || courses.length === 0) throw new Error("No courses found in category");

    // Create a single enrollment at category level
    const { error: enrollErr } = await supabaseAdmin
      .from("enrollments")
      .upsert(
        {
          user_id: userId!,
          category_id: categoryId,
          // Use first course as the primary course_id (for backwards compat)
          course_id: courses[0].id,
          paid_at: new Date().toISOString(),
          payment_reference: data.reference,
          amount: amountNaira,
        },
        { onConflict: "user_id,category_id" }
      );
    if (enrollErr) throw new Error(enrollErr.message);

    // Return the slug to redirect to — prefer the course they were viewing
    const redirectSlug = courseSlug ?? courses[0].slug;
    return { ok: true, courseSlug: redirectSlug, categoryId };
  });

export const getPaystackPublicKey = createServerFn({ method: "GET" }).handler(
  async () => {
    return { publicKey: process.env.PAYSTACK_PUBLIC_KEY ?? null };
  }
);