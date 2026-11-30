import { themes } from "./themes.js";

export function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

const imageUrl = (id, width = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

function galleryImageUrl(value, width) {
  if (/^photo-[a-zA-Z0-9-]+$/.test(value)) return imageUrl(value, width);
  try {
    const url = new URL(value, window.location.href);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch (error) {
    console.error("Invalid gallery image URL in invitation configuration.", error);
  }
  return "";
}

function sectionHeading(kicker, title, copy = "") {
  return `<div class="section-heading"><span class="eyebrow">${kicker}</span><h2>${title}</h2>${copy ? `<p>${copy}</p>` : ""}</div>`;
}

export function renderInvitation(invite, guestName = "") {
  const { couple, features } = invite;
  const mapQuery = encodeURIComponent(`${invite.events[0].venue}, ${invite.events[0].address}`);
  const personalized = guestName ? `Dear ${escapeHtml(guestName)},` : "To our beloved family & friends,";
  const story = invite.story.map((item, index) => `
    <article class="story-item"><span class="story-index">0${index + 1}</span><div><h3>${escapeHtml(item.date)}</h3><p>${escapeHtml(item.text)}</p></div></article>`).join("");
  const events = invite.events.map((event, index) => `
    <article class="event-card"><span class="event-number">0${index + 1}</span><span class="eyebrow">${escapeHtml(event.name)}</span><h3>${escapeHtml(event.time)}</h3><p>${escapeHtml(event.date)}</p><div class="event-place"><strong>${escapeHtml(event.venue)}</strong><span>${escapeHtml(event.address)}</span></div></article>`).join("");
  const gallery = invite.gallery.map((photo, index) => {
    const image = galleryImageUrl(photo, 720);
    const lightboxImage = galleryImageUrl(photo, 1800);
    return `<button class="gallery-item gallery-item-${index + 1}" type="button" data-lightbox="${escapeHtml(lightboxImage)}" aria-label="View wedding photograph ${index + 1}"><img src="${escapeHtml(image)}" alt="${escapeHtml(couple.first)} and ${escapeHtml(couple.second)}, photograph ${index + 1}" loading="lazy"></button>`;
  }).join("");
  const giftAccounts = (invite.gifts.accounts || []).map((account) => `
    <div class="gift-card"><span class="eyebrow">${escapeHtml(account.bank)}</span><div class="gift-account">${escapeHtml(account.account)}</div><span class="gift-recipient">a.n. ${escapeHtml(account.recipient)}</span><button class="copy-account" type="button" data-copy="${escapeHtml(account.account)}">Salin nomor rekening <span>▢</span></button></div>`).join("");
  const component = (enabled, markup) => enabled ? markup : "";
  const nav = [
    features.timeline && '<a href="#story">Our story</a>',
    '<a href="#details">The day</a>',
    features.gallery && '<a href="#gallery">Gallery</a>',
    features.rsvp && '<a href="#rsvp">RSVP</a>'
  ].filter(Boolean).join("");
  const liveStream = features.stream && invite.liveStream
    ? `<section class="stream-section"><span class="eyebrow">CELEBRATE FROM ANYWHERE</span><h2>Join us live</h2><p>We'd love to have you with us, wherever you are.</p><a class="button button-dark" href="${escapeHtml(invite.liveStream)}" target="_blank" rel="noopener noreferrer">Watch the live stream ↗</a></section>`
    : "";
  const qris = features.gifts && invite.gifts.qrisImage
    ? `<div class="qris-card"><span class="eyebrow">OR SCAN TO SEND A GIFT</span><img src="${escapeHtml(invite.gifts.qrisImage)}" alt="QR code for wedding gifts" loading="lazy"></div>`
    : "";
  const cover = `
    <div class="cover-screen" id="cover">
      <img class="cover-photo" src="${escapeHtml(couple.coverPhoto)}" alt="" fetchpriority="high">
      <div class="cover-shade"></div>
      <div class="cover-content">
        <span class="cover-kicker">${escapeHtml(invite.coverKicker || "A celebration of love")}</span>
        <div class="cover-monogram">${escapeHtml(couple.first[0])}<i>&</i>${escapeHtml(couple.second[0])}</div>
        <p class="cover-invite">${escapeHtml(invite.coverInvitation || "Together with our families, we invite you to celebrate")}</p>
        <h1>${escapeHtml(couple.first)} <i>&</i> ${escapeHtml(couple.second)}</h1>
        <span class="cover-date">${escapeHtml(invite.dateLabel)}</span>
        <p class="cover-guest">${personalized}</p>
        <button class="button button-light open-invitation" type="button">Open invitation <span aria-hidden="true">↗</span></button>
        <span class="cover-bottom">PLEASE JOIN US FOR OUR WEDDING</span>
      </div>
    </div>`;

  return `${cover}
    <header class="site-header">
      <a href="#top" class="wordmark" aria-label="Everafter home"><span>everafter</span><i>invitation studio</i></a>
      <nav class="site-nav" aria-label="Invitation sections">${nav}</nav>
      ${features.music ? '<button class="icon-button music-toggle" type="button" aria-label="Play background music" title="Play background music"><span class="music-icon">♫</span><span class="music-label">Music</span></button>' : ""}
    </header>
    <main id="top">
      <section class="hero-section">
        <div class="hero-image-wrap"><img class="hero-image" src="${escapeHtml(couple.heroPhoto)}" alt="${escapeHtml(couple.first)} and ${escapeHtml(couple.second)} celebrating" loading="lazy"><div class="hero-image-caption"><span>${escapeHtml(invite.locationLabel || "")}</span><span>${escapeHtml(invite.dateShort || "")}</span></div></div>
        <div class="hero-copy"><span class="eyebrow">${escapeHtml(invite.greeting)}</span><h1>${escapeHtml(couple.first)} <i>&</i><br>${escapeHtml(couple.second)}</h1><p>${escapeHtml(invite.intro)}</p><a class="text-link" href="#welcome">Scroll to explore <span>↓</span></a><span class="hero-side-note">A NEW CHAPTER<br>BEGINS HERE</span></div>
        <span class="hero-index">01 <span>—</span> 08</span>
      </section>
      <section class="welcome-section section-pad" id="welcome">
        <span class="welcome-mark">${escapeHtml(couple.first[0])}<i>&</i>${escapeHtml(couple.second[0])}</span>
        ${sectionHeading("A NOTE FROM THE COUPLE", personalized, invite.message)}
        <span class="welcome-signature">${escapeHtml(couple.first)} & ${escapeHtml(couple.second)}</span>
      </section>
      <section class="couple-section section-pad" id="couple">
        ${sectionHeading("THE PEOPLE BEHIND THE STORY", "Made for each other")}
        <div class="couple-grid">
          <article class="profile-card profile-first"><div class="profile-image"><img src="${escapeHtml(couple.photoFirst)}" alt="${escapeHtml(couple.fullFirst)}" loading="lazy"><span class="profile-number">01</span></div><span class="eyebrow">THE BRIDE</span><h3>${escapeHtml(couple.fullFirst)}</h3><p>${escapeHtml(couple.parentsFirst)}</p><a class="social-link" href="#rsvp" aria-label="Send your wishes to the bride">♡</a></article>
          <div class="couple-ampersand" aria-hidden="true">&</div>
          <article class="profile-card profile-second"><div class="profile-image"><img src="${escapeHtml(couple.photoSecond)}" alt="${escapeHtml(couple.fullSecond)}" loading="lazy"><span class="profile-number">02</span></div><span class="eyebrow">THE GROOM</span><h3>${escapeHtml(couple.fullSecond)}</h3><p>${escapeHtml(couple.parentsSecond)}</p><a class="social-link" href="#rsvp" aria-label="Send your wishes to the groom">♡</a></article>
        </div>
      </section>
      ${component(features.timeline, `<section class="story-section section-pad" id="story"><div class="story-photo"><img src="${escapeHtml(couple.heroPhoto)}" alt="A quiet moment from the couple's journey" loading="lazy"><span class="photo-stamp">THE BEGINNING<br>OF ALWAYS</span></div><div class="story-copy">${sectionHeading("A FEW CHAPTERS", "Our story", "Every love story is beautiful. We're so grateful you get to be part of ours.")}<div class="story-list">${story}</div></div></section>`)}
      <section class="countdown-section" data-wedding-date="${escapeHtml(invite.date)}">
        <div class="countdown-backdrop"></div><div class="countdown-content"><span class="eyebrow">THE DAY WE'VE BEEN DREAMING OF</span><h2>Until forever begins</h2><div class="countdown" aria-label="Countdown to the wedding"><div><strong data-time="days">—</strong><span>DAYS</span></div><i>:</i><div><strong data-time="hours">—</strong><span>HOURS</span></div><i>:</i><div><strong data-time="minutes">—</strong><span>MINUTES</span></div><i>:</i><div><strong data-time="seconds">—</strong><span>SECONDS</span></div></div><span class="countdown-date">${escapeHtml(invite.dateLabel)}</span></div>
      </section>
      <section class="details-section section-pad" id="details">
        ${sectionHeading("SAVE THE DATE", "Join us for the day")}
        <div class="event-grid">${events}</div>
        <div class="details-footer"><span class="dress-code"><span class="eyebrow">DRESS CODE</span><strong>${escapeHtml(invite.dressCode)}</strong></span><a class="button button-dark" href="https://www.google.com/maps/search/?api=1&query=${mapQuery}" target="_blank" rel="noopener noreferrer">Get directions <span>↗</span></a></div>
      </section>
      ${component(features.gallery, `<section class="gallery-section section-pad" id="gallery">${sectionHeading("LITTLE MOMENTS, BIG LOVE", "A glimpse of us", "A few favourite frames from this season of our lives.")}<div class="gallery-grid">${gallery}</div></section>`)}
      ${component(features.video, `<section class="film-section"><div class="film-copy"><span class="eyebrow">A LITTLE FILM</span><h2>Our story,<br><i>in motion.</i></h2><p>A keepsake for the days we'll want to remember.</p></div><div class="film-frame"><iframe src="${escapeHtml(invite.video)}" title="A film about Amara and Rizky" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div></section>`)}
      ${liveStream}
      <section class="rsvp-section section-pad" id="rsvp">
        <div class="rsvp-copy">${sectionHeading("KINDLY REPLY", "Will you join us?", `Your presence would mean the world. Please let us know by ${escapeHtml(invite.rsvpDeadline || "")}.`)}<span class="rsvp-deadline">REPLY BY ${escapeHtml(invite.rsvpDeadlineLabel || "")}</span></div>
        ${component(features.rsvp, `<form class="rsvp-form" id="rsvp-form"><label>Your name<input name="name" autocomplete="name" required maxlength="80" placeholder="Full name"></label><label>Will you be joining us?<select name="attendance" required><option value="" disabled selected>Select your response</option><option value="Attending">Joyfully accepts</option><option value="Not attending">Regretfully declines</option></select></label><label class="attendee-field">Number of guests<select name="party" required><option value="1">1 guest</option><option value="2">2 guests</option></select></label><label>A note for the couple <span class="optional">(optional)</span><textarea name="message" rows="3" maxlength="400" placeholder="Share a wish or a memory"></textarea></label><button class="button button-dark" type="submit">Send your RSVP <span>↗</span></button><p class="form-feedback" aria-live="polite"></p><button class="response-download" type="button" data-download-response hidden>Unduh jawaban untuk dikirim ke pasangan</button><span class="form-privacy">Jawaban tersimpan di perangkat ini. Unduh dan kirimkan ke pasangan agar dapat dibaca admin.</span></form>`)}
      </section>
      ${component(features.guestbook, `<section class="guestbook-section section-pad" id="guestbook"><div>${sectionHeading("LEAVE A LITTLE LOVE", "A note for us", "Share a wish, a prayer, or a favourite memory.")}</div><form class="guestbook-form" id="guestbook-form"><label>Your name<input name="name" autocomplete="name" required maxlength="80" placeholder="Full name"></label><label>Your message<textarea name="message" rows="3" required maxlength="400" placeholder="Write from the heart"></textarea></label><button class="button button-outline" type="submit">Leave a note <span>↗</span></button><p class="form-feedback" aria-live="polite"></p><button class="response-download" type="button" data-download-response hidden>Unduh ucapan untuk dikirim ke pasangan</button></form><div class="guestbook-messages" id="guestbook-messages"></div></section>`)}
      ${component(features.gifts, `<section class="gift-section section-pad" id="gifts"><span class="gift-flower" aria-hidden="true">✳</span>${sectionHeading("A THOUGHTFUL GESTURE", "Your presence is our present", "Having you with us is the greatest gift. If you wish to honour us with something more, a contribution to our next chapter would be warmly appreciated.")}<div class="gift-account-grid">${giftAccounts}</div>${qris}<p class="gift-address"><span class="eyebrow">SENDING A PHYSICAL GIFT?</span><span>${escapeHtml(invite.gifts.address)}</span></p></section>`)}
      <footer class="closing-section"><div class="closing-image"><img src="${escapeHtml(couple.coverPhoto)}" alt="${escapeHtml(couple.first)} and ${escapeHtml(couple.second)} together" loading="lazy"></div><div class="closing-content"><span class="eyebrow">WITH ALL OUR LOVE</span><h2>Thank you for<br><i>being our people.</i></h2><p>${escapeHtml(invite.closingMessage || "")}</p><span class="closing-signature">${escapeHtml(couple.first)} <i>&</i> ${escapeHtml(couple.second)}</span><span class="closing-date">${escapeHtml(invite.dateLabel)}</span><a class="share-link" href="https://wa.me/?text=${encodeURIComponent(`We're getting married! Join ${couple.first} & ${couple.second} on ${invite.dateLabel}.`)}" target="_blank" rel="noopener noreferrer">Share the love on WhatsApp ↗</a></div><div class="footer-line"><span>MADE WITH LOVE</span><a href="#top">BACK TO TOP ↑</a><span>EVERAFTER INVITATION STUDIO</span></div></footer>
      ${features.music ? `<audio id="background-music" src="${escapeHtml(invite.music)}" loop preload="none"></audio>` : ""}
      <dialog class="lightbox" id="lightbox"><button class="lightbox-close" type="button" aria-label="Close image">×</button><img alt="Expanded wedding photograph"></dialog>
      <div class="toast" role="status" aria-live="polite"></div>
    </main>`;
}

export function renderAdmin(invite, submissions, invitations) {
  const guestRows = [...submissions.rsvps, ...submissions.messages]
    .filter((entry) => entry.invitationId === invite.id)
    .sort((left, right) => (right.createdAt || "").localeCompare(left.createdAt || ""));
  const attending = submissions.rsvps.filter((rsvp) => rsvp.attendance === "Attending").length;
  const rows = guestRows.length ? guestRows.map((guest) => {
    const isMessage = typeof guest.attendance !== "string";
    const status = isMessage
      ? (guest.approved ? "Ucapan disetujui" : "Menunggu persetujuan")
      : (guest.attendance === "Attending" ? "Hadir" : "Tidak hadir");
    const action = isMessage && !guest.approved ? `<button class="approve-note" type="button" data-approve="${escapeHtml(guest.id)}">Setujui</button>` : "—";
    return `<tr><td><strong>${escapeHtml(guest.name)}</strong><small>${guest.message ? escapeHtml(guest.message) : "—"}</small></td><td>${escapeHtml(status)}</td><td>${isMessage ? "—" : escapeHtml(String(guest.party))}</td><td>${guest.createdAt ? new Date(guest.createdAt).toLocaleDateString() : "—"}</td><td>${action}</td></tr>`;
  }).join("") : `<tr><td colspan="5" class="empty-state">Belum ada RSVP atau pesan tamu di browser ini.</td></tr>`;
  const featureLabels = { music: "Musik latar", stream: "Tautan live stream", timeline: "Love story", gallery: "Galeri foto", video: "Galeri video", rsvp: "Formulir RSVP", guestbook: "Buku tamu", gifts: "Informasi hadiah" };
  const featureRows = Object.entries(featureLabels).map(([key, label]) => `<label class="feature-row"><span><strong>${label}</strong><small>Tampilkan fitur ini pada undangan</small></span><input type="checkbox" data-feature="${key}" ${invite.features[key] ? "checked" : ""}><i class="toggle-track"></i></label>`).join("");
  const themeCards = Object.entries(themes).map(([key, theme]) => `
    <article class="theme-option">
      <button class="theme-preview-card" type="button" data-theme-choice="${key}" aria-pressed="${invite.theme === key}" data-theme="${key}" style="--mini-paper:${theme.swatches[0]};--mini-ink:${theme.swatches[1]};--mini-accent:${theme.swatches[2]}">
        <span class="mini-cover"><small>UNDANGAN PERNIKAHAN</small><strong>${escapeHtml(invite.couple.first)} <i>&</i> ${escapeHtml(invite.couple.second)}</strong><span>${escapeHtml(invite.dateLabel)}</span></span>
        <span class="mini-swatches"><i></i><i></i><i></i></span><b>${theme.label}</b>
      </button>
      <a href="?invite=${encodeURIComponent(invite.id)}&theme=${key}" target="_blank" rel="noopener noreferrer">Lihat tema ↗</a>
    </article>`).join("");
  const invitationOptions = Object.values(invitations).map((item) => `<option value="${escapeHtml(item.id)}" ${item.id === invite.id ? "selected" : ""}>${escapeHtml(item.couple.first)} & ${escapeHtml(item.couple.second)}</option>`).join("");
  const sectionEditor = (label, key, value, hint = "") => `
    <label class="config-editor-field"><span><strong>${label}</strong>${hint ? `<small>${hint}</small>` : ""}</span>
      <textarea data-config="${key}" rows="${Array.isArray(value) ? 8 : 5}" spellcheck="false">${escapeHtml(JSON.stringify(value, null, 2))}</textarea>
    </label>`;
  const accounts = (invite.gifts.accounts || []).map((account, index) => `
    <div class="bank-account-row" data-account-row="${index}">
      <label>Bank<input data-account-field="bank" value="${escapeHtml(account.bank)}" maxlength="60" required></label>
      <label>Nomor rekening<input data-account-field="account" value="${escapeHtml(account.account)}" maxlength="40" required></label>
      <label>Nama penerima<input data-account-field="recipient" value="${escapeHtml(account.recipient)}" maxlength="100" required></label>
      <button type="button" class="remove-account" data-remove-account="${index}" aria-label="Hapus rekening ${index + 1}">Hapus</button>
    </div>`).join("");
  return `<div class="admin-shell">
    <aside class="admin-sidebar"><a class="wordmark" href="?invite=${encodeURIComponent(invite.id)}"><span>everafter</span><i>invitation studio</i></a><span class="admin-label">RUANG KERJA</span><nav class="admin-nav-list" aria-label="Navigasi admin"><a class="admin-nav active" href="#overview">◫ &nbsp; Ringkasan</a><a class="admin-nav" href="#guest-list">♧ &nbsp; RSVP & tamu</a><a class="admin-nav" href="#theme-picker">✳ &nbsp; Tema</a><a class="admin-nav" href="#content-editor">✎ &nbsp; Konten undangan</a></nav><div class="sidebar-bottom"><span class="avatar">A&R</span><span><strong>${escapeHtml(invite.couple.first)} & ${escapeHtml(invite.couple.second)}</strong><small>Admin lokal · tanpa database</small></span></div></aside>
    <main class="admin-main">
      <header class="admin-topbar"><span>Undangan <b>/</b> Dashboard</span><div class="admin-top-actions"><select aria-label="Pilih undangan" data-invitation-select>${invitationOptions}</select><button class="subtle-button" type="button" data-new-invitation>+ Undangan baru</button><a class="button button-dark" href="?invite=${encodeURIComponent(invite.id)}" target="_blank" rel="noopener noreferrer">Lihat undangan ↗</a></div></header>
      <div class="admin-content" id="overview">
        <div class="admin-title"><div><span class="eyebrow">PENGELOLAAN UNDANGAN</span><h1>Halo, ${escapeHtml(invite.couple.first)} <span>✳</span></h1><p>Ubah konten, rekening, dan tampilan. Simpan sebagai draf lokal atau ekspor untuk GitHub Pages.</p></div><span class="live-badge"><i></i> Pratinjau statis</span></div>
        <div class="stats-grid"><article class="stat-card"><span>RSVP HADIR</span><strong>${attending}</strong><small>tersimpan di browser ini</small></article><article class="stat-card"><span>TOTAL RSVP</span><strong>${submissions.rsvps.length}</strong><small>tidak tersinkron ke perangkat lain</small></article><article class="stat-card"><span>PESAN BUKU TAMU</span><strong>${submissions.messages.length}</strong><small>menunggu / selesai dimoderasi</small></article><article class="stat-card"><span>JUMLAH REKENING</span><strong>${invite.gifts.accounts.length}</strong><small>bisa menambahkan lebih dari satu</small></article></div>
        <section class="admin-panel guest-panel" id="guest-list"><div class="panel-heading"><div><span class="eyebrow">RESPONS DI PERANGKAT INI</span><h2>RSVP & pesan tamu</h2></div><div class="guest-panel-actions"><label class="subtle-button import-submissions">Impor jawaban<input type="file" accept="application/json,.json" data-import-submissions multiple></label><button class="subtle-button" type="button" data-export-csv>Unduh CSV ↓</button></div></div><p class="guest-data-notice">Jawaban dari ponsel tamu tidak terkirim otomatis. Minta tamu mengunduh file jawaban, lalu impor di sini. RSVP hanya terlihat admin; ucapan baru tampil ke semua tamu setelah disetujui, diekspor, dan dipublikasikan ke GitHub.</p><div class="table-wrap"><table><thead><tr><th>NAMA</th><th>STATUS</th><th>TAMU</th><th>TANGGAL</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></section>
        <section class="admin-panel theme-panel" id="theme-picker"><div class="panel-heading"><div><span class="eyebrow">12 GAYA VISUAL</span><h2>Pilih tema undangan</h2><p>Pilih kartu untuk mengubah tema, atau buka pratinjau penuh tiap tema.</p></div></div><div class="theme-preview-grid">${themeCards}</div></section>
        <section class="admin-panel config-panel" id="content-editor"><div class="panel-heading"><div><span class="eyebrow">KONTEN & KOMPONEN</span><h2>Editor informasi undangan</h2><p>Edit tiap bagian dalam format JSON. Nilai ini menjadi konfigurasi publik setelah berkas diekspor dan di-commit ke GitHub.</p></div></div>
          <div class="config-notice">Tidak ada database atau server admin. Simpan draf untuk pratinjau di browser ini. Agar perubahan terlihat oleh semua tamu, unduh <code>invitations.json</code> lalu unggah/commit ke folder <code>data/</code> di repositori GitHub.</div>
          <div class="quick-edit-grid">
            ${sectionEditor("Profil pasangan", "couple", invite.couple, "Nama, orang tua, foto, dan foto sampul.")}
            ${sectionEditor("Tanggal & teks undangan", "invitation-copy", { date: invite.date, dateLabel: invite.dateLabel, dateShort: invite.dateShort, locationLabel: invite.locationLabel, rsvpDeadline: invite.rsvpDeadline, rsvpDeadlineLabel: invite.rsvpDeadlineLabel, greeting: invite.greeting, intro: invite.intro, coverKicker: invite.coverKicker, coverInvitation: invite.coverInvitation, dressCode: invite.dressCode, message: invite.message, closingMessage: invite.closingMessage })}
            ${sectionEditor("Jadwal & lokasi acara", "events", invite.events, "Daftar acara dapat berisi akad, resepsi, dan acara tambahan.")}
            ${sectionEditor("Love story", "story", invite.story)}
            ${sectionEditor("Foto galeri", "gallery", invite.gallery, "Daftar ID foto Unsplash atau URL gambar.")}
            ${sectionEditor("Video & musik", "media", { video: invite.video, music: invite.music, liveStream: invite.liveStream }, "Musik latar awal: aset piano orisinal lokal.")}
            ${sectionEditor("Alamat & QRIS", "gift-details", { address: invite.gifts.address, qrisImage: invite.gifts.qrisImage || "" })}
          </div>
          <div class="account-editor"><div class="account-editor-heading"><div><span class="eyebrow">TRANSFER BANK</span><h3>Rekening hadiah</h3></div><button class="subtle-button" type="button" data-add-account>+ Tambah rekening</button></div><div class="bank-account-list">${accounts}</div></div>
          <div class="feature-editor"><div><span class="eyebrow">KOMPONEN OPSIONAL</span><h3>Atur bagian yang ditampilkan</h3></div><div class="feature-list">${featureRows}</div></div>
          <div class="config-actions"><button class="button button-dark" type="button" data-save-config>Simpan draf & pratinjau</button><button class="button button-outline" type="button" data-download-config>Ekspor invitations.json</button><label class="button button-outline import-config">Impor JSON<input type="file" accept="application/json,.json" data-import-config></label><button class="text-button" type="button" data-clear-draft>Hapus draf lokal</button></div><p class="config-feedback" role="status" aria-live="polite"></p>
        </section>
        <section class="admin-panel data-panel"><div class="panel-heading"><div><span class="eyebrow">PENGELOLAAN FILE STATIS</span><h2>Ekspor untuk GitHub Pages</h2><p>GitHub Pages hanya menyajikan file statis. File JSON yang diekspor adalah sumber data undangan; ubah melalui GitHub dan commit agar seluruh tamu menerima versi terbaru.</p></div></div><ol class="publish-steps"><li>Tekan <strong>Ekspor invitations.json</strong>.</li><li>Di GitHub, buka folder <code>data/</code> lalu unggah file tersebut untuk menggantikan konfigurasi lama.</li><li>Commit perubahan dan tunggu GitHub Pages selesai memperbarui situs.</li></ol></section>
        <div class="admin-footer"><span>EVERAFTER · TANPA DATABASE</span><a href="?invite=${encodeURIComponent(invite.id)}" target="_blank" rel="noopener noreferrer">Pratinjau undangan ↗</a></div>
      </div><div class="toast" role="status" aria-live="polite"></div>
    </main>
  </div>`;
}
