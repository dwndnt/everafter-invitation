import { themes } from "./themes.js";

export async function loadInvitations() {
  const response = await fetch(new URL("../data/invitations.json", import.meta.url));
  if (!response.ok) {
    throw new Error("Could not load data/invitations.json.");
  }
  const data = await response.json();
  if (!data || typeof data !== "object" || Array.isArray(data) || !Object.keys(data).length) {
    throw new Error("Invitation configuration must be a non-empty object keyed by invitation ID.");
  }
  return data;
}

export function isValidInvitation(invite, id) {
  return Boolean(
    invite &&
    typeof invite === "object" &&
    typeof id === "string" &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) &&
    invite.id === id &&
    themes[invite.theme] &&
    invite.couple &&
    typeof invite.couple.first === "string" &&
    typeof invite.couple.second === "string" &&
    Array.isArray(invite.events) &&
    invite.events.length > 0 &&
    Array.isArray(invite.gallery) &&
    Array.isArray(invite.gifts?.accounts) &&
    (invite.publishedMessages === undefined ||
      (Array.isArray(invite.publishedMessages) && invite.publishedMessages.every((message) =>
        message &&
        typeof message.id === "string" &&
        typeof message.name === "string" &&
        typeof message.message === "string"
      ))) &&
    invite.gifts.accounts.every((account) =>
      account &&
      typeof account.bank === "string" &&
      typeof account.account === "string" &&
      typeof account.recipient === "string" &&
      account.bank.trim() &&
      account.account.trim() &&
      account.recipient.trim()
    )
  );
}
