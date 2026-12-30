"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.toLowerCase();

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || (ADMIN_EMAIL && user.email?.toLowerCase() !== ADMIN_EMAIL)) {
    redirect("/admin/login");
  }
  return supabase;
}

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    redirect(`/admin/login?error=${encodeURIComponent(error.message)}`);
  }
  if (ADMIN_EMAIL && email.toLowerCase() !== ADMIN_EMAIL) {
    await supabase.auth.signOut();
    redirect(
      `/admin/login?error=${encodeURIComponent(
        `This email is not the admin email set in NEXT_PUBLIC_ADMIN_EMAIL (${ADMIN_EMAIL}).`,
      )}`,
    );
  }
  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

function list(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function emptyToNull(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
}

export async function saveProject(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const slug = slugify(String(formData.get("slug") ?? "") || title);
  const yearRaw = String(formData.get("year") ?? "").trim();

  const row = {
    slug,
    title,
    tagline: String(formData.get("tagline") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    category: String(formData.get("category") ?? "Web").trim() || "Web",
    tags: list(formData.get("tags")),
    tech: list(formData.get("tech")),
    status: String(formData.get("status") ?? "Completed"),
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    image_url: emptyToNull(formData.get("image_url")),
    demo_url: emptyToNull(formData.get("demo_url")),
    repo_url: emptyToNull(formData.get("repo_url")),
    year: yearRaw ? Number(yearRaw) : null,
    sort_order: Number(formData.get("sort_order") ?? 0) || 0,
  };

  if (!row.title || !row.slug) redirect(`/admin/${id || "new"}?error=${encodeURIComponent("Give the project a title with at least one letter or number.")}`);

  const { error } = id
    ? await supabase.from("projects").update(row).eq("id", id)
    : await supabase.from("projects").insert(row);

  if (error) redirect(`/admin/${id || "new"}?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/");
  revalidatePath(`/projects/${slug}`);
  redirect("/admin?saved=1");
}

// Shows or hides a project from the project list. Returns an error message, or null when it worked.
export async function setPublished(id: string, published: boolean) {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.from("projects").update({ published }).eq("id", id).select("slug");
  if (error) return error.message;
  if (!data?.length) return "This change was not saved. Reload the page and try again.";
  revalidatePath("/");
  revalidatePath(`/projects/${data[0].slug}`);
  revalidatePath("/admin");
  return null;
}

export async function deleteProject(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) await supabase.from("projects").delete().eq("id", id);
  revalidatePath("/");
  redirect("/admin?deleted=1");
}
