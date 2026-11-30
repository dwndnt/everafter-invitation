import { isValidInvitation, loadInvitations } from "./data.js";

const DRAFT_KEY = "everafter-invitations-draft";

function isValidInvitationSet(value) {
  return value && typeof value === "object" && !Array.isArray(value) &&
    Object.entries(value).length > 0 &&
    Object.entries(value).every(([id, invite]) => isValidInvitation(invite, id));
}

export async function getInvitations() {
  const published = await loadInvitations();
  if (!isValidInvitationSet(published)) {
    throw new Error("data/invitations.json tidak valid. Periksa ID undangan, profil, acara, galeri, dan rekening hadiah.");
  }
  const draft = localStorage.getItem(DRAFT_KEY);
  if (!draft) return published;
  const parsed = JSON.parse(draft);
  if (!isValidInvitationSet(parsed)) throw new Error("The browser's saved invitation draft is invalid. Import a valid JSON file or clear this browser's draft.");
  return parsed;
}

export function saveInvitationDraft(invitations) {
  if (!isValidInvitationSet(invitations)) {
    throw new Error("Check that every invitation has an ID, couple profiles, event list, gallery, and gift account list.");
  }
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(invitations));
  } catch (error) {
    console.error("Could not save the invitation preview.", error);
    throw new Error("The preview could not be saved in this browser.");
  }
}

export function clearInvitationDraft() {
  localStorage.removeItem(DRAFT_KEY);
}
