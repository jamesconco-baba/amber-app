import { create } from "zustand";
import { supabase } from "../lib/supabase";
import { typeFromMime, extFromMime } from "../lib/media";

const TTL = 60 * 60;
const genId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const EMPTY = { profile: null, beneficiaries: [], content: [], messages: [], executors: [], family: [], onboarded: false };

async function uploadFromUri(userId, uri, mime, folder) {
  const res = await fetch(uri);
  const bytes = await res.arrayBuffer();
  const ext = extFromMime(mime);
  const path = folder ? `${userId}/${folder}/${genId()}.${ext}` : `${userId}/${genId()}.${ext}`;
  const { error } = await supabase.storage
    .from("vault")
    .upload(path, bytes, { contentType: mime || "application/octet-stream", upsert: false });
  if (error) throw error;
  return path;
}

async function signPaths(paths) {
  const clean = [...new Set(paths.filter(Boolean))];
  const out = {};
  if (!clean.length) return out;
  const { data } = await supabase.storage.from("vault").createSignedUrls(clean, TTL);
  (data || []).forEach((s, i) => {
    const key = s.path || clean[i];
    if (key && s.signedUrl) out[key] = s.signedUrl;
  });
  return out;
}

function mediaOf(c) {
  const arr = Array.isArray(c.media) ? c.media : [];
  if (arr.length) {
    return arr.map((m) => ({
      path: m.path,
      mime: m.mime || "application/octet-stream",
      filename: m.filename || undefined,
      duration: m.duration ?? undefined,
      kind: m.kind || typeFromMime(m.mime || ""),
    }));
  }
  if (c.media_path) {
    return [{
      path: c.media_path,
      mime: c.media_mime || "application/octet-stream",
      filename: c.media_filename || undefined,
      duration: c.media_duration ?? undefined,
      kind: typeFromMime(c.media_mime || ""),
    }];
  }
  return [];
}

async function buildMediaRows(userId, media) {
  const rows = [];
  for (const m of media) {
    if (m.uri) {
      const path = await uploadFromUri(userId, m.uri, m.mimeType, null);
      rows.push({ path, mime: m.mimeType, filename: m.fileName, duration: m.durationSec, kind: m.kind });
    } else if (m.path) {
      rows.push({ path: m.path, mime: m.mimeType, filename: m.fileName, duration: m.durationSec, kind: m.kind });
    }
  }
  return rows;
}

async function loadAll(userId, email) {
  const [pRes, bRes, cRes, mRes, eRes, fRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("beneficiaries").select("*").eq("user_id", userId).order("created_at"),
    supabase.from("content_items").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabase.from("scheduled_messages").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabase.from("executors").select("*").eq("user_id", userId).order("created_at"),
    supabase.from("family_members").select("*").eq("user_id", userId).order("created_at"),
  ]);

  const cRows = cRes.data || [];
  const bRows = bRes.data || [];
  const pRow = pRes.data;

  const mediaSigned = await signPaths(cRows.flatMap((c) => mediaOf(c).map((m) => m.path)));
  const avatarSigned = await signPaths([...bRows.map((b) => b.avatar_path), pRow?.avatar_path]);
  const signed = { ...mediaSigned, ...avatarSigned };

  return {
    profile: pRow
      ? {
          id: userId,
          name: pRow.name || "You",
          email,
          avatarUrl: pRow.avatar_path ? signed[pRow.avatar_path] : undefined,
          consentAt: pRow.consent_at || undefined,
        }
      : null,
    onboarded: Boolean(pRow?.onboarded),
    beneficiaries: bRows.map((b) => ({
      id: b.id,
      name: b.name,
      relationship: b.relationship || "",
      email: b.email || undefined,
      birthday: b.birthday || undefined,
      notes: b.notes || undefined,
      avatarUrl: b.avatar_path ? signed[b.avatar_path] : undefined,
    })),
    content: cRows.map((c) => ({
      id: c.id,
      type: c.type,
      title: c.title,
      note: c.note || undefined,
      transcript: c.transcript || undefined,
      tags: c.tags || [],
      beneficiaryIds: c.beneficiary_ids || [],
      aiConsent: c.ai_consent ?? true,
      createdAt: c.created_at,
      media: mediaOf(c).map((m) => ({
        url: signed[m.path] || "",
        path: m.path,
        mimeType: m.mime,
        kind: m.kind,
        fileName: m.filename,
        durationSec: m.duration,
      })),
    })),
    messages: (mRes.data || []).map((m) => ({
      id: m.id,
      title: m.title,
      note: m.note || undefined,
      beneficiaryId: m.beneficiary_id || "",
      trigger: m.trigger,
      releaseDate: m.release_date || undefined,
      milestone: m.milestone || undefined,
      status: m.status,
      createdAt: m.created_at,
    })),
    executors: (eRes.data || []).map((e) => ({
      id: e.id,
      name: e.name,
      relationship: e.relationship || "",
      email: e.email || undefined,
      status: e.status || "invited",
    })),
    family: (fRes.data || []).map((f) => ({
      id: f.id,
      name: f.name,
      relationship: f.relationship || "",
      parentId: f.parent_id || null,
      partnerName: f.partner_name || undefined,
      birthYear: f.birth_year || undefined,
      deathYear: f.death_year || undefined,
      note: f.note || undefined,
      beneficiaryId: f.beneficiary_id || undefined,
    })),
  };
}

