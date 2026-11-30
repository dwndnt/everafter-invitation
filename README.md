# Everafter Invitation Studio

A dependency-free wedding invitation platform for GitHub Pages. Invitation records are static JSON, the admin editor runs in the browser, and all themes/components are client-side. No database or backend service is required to publish invitation content.

## Run locally

Open a terminal in this folder and start a static server:

```powershell
python -m http.server 8000
```

Then open:

- Guest invitation: `http://localhost:8000/?invite=amara-rizky`
- Personalized invitation: `http://localhost:8000/?invite=amara-rizky&to=Nadia%20Putri`
- Admin editor: `http://localhost:8000/?invite=amara-rizky&admin=1`
- Full theme preview: `http://localhost:8000/?invite=amara-rizky&theme=floral`

Keep the terminal open while using the site. Stop the server with Ctrl+C. Do not open `index.html` directly from the file system; browser modules need an HTTP server.

## Edit and publish without a database

1. Open the admin editor and choose an invitation.
2. Select one of the twelve visual themes. Use **Lihat tema** to open a full-page preview of that theme.
3. Edit the invitation JSON panels. Bank accounts have separate fields; use **Tambah rekening** for multiple accounts. Component toggles control which sections appear.
4. **Simpan draf & pratinjau** saves only to this browser's local storage. It does not update the site for other visitors.
5. To publish changes to everyone, select **Ekspor invitations.json**. In the GitHub repository, replace `data/invitations.json` with the downloaded file and commit the change. GitHub Pages will publish that static configuration. Import/export also works for moving a configuration between browsers.
6. Guests can download a JSON file after sending an RSVP or guestbook note, then send that file to the couple. In Admin, use **Impor jawaban** to add one or more files to this browser; RSVP details appear only in the private-to-this-browser admin view, and guestbook notes wait for approval.
7. After approving notes, export `invitations.json` and commit it to `data/` to publish those approved notes to every visitor. Approval in the admin browser alone does not update the public site.

The admin page is a public static page, not a secure login system. Do not put private information in its configuration. Bank transfer details are visible to anyone visiting the invitation.

## What persists without a backend

- Invitation content and themes persist for all visitors only after `data/invitations.json` is committed to GitHub.
- RSVP entries and guestbook notes are stored in the current browser's local storage. They are **not automatically sent to the couple** or shared with other devices. Guests must send their downloaded response file to the couple, who can import it in Admin.
- Guestbook moderation and CSV export work on entries imported into that browser. Approved public notes reach all guests only after exporting and committing the updated invitation JSON.
- A database is not needed for the static invitation itself. To collect responses centrally, an external form service or backend would be required; this project intentionally does not send guest data to a service.

## Music

`assets/romantic-piano.wav` is an original, locally generated romantic piano instrumental. It is not the Bruno Mars recording or a copy of that song. The admin editor's **Video & musik** panel accepts a replacement audio URL or a path to an audio file committed to this repository.

Music starts when the guest presses **Open invitation**. That click is the required user interaction for browsers that block unsolicited autoplay. Guests can pause or resume with the Music control.

## Project structure

- `data/invitations.json` — published invitation content; add another ID-keyed record for another wedding.
- `src/config-store.js` — loads the static configuration and this browser's optional preview draft.
- `src/components.js` — reusable invitation sections, theme previews, and admin interface.
- `src/themes.js` and `styles.css` — twelve palettes and theme-specific presentation.
- `src/services.js` — browser-local RSVP and guestbook storage.
- `src/main.js` — routing, admin editing, music, forms, and invitation behavior.
- `assets/romantic-piano.wav` — original demo music.

## GitHub Pages deployment

Push the project files to a GitHub repository. In **Settings → Pages**, select the `main` branch and `/ (root)`. For a user site, name the repository `username.github.io`; for a project site, use the repository's Pages URL. The invitation URL is `https://username.github.io/?invite=amara-rizky` (or `https://username.github.io/repository/?invite=amara-rizky` for a project site).

Before sharing publicly, replace the sample names, dates, bank details, Unsplash images, and video URL in the admin editor. Verify that every image, audio, and video URL is one you are permitted to publish.
