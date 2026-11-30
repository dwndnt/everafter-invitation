import { getInvitations, saveInvitationDraft, clearInvitationDraft } from "./config-store.js";
import { isValidInvitation } from "./data.js";
import { renderAdmin, renderInvitation, escapeHtml } from "./components.js";
import { applyTheme, themes } from "./themes.js";
import { invitationService } from "./services.js";

const app = document.querySelector("#app");
const params = new URLSearchParams(window.location.search);
const inviteId = params.get("invite") || window.location.pathname.split("/").filter(Boolean).pop() || "amara-rizky";
let invitations;
let invite;
let toastTimer;

function showMessage(title, message) {
  app.innerHTML = `<main class="not-found"><span class="eyebrow">EVERAFTER INVITATION STUDIO</span><h1>${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p></main>`;
}

function showToast(message) {
  const toast = document.querySelector(".toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("toast-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("toast-visible"), 3600);
}

function startCountdown() {
  const target = new Date(document.querySelector(".countdown-section")?.dataset.weddingDate || "").getTime();
  if (!Number.isFinite(target)) return;
  const update = () => {
    const secondsLeft = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const values = {
      days: Math.floor(secondsLeft / 86400),
      hours: Math.floor(secondsLeft / 3600) % 24,
      minutes: Math.floor(secondsLeft / 60) % 60,
      seconds: secondsLeft % 60
    };
    Object.entries(values).forEach(([unit, value]) => {
      const element = document.querySelector(`[data-time="${unit}"]`);
      if (element) element.textContent = String(value).padStart(2, "0");
    });
  };
  update();
  window.setInterval(update, 1000);
}

