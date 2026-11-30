const STORAGE_KEY = "everafter-demo-submissions";

function readLocal() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"rsvps":[],"messages":[]}');
    data.rsvps = Array.isArray(data.rsvps) ? data.rsvps : [];
    data.messages = Array.isArray(data.messages) ? data.messages.map((message, index) => ({
      ...message,
      id: message.id || `legacy-${message.createdAt || "message"}-${index}`,
      approved: Boolean(message.approved)
    })) : [];
    return data;
  } catch (error) {
    console.error("Could not read invitation demo data.", error);
    throw new Error("Guest responses in this browser could not be read.");
  }
}

function saveLocal(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Could not save invitation demo data.", error);
    throw new Error("This response could not be saved in this browser.");
  }
}

export const invitationService = {
  async submitRsvp(invitationId, payload) {
    const data = readLocal();
    data.rsvps.unshift({ ...payload, invitationId, createdAt: new Date().toISOString() });
    saveLocal(data);
    return { saved: true, demo: true };
  },
  async submitMessage(invitationId, payload) {
    const data = readLocal();
    data.messages.unshift({
      ...payload,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      invitationId,
      approved: false,
      createdAt: new Date().toISOString()
    });
    saveLocal(data);
    return { saved: true, demo: true };
  },
  async setMessageApproval(invitationId, messageId, approved) {
    const data = readLocal();
    const message = data.messages.find((entry) => entry.id === messageId && entry.invitationId === invitationId);
    if (!message) throw new Error("This guestbook message could not be found.");
    message.approved = approved;
    saveLocal(data);
    return { saved: true, demo: true };
  },
  async getPublicMessages(invitationId) {
    return readLocal().messages.filter((message) => message.invitationId === invitationId && message.approved);
  },
  async getAdminData(invitationId) {
    const data = readLocal();
    return {
      rsvps: data.rsvps.filter((entry) => entry.invitationId === invitationId),
      messages: data.messages.filter((entry) => entry.invitationId === invitationId)
    };
  },
  getDemoData() {
    return readLocal();
  }
};
