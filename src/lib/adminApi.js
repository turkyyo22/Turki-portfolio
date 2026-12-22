// Calls from the admin dashboard to the site's admin-only API routes.
// Each request carries the signed-in admin's Firebase ID token.
import { auth } from "@/lib/firebase";

/** A failed admin request. The dashboard shows its message for `code` (see "errors" in dictionaries/admin.*.json). */
export class AdminApiError extends Error {
  constructor(code) {
    super(`Admin request failed (${code}).`);
    this.name = "AdminApiError";
    this.code = code;
  }
}

export async function getAdminIdToken() {
  const user = auth.currentUser;
  if (!user) throw new AdminApiError("missing_token");
  return user.getIdToken();
}

async function postWithToken(url, init = {}) {
  const token = await getAdminIdToken();
  return fetch(url, { ...init, method: "POST", headers: { ...init.headers, Authorization: `Bearer ${token}` } });
}

/**
 * Tells the public site to drop its cache so visitors see a change right away.
 * Never throws: if it fails, the site still refreshes on its own within 5 minutes.
 */
export async function refreshPublicSite(scope = "content") {
  try {
    const response = await postWithToken("/api/revalidate", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return true;
  } catch (error) {
    console.warn("[admin] Couldn't refresh the public site now; it will update within 5 minutes.", error);
    return false;
  }
}

async function postJson(url, payload, { signal } = {}) {
  let response;
  try {
    response = await postWithToken(url, {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new AdminApiError(auth.currentUser ? "network" : "missing_token");
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new AdminApiError(body.error || `http_${response.status}`);
  return body;
}

/**
 * Translates `fields` ({ key: text }) between "en" and "ar" with Gemini and
 * returns the translations under the same keys. Throws an AdminApiError.
 */
export async function translateFields({ from, to, context, fields, signal }) {
  const body = await postJson("/api/admin/translate", { from, to, context, fields }, { signal });
  return body.fields;
}

/**
 * Drafts the guide robot's lines about a post's building in the 3D city, in
 * English and Arabic. Returns `{ en, ar }` for the admin to review; nothing is saved.
 */
export async function draftExploreLines({ post, signal }) {
  const body = await postJson("/api/admin/explore-lines", { post }, { signal });
  return body.lines;
}

/**
 * Asks the AI where and how to put a note in the assistant prompt. Returns an
 * edit plan for applyPromptEdit(); nothing is changed until the admin applies it.
 */
export async function planPromptEdit({ mode, prompt, note, sectionId, action, signal }) {
  const body = await postJson("/api/admin/prompt-assist", { mode, prompt, note, sectionId, action }, { signal });
  return body.plan;
}

/** Uploads a (pre-compressed) project image and returns its public URL. Throws an AdminApiError. */
export async function uploadProjectImage(file) {
  const form = new FormData();
  form.append("image", file, file.name);
  const response = await postWithToken("/api/admin/upload-image", { body: form });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.url) throw new AdminApiError(body.error || "upload_failed");
  return body.url;
}