async function renderGuestbook() {
  const container = document.querySelector("#guestbook-messages");
  if (!container) return;
  const localMessages = await invitationService.getPublicMessages(invite.id);
  if (!Array.isArray(localMessages)) throw new Error("Pesan buku tamu tidak dapat dimuat.");
  const messages = [...(invite.publishedMessages || []), ...localMessages];
  const seen = new Set();
  const publicMessages = messages.filter((message) => {
    const key = message.id || `${message.name}:${message.message}:${message.createdAt || ""}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  container.innerHTML = publicMessages.map((message) => `<article class="guest-note"><span class="guest-note-mark">“</span><p>${escapeHtml(message.message)}</p><span>— ${escapeHtml(message.name)}</span></article>`).join("");
}

function setFormMessage(form, message, isError = false) {
  const feedback = form.querySelector(".form-feedback");
  if (!feedback) return;
  feedback.textContent = message;
  feedback.classList.toggle("form-error", isError);
}

function downloadJson(filename, value) {
  const blob = new Blob([`${JSON.stringify(value, null, 2)}\n`], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function setupSubmissionDownload(form, type) {
  let latestSubmission;
  const button = form.querySelector("[data-download-response]");
  button?.addEventListener("click", () => {
    if (!latestSubmission) return;
    downloadJson(`${invite.id}-${type}.json`, {
      format: "everafter-submission-v1",
      invitationId: invite.id,
      type,
      submission: latestSubmission
    });
  });
  return (submission) => {
    latestSubmission = submission;
    if (button) button.hidden = false;
  };
}

function updateMusicButton(button, playing) {
  if (!button) return;
  button.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
  button.classList.toggle("is-playing", playing);
}

async function playBackgroundMusic() {
  const audio = document.querySelector("#background-music");
  if (!audio || !audio.paused) return;
  try {
    await audio.play();
    updateMusicButton(document.querySelector(".music-toggle"), true);
  } catch (error) {
    console.error("Could not start background music after invitation opened.", error);
    showToast("Browser tidak mengizinkan musik otomatis. Tekan tombol Musik untuk mencoba lagi.");
  }
}

function setupInvitation() {
  document.querySelector(".open-invitation")?.addEventListener("click", () => {
    document.body.classList.add("invitation-open");
    document.querySelector("#top")?.scrollIntoView({ behavior: "smooth" });
    playBackgroundMusic();
  });

  if (document.querySelector(".countdown-section")) startCountdown();

  const rsvpForm = document.querySelector("#rsvp-form");
  const offerRsvpDownload = rsvpForm ? setupSubmissionDownload(rsvpForm, "rsvp") : () => {};
  rsvpForm?.addEventListener("change", (event) => {
    if (event.target.name !== "attendance") return;
    const party = rsvpForm.elements.party;
    party.disabled = event.target.value !== "Attending";
    if (party.disabled) party.value = "1";
  });
  rsvpForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!rsvpForm.reportValidity()) return;
    const formData = new FormData(rsvpForm);
    const payload = {
      name: String(formData.get("name")).trim(),
      attendance: formData.get("attendance"),
      party: formData.get("attendance") === "Attending" ? Number(formData.get("party")) : 0,
      message: String(formData.get("message") || "").trim()
    };
    const submit = rsvpForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    setFormMessage(rsvpForm, "Menyimpan RSVP di perangkat ini…");
    try {
      const result = await invitationService.submitRsvp(invite.id, payload);
      offerRsvpDownload(result.submission);
      setFormMessage(rsvpForm, "RSVP tersimpan di perangkat ini. Situs statis belum mengirimkannya ke admin; unduh jawaban untuk dikirim ke pasangan.");
      rsvpForm.reset();
      rsvpForm.elements.party.disabled = false;
      showToast("RSVP tersimpan lokal. Unduh file agar dapat diimpor admin.");
    } catch (error) {
      setFormMessage(rsvpForm, error.message || "RSVP tidak dapat disimpan.", true);
    } finally {
      submit.disabled = false;
    }
  });

  const guestbookForm = document.querySelector("#guestbook-form");
  const offerMessageDownload = guestbookForm ? setupSubmissionDownload(guestbookForm, "message") : () => {};
  guestbookForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!guestbookForm.reportValidity()) return;
    const formData = new FormData(guestbookForm);
    const payload = { name: String(formData.get("name")).trim(), message: String(formData.get("message")).trim() };
    const submit = guestbookForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    setFormMessage(guestbookForm, "Menyimpan ucapan di perangkat ini…");
    try {
      const result = await invitationService.submitMessage(invite.id, payload);
      offerMessageDownload(result.submission);
      setFormMessage(guestbookForm, "Ucapan tersimpan di perangkat ini dan menunggu persetujuan. Unduh file, lalu kirim ke pasangan agar admin dapat menyetujuinya.");
      guestbookForm.reset();
      await renderGuestbook();
    } catch (error) {
      setFormMessage(guestbookForm, error.message || "Pesan tidak dapat disimpan.", true);
    } finally {
      submit.disabled = false;
    }
  });
  renderGuestbook().catch((error) => {
    console.error("Could not refresh guestbook messages.", error);
    showToast(error.message || "Pesan buku tamu tidak dapat dimuat.");
  });

  document.querySelectorAll("[data-lightbox]").forEach((button) => {
    button.addEventListener("click", () => {
      const dialog = document.querySelector("#lightbox");
      dialog.querySelector("img").src = button.dataset.lightbox;
      dialog.showModal();
    });
  });
  const lightbox = document.querySelector("#lightbox");
  lightbox?.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  document.querySelectorAll(".copy-account").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        showToast("Nomor rekening berhasil disalin.");
      } catch (error) {
        console.error("Clipboard access failed.", error);
        showToast("Nomor rekening tidak dapat disalin. Silakan salin secara manual.");
      }
    });
  });

  const music = document.querySelector("#background-music");
  const musicButton = document.querySelector(".music-toggle");
  musicButton?.addEventListener("click", async () => {
    if (music.paused) {
      await playBackgroundMusic();
    } else {
      music.pause();
      updateMusicButton(musicButton, false);
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".section-heading, .profile-card, .event-card, .story-item, .gallery-item, .gift-card").forEach((element) => observer.observe(element));
}

function safeCsvCell(value) {
  const text = String(value ?? "").replace(/^[=+\-@]/, "'$&");
  return `"${text.replace(/"/g, '""')}"`;
}

