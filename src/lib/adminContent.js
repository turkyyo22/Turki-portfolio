// The dashboard's reads and writes in Firestore. Each write that changes the
// site also asks it to refresh, so visitors see the change right away.
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, setDoc, updateDoc } from "firebase/firestore";

import { refreshPublicSite, uploadProjectImage } from "@/lib/adminApi";
import { logPayload, skillPayload } from "@/lib/adminDrafts";
import { db } from "@/lib/firebase";
import { compressImage } from "@/lib/imageCompression";

export const NO_LINKS = { github: "", linkedin: "", phone: "", email: "", whatsapp: "" };

const settingsDoc = (name) => doc(db, "settings", name);

async function readList(name, field, direction) {
  const snapshot = await getDocs(query(collection(db, name), orderBy(field, direction)));
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
}

/** How each part of the content is read. */
export const LOADERS = {
  messages: () => readList("messages", "createdAt", "desc"),
  logs: () => readList("posts", "createdAt", "desc"),
  skills: () => readList("skills", "order", "asc"),
  projects: async () => {
    const items = (await getDoc(settingsDoc("projects"))).data()?.items;
    return Array.isArray(items) ? [...items].sort((a, b) => (a.order || 0) - (b.order || 0)) : [];
  },
  links: async () => ({ ...NO_LINKS, ...(await getDoc(settingsDoc("socials"))).data() }),
  cv: async () => (await getDoc(settingsDoc("cv"))).data() ?? null,
};

export const markMessageRead = (id) => updateDoc(doc(db, "messages", id), { isRead: true });

/** Removes a visitor's message for good. */
export const deleteMessage = (id) => deleteDoc(doc(db, "messages", id));

/**
 * Adds or updates a log. A new picture is made smaller in the browser, then
 * uploaded through the server (which holds the imgbb key). If the upload fails,
 * nothing is saved.
 */
export async function saveLog(draft, editingId) {
  const imageUrl = draft.image ? await uploadProjectImage(await compressImage(draft.image)) : draft.imageUrl;
  const payload = logPayload(draft, imageUrl);
  if (editingId) await updateDoc(doc(db, "posts", editingId), payload);
  else await addDoc(collection(db, "posts"), { ...payload, createdAt: new Date() });
  refreshPublicSite();
}

export async function deleteLog(id) {
  await deleteDoc(doc(db, "posts", id));
  refreshPublicSite();
}

export async function saveSkill(draft, editingId) {
  const payload = skillPayload(draft);
  if (editingId) await updateDoc(doc(db, "skills", editingId), payload);
  else await addDoc(collection(db, "skills"), payload);
  refreshPublicSite();
}

export async function deleteSkill(id) {
  await deleteDoc(doc(db, "skills", id));
  refreshPublicSite();
}

/** Saves the whole menu in the order given, and returns it as saved. */
export async function saveProjects(projects) {
  const items = projects.map((item, index) => ({ ...item, order: index + 1 }));
  await setDoc(settingsDoc("projects"), { items });
  refreshPublicSite();
  return items;
}

export async function saveLinks(links) {
  await setDoc(settingsDoc("socials"), links);
  refreshPublicSite();
}

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Publishes a PDF as the CV and returns what was saved. */
export async function saveCv(file) {
  const cv = { url: await readAsDataUrl(file), fileName: file.name, updatedAt: new Date().toISOString() };
  await setDoc(settingsDoc("cv"), cv);
  refreshPublicSite();
  return cv;
}
