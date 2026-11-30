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

function createSubmissionId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const invitationService = {
  async submitRsvp(invitationId, payload) {
    const data = readLocal();
    const submission = {
      ...payload,
      id: createSubmissionId(),
      invitationId,
      createdAt: new Date().toISOString()
    };
    data.rsvps.unshift(submission);
    saveLocal(data);
    return { saved: true, demo: true, submission };
  },
  async submitMessage(invitationId, payload) {
    const data = readLocal();
    const submission = {
      ...payload,
      id: createSubmissionId(),
      invitationId,
      approved: false,
      createdAt: new Date().toISOString()
    };
    data.messages.unshift(submission);
    saveLocal(data);
    return { saved: true, demo: true, submission };
  },
  async importSubmission(invitationId, bundle) {
    if (
      !bundle ||
      bundle.format !== "everafter-submission-v1" ||
      bundle.invitationId !== invitationId ||
      !["rsvp", "message"].includes(bundle.type)
    ) {
      throw new Error("Berkas jawaban tidak sesuai dengan undangan ini.");
    }

    const submission = bundle.submission;
    if (
      !submission ||
      typeof submission.id !== "string" ||
      typeof submission.name !== "string" ||
      !submission.name.trim() ||
      submission.name.length > 80 ||
      typeof submission.createdAt !== "string" ||
      !Number.isFinite(Date.parse(submission.createdAt))
    ) {
      throw new Error("Isi berkas jawaban tidak lengkap atau tidak valid.");
    }

    const data = readLocal();
    const collection = bundle.type === "rsvp" ? data.rsvps : data.messages;
    if (collection.some((entry) => entry.id === submission.id)) {
      return { imported: false, duplicate: true, type: bundle.type };
    }

    if (bundle.type === "rsvp") {
      if (
        !["Attending", "Not attending"].includes(submission.attendance) ||
        !Number.isInteger(submission.party) ||
        submission.party < 0 ||
        submission.party > 2 ||
        (submission.attendance === "Attending" && submission.party === 0) ||
        (submission.attendance === "Not attending" && submission.party !== 0)
      ) {
        throw new Error("Data RSVP pada berkas tidak valid.");
      }
      collection.unshift({
        ...submission,
        message: typeof submission.message === "string" ? submission.message.slice(0, 400) : "",
        invitationId
      });
    } else {
      if (typeof submission.message !== "string" || !submission.message.trim() || submission.message.length > 400) {
        throw new Error("Pesan buku tamu pada berkas tidak valid.");
      }
      collection.unshift({
        ...submission,
        message: submission.message.trim(),
        invitationId,
        approved: false
      });
    }

    saveLocal(data);
    return { imported: true, duplicate: false, type: bundle.type };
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