async function exportCsv() {
  const data = await invitationService.getAdminData(invite.id);
  const rows = [["Nama", "Respons", "Jumlah tamu", "Pesan", "Waktu"]];
  data.rsvps.forEach((entry) => rows.push([entry.name, entry.attendance, entry.party, entry.message, entry.createdAt]));
  data.messages.forEach((entry) => rows.push([entry.name, entry.approved ? "Dipublikasikan" : "Menunggu persetujuan", "", entry.message, entry.createdAt]));
  const blob = new Blob([rows.map((row) => row.map(safeCsvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${invite.id}-respons-tamu.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function createAccountRow(index, account = {}) {
  return `<div class="bank-account-row" data-account-row="${index}">
    <label>Bank<input data-account-field="bank" value="${escapeHtml(account.bank || "")}" maxlength="60" required></label>
    <label>Nomor rekening<input data-account-field="account" value="${escapeHtml(account.account || "")}" maxlength="40" required></label>
    <label>Nama penerima<input data-account-field="recipient" value="${escapeHtml(account.recipient || "")}" maxlength="100" required></label>
    <button type="button" class="remove-account" data-remove-account="${index}" aria-label="Hapus rekening ${index + 1}">Hapus</button>
  </div>`;
}

function parseEditor(textarea, field) {
  try {
    return JSON.parse(textarea.value);
  } catch (error) {
    throw new Error(`Format JSON pada bagian "${field}" belum valid.`);
  }
}

function buildEditedInvitations(invitationSet, currentInvite, selectedTheme) {
  const clone = JSON.parse(JSON.stringify(invitationSet));
  const couple = parseEditor(document.querySelector('[data-config="couple"]'), "Profil pasangan");
  const invitationCopy = parseEditor(document.querySelector('[data-config="invitation-copy"]'), "Tanggal dan teks undangan");
  const events = parseEditor(document.querySelector('[data-config="events"]'), "Jadwal acara");
  const story = parseEditor(document.querySelector('[data-config="story"]'), "Love story");
  const gallery = parseEditor(document.querySelector('[data-config="gallery"]'), "Galeri foto");
  const media = parseEditor(document.querySelector('[data-config="media"]'), "Video dan musik");
  const giftDetails = parseEditor(document.querySelector('[data-config="gift-details"]'), "Alamat dan QRIS");
  const accounts = [...document.querySelectorAll("[data-account-row]")].map((row) => ({
    bank: row.querySelector('[data-account-field="bank"]').value.trim(),
    account: row.querySelector('[data-account-field="account"]').value.trim(),
    recipient: row.querySelector('[data-account-field="recipient"]').value.trim()
  }));
  const features = { ...currentInvite.features };
  document.querySelectorAll("[data-feature]").forEach((checkbox) => {
    features[checkbox.dataset.feature] = checkbox.checked;
  });

  const updated = {
    ...currentInvite,
    ...invitationCopy,
    theme: selectedTheme,
    couple,
    events,
    story,
    gallery,
    ...media,
    gifts: { ...currentInvite.gifts, ...giftDetails, accounts },
    features
  };
  if (!Array.isArray(updated.events) || updated.events.length < 1) {
    throw new Error("Tambahkan setidaknya satu acara agar detail lokasi dapat ditampilkan.");
  }
  if (!isValidInvitation(updated, currentInvite.id)) {
    throw new Error("Periksa kembali struktur konten dan pastikan semua bagian berbentuk JSON yang benar.");
  }
  clone[currentInvite.id] = updated;
  return clone;
}

function showConfigFeedback(message, isError = false) {
  const feedback = document.querySelector(".config-feedback");
  if (!feedback) return;
  feedback.textContent = message;
  feedback.classList.toggle("form-error", isError);
}

function setupAdmin(invitationSet, currentInvite) {
  let selectedTheme = currentInvite.theme;
  const textareaFor = (key) => document.querySelector(`[data-config="${key}"]`);
  const accountList = document.querySelector(".bank-account-list");
  const saveDraft = () => {
    const updatedSet = buildEditedInvitations(invitationSet, currentInvite, selectedTheme);
    saveInvitationDraft(updatedSet);
    return updatedSet;
  };

  document.querySelector("[data-invitation-select]")?.addEventListener("change", (event) => {
    window.location.href = `?invite=${encodeURIComponent(event.target.value)}&admin=1`;
  });

  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedTheme = button.dataset.themeChoice;
      applyTheme(selectedTheme);
      document.querySelectorAll("[data-theme-choice]").forEach((card) => {
        card.setAttribute("aria-pressed", String(card === button));
      });
      showConfigFeedback(`${themes[selectedTheme].label} dipilih. Tekan Simpan draf untuk menyimpan pratinjau.`);
    });
  });

  document.querySelector("[data-add-account]")?.addEventListener("click", () => {
    const index = accountList.querySelectorAll("[data-account-row]").length;
    accountList.insertAdjacentHTML("beforeend", createAccountRow(index));
  });
  accountList?.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-account]");
    if (removeButton) removeButton.closest("[data-account-row]").remove();
  });

  document.querySelector("[data-save-config]")?.addEventListener("click", () => {
    try {
      const updatedSet = saveDraft();
      showConfigFeedback("Draf tersimpan di browser ini. Buka pratinjau undangan untuk melihat perubahan.");
      window.setTimeout(() => {
        invitations = updatedSet;
        window.location.reload();
      }, 900);
    } catch (error) {
      showConfigFeedback(error.message || "Konfigurasi tidak dapat disimpan.", true);
    }
  });

  document.querySelector("[data-download-config]")?.addEventListener("click", async () => {
    try {
      const updatedSet = saveDraft();
      const submissions = await invitationService.getAdminData(currentInvite.id);
      const publishedMessages = new Map(
        (updatedSet[currentInvite.id].publishedMessages || []).map((message) => [message.id, message])
      );
      submissions.messages.filter((message) => message.approved).forEach((message) => {
        publishedMessages.set(message.id, {
          id: message.id,
          name: message.name,
          message: message.message,
          createdAt: message.createdAt
        });
      });
      updatedSet[currentInvite.id].publishedMessages = [...publishedMessages.values()];
      saveInvitationDraft(updatedSet);
      downloadJson("invitations.json", updatedSet);
      showConfigFeedback(`invitations.json diunduh dengan ${publishedMessages.size} ucapan disetujui. Commit berkas ke folder data/ agar ucapan tampil untuk semua tamu.`);
    } catch (error) {
      showConfigFeedback(error.message || "Konfigurasi tidak dapat diekspor.", true);
    }
  });

  document.querySelector("[data-import-submissions]")?.addEventListener("change", async (event) => {
    const files = [...event.target.files];
    if (!files.length) return;
    let imported = 0;
    let duplicates = 0;
    const failures = [];
    for (const file of files) {
      try {
        const bundle = JSON.parse(await file.text());
        const result = await invitationService.importSubmission(currentInvite.id, bundle);
        if (result.imported) imported += 1;
        if (result.duplicate) duplicates += 1;
      } catch (error) {
        console.error(`Could not import guest response file "${file.name}".`, error);
        failures.push(file.name);
      }
    }
    event.target.value = "";
    const resultMessage = `${imported} jawaban diimpor${duplicates ? `, ${duplicates} duplikat dilewati` : ""}${failures.length ? `, ${failures.length} berkas gagal` : ""}.`;
    showToast(failures.length ? `${resultMessage} Periksa format dan ID undangan pada berkas yang gagal.` : resultMessage);
    window.setTimeout(() => window.location.reload(), 1200);
  });

  document.querySelector("[data-import-config]")?.addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      const imported = JSON.parse(await file.text());
      const entries = Object.entries(imported || {});
      if (!entries.length || entries.some(([id, value]) => !isValidInvitation(value, id))) {
        throw new Error("Berkas harus berisi konfigurasi invitations.json yang valid.");
      }
      if (!imported[currentInvite.id]) throw new Error(`Berkas tidak berisi undangan "${currentInvite.id}".`);
      saveInvitationDraft(imported);
      showConfigFeedback("Konfigurasi diimpor. Memuat ulang pratinjau…");
      window.setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      showConfigFeedback(error.message || "Berkas tidak dapat diimpor.", true);
    } finally {
      event.target.value = "";
    }
  });

  document.querySelector("[data-clear-draft]")?.addEventListener("click", () => {
    clearInvitationDraft();
    window.location.reload();
  });

  document.querySelector("[data-new-invitation]")?.addEventListener("click", () => {
    try {
      const newId = `undangan-${Date.now().toString(36)}`;
      const copy = JSON.parse(JSON.stringify(currentInvite));
      copy.id = newId;
      copy.couple = {
        ...copy.couple,
        first: "Nama",
        second: "Pasangan",
        fullFirst: "",
        fullSecond: "",
        parentsFirst: "",
        parentsSecond: ""
      };
      copy.gifts.accounts = [];
      copy.gifts.address = "";
      invitationSet[newId] = copy;
      saveInvitationDraft(invitationSet);
      window.location.href = `?invite=${encodeURIComponent(newId)}&admin=1`;
    } catch (error) {
      showConfigFeedback(error.message || "Undangan baru tidak dapat dibuat.", true);
    }
  });

  document.querySelectorAll("[data-approve]").forEach((button) => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        await invitationService.setMessageApproval(currentInvite.id, button.dataset.approve, true);
        window.location.reload();
      } catch (error) {
        button.disabled = false;
        showToast(error.message || "Pesan tidak dapat disetujui.");
      }
    });
  });
  document.querySelector("[data-export-csv]")?.addEventListener("click", () => {
    exportCsv().catch((error) => {
      console.error("Could not export guest responses.", error);
      showToast(error.message || "Respons tamu tidak dapat diekspor.");
    });
  });
}

async function start() {
  try {
    invitations = await getInvitations();
    invite = invitations[inviteId];
    if (!invite) {
      showMessage("Undangan tidak ditemukan.", "Periksa kembali tautan undangan.");
      return;
    }
    document.title = `${invite.couple.first} & ${invite.couple.second} — Wedding invitation`;

    const selectedTheme = themes[params.get("theme")] ? params.get("theme") : invite.theme;
    if (params.get("admin") === "1") {
      applyTheme(invite.theme);
      const data = await invitationService.getAdminData(invite.id);
      app.innerHTML = renderAdmin(invite, data, invitations);
      setupAdmin(invitations, invite);
      return;
    }

    applyTheme(selectedTheme);
    const renderedInvite = { ...invite, theme: selectedTheme };
    const guestName = params.get("to") || "";
    app.innerHTML = renderInvitation(renderedInvite, guestName);
    setupInvitation();
  } catch (error) {
    console.error("Could not initialize the invitation.", error);
    showMessage("Undangan tidak dapat dimuat.", error.message || "Periksa berkas konfigurasi, lalu coba lagi.");
  }
}

start();