export const useStore = create((set, get) => ({
  ready: false,
  session: null,
  data: EMPTY,

  bootstrap: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      set({ session });
      if (session?.user) await get().refresh();
    } catch (e) {
      set({ session: null });
    } finally {
      set({ ready: true });
    }
    supabase.auth.onAuthStateChange(async (_e, s) => {
      set({ session: s });
      if (s?.user) await get().refresh();
      else set({ data: EMPTY });
    });
  },

  refresh: async () => {
    const s = get().session;
    if (!s?.user) { set({ data: EMPTY }); return; }
    try {
      const next = await loadAll(s.user.id, s.user.email || "");
      set({ data: next });
    } catch (e) {
      // keep last-known data; a failed refresh shouldn't blank the app
    }
  },

  uid: () => get().session?.user?.id,

  saveProfile: async (name, avatarUri) => {
    const userId = get().uid();
    const row = { id: userId, name };
    if (avatarUri) row.avatar_path = await uploadFromUri(userId, avatarUri, "image/jpeg", "avatars");
    const { error } = await supabase.from("profiles").upsert(row);
    if (error) throw error;
    await get().refresh();
  },
  recordConsent: async () => {
    const userId = get().uid();
    await supabase.from("profiles").upsert({ id: userId, consent_at: new Date().toISOString() });
    await get().refresh();
  },
  finishOnboarding: async () => {
    const userId = get().uid();
    await supabase.from("profiles").upsert({ id: userId, onboarded: true });
    await get().refresh();
  },

  addBeneficiary: async (b, avatarUri) => {
    const userId = get().uid();
    let avatar_path = null;
    if (avatarUri) avatar_path = await uploadFromUri(userId, avatarUri, "image/jpeg", "avatars");
    const { error } = await supabase.from("beneficiaries").insert({
      user_id: userId, name: b.name, relationship: b.relationship,
      email: b.email || null, birthday: b.birthday || null, notes: b.notes || null, avatar_path,
    });
    if (error) throw error;
    await get().refresh();
  },
  updateBeneficiary: async (id, patch, avatarUri) => {
    const userId = get().uid();
    const row = {};
    if (patch.name !== undefined) row.name = patch.name;
    if (patch.relationship !== undefined) row.relationship = patch.relationship;
    if (patch.email !== undefined) row.email = patch.email || null;
    if (patch.birthday !== undefined) row.birthday = patch.birthday || null;
    if (patch.notes !== undefined) row.notes = patch.notes || null;
    if (avatarUri) row.avatar_path = await uploadFromUri(userId, avatarUri, "image/jpeg", "avatars");
    const { error } = await supabase.from("beneficiaries").update(row).eq("id", id);
    if (error) throw error;
    await get().refresh();
  },
  removeBeneficiary: async (id) => {
    await supabase.from("beneficiaries").delete().eq("id", id);
    await get().refresh();
  },

  addContent: async (c) => {
    const userId = get().uid();
    const media = await buildMediaRows(userId, c.media || []);
    const { error } = await supabase.from("content_items").insert({
      user_id: userId, type: c.type, title: c.title, note: c.note || null,
      transcript: c.transcript || null, tags: c.tags || [], beneficiary_ids: c.beneficiaryIds || [],
      ai_consent: c.aiConsent ?? true, media,
    });
    if (error) throw error;
    await get().refresh();
  },
  updateContent: async (id, patch) => {
    const userId = get().uid();
    const row = {};
    if (patch.title !== undefined) row.title = patch.title;
    if (patch.note !== undefined) row.note = patch.note || null;
    if (patch.transcript !== undefined) row.transcript = patch.transcript || null;
    if (patch.tags !== undefined) row.tags = patch.tags;
    if (patch.beneficiaryIds !== undefined) row.beneficiary_ids = patch.beneficiaryIds;
    if (patch.aiConsent !== undefined) row.ai_consent = patch.aiConsent;
    if (patch.type !== undefined) row.type = patch.type;
    if (patch.media !== undefined) row.media = await buildMediaRows(userId, patch.media);
    const { error } = await supabase.from("content_items").update(row).eq("id", id);
    if (error) throw error;
    await get().refresh();
  },
  removeContent: async (id) => {
    await supabase.from("content_items").delete().eq("id", id);
    await get().refresh();
  },

  addMessage: async (m) => {
    const userId = get().uid();
    const { error } = await supabase.from("scheduled_messages").insert({
      user_id: userId, title: m.title, note: m.note || null,
      beneficiary_id: m.beneficiaryId || null, trigger: m.trigger,
      release_date: m.releaseDate || null, milestone: m.milestone || null,
      status: m.status || "scheduled",
    });
    if (error) throw error;
    await get().refresh();
  },
  removeMessage: async (id) => {
    await supabase.from("scheduled_messages").delete().eq("id", id);
    await get().refresh();
  },

  addExecutor: async (e) => {
    const userId = get().uid();
    const { error } = await supabase.from("executors").insert({
      user_id: userId, name: e.name, relationship: e.relationship || null, email: e.email || null, status: "invited",
    });
    if (error) throw error;
    await get().refresh();
  },
  updateExecutor: async (id, patch) => {
    const row = {};
    if (patch.name !== undefined) row.name = patch.name;
    if (patch.relationship !== undefined) row.relationship = patch.relationship || null;
    if (patch.email !== undefined) row.email = patch.email || null;
    if (patch.status !== undefined) row.status = patch.status;
    const { error } = await supabase.from("executors").update(row).eq("id", id);
    if (error) throw error;
    await get().refresh();
  },
  removeExecutor: async (id) => {
    await supabase.from("executors").delete().eq("id", id);
    await get().refresh();
  },

  addFamilyMember: async (f) => {
    const userId = get().uid();
    const { error } = await supabase.from("family_members").insert({
      user_id: userId, name: f.name, relationship: f.relationship || null,
      parent_id: f.parentId || null, partner_name: f.partnerName || null,
      birth_year: f.birthYear || null, death_year: f.deathYear || null,
      note: f.note || null, beneficiary_id: f.beneficiaryId || null,
    });
    if (error) throw error;
    await get().refresh();
  },
  updateFamilyMember: async (id, patch) => {
    const row = {};
    if (patch.name !== undefined) row.name = patch.name;
    if (patch.relationship !== undefined) row.relationship = patch.relationship || null;
    if (patch.parentId !== undefined) row.parent_id = patch.parentId || null;
    if (patch.partnerName !== undefined) row.partner_name = patch.partnerName || null;
    if (patch.birthYear !== undefined) row.birth_year = patch.birthYear || null;
    if (patch.deathYear !== undefined) row.death_year = patch.deathYear || null;
    if (patch.note !== undefined) row.note = patch.note || null;
    if (patch.beneficiaryId !== undefined) row.beneficiary_id = patch.beneficiaryId || null;
    const { error } = await supabase.from("family_members").update(row).eq("id", id);
    if (error) throw error;
    await get().refresh();
  },
  removeFamilyMember: async (id) => {
    await supabase.from("family_members").delete().eq("id", id);
    await get().refresh();
  },

  saveGenerated: async ({ title, note, tags }) => {
    const userId = get().uid();
    const { error } = await supabase.from("content_items").insert({
      user_id: userId, type: "letter", title, note, tags: tags || ["memoir"], beneficiary_ids: [], ai_consent: true, media: [],
    });
    if (error) throw error;
    await get().refresh();
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ data: EMPTY });
  },
}));
