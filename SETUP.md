# Graduation Invite — Setup Guide

This folder is a complete invitation + RSVP + QR check-in system.

| File | What it is | Who uses it |
|---|---|---|
| `index.html` | The invitation (envelope, details, program, RSVP, QR ticket) | Guests |
| `scan.html` | Door scanner (camera, find by name, walk-ins, offline backup) | Ushers |
| `dashboard.html` | Live count, "Now on" program control, add guests, messages | You / host |
| `config.js` | **All event details — the only file you normally edit** | You |
| `Code.gs` | Backend code you paste into Google Apps Script | Google |
| `api.js`, `styles.css`, `fonts.css`, `lib/`, `fonts/` | Shared code, design, fonts and libraries (no need to touch) | — |

---

## Step 0 — Try it first (Demo mode, 2 minutes)

While `apiUrl` in `config.js` is empty, everything runs in **demo mode**: it all works, but data is only saved in that one browser. Demo staff PIN is **1234**.

To try it on your laptop:
1. Open a terminal in this folder and run: `python -m http.server 8000`
2. Open `http://localhost:8000` → RSVP as a test guest.
3. Open `http://localhost:8000/dashboard.html` (PIN 1234) → you'll see your test guest.
4. Open `http://localhost:8000/scan.html` (PIN 1234) → use **Find by name** to check yourself in.
5. Go back to the invite and refresh → you'll see the **Welcome** card and the ✓ on your ticket.

(The camera only works over `https://` or `localhost`, so use one of those, not a file double-click.)

---

## Step 1 — Create the Google Sheet backend (10 minutes)

1. Go to **sheets.google.com** → create a blank sheet. Name it something like `Veisinia Graduation Guests`.
2. In the sheet: **Extensions → Apps Script**.
3. Delete the code that's there, paste in **everything from `Code.gs`**.
4. At the top, change the PIN: `const STAFF_PIN = "2412";` → your own PIN. Only ushers and you should know it.
5. Click **Save** (💾).
6. In the function dropdown at the top choose **`setup`** → click **Run**.
   - Google will ask for permission → **Review permissions** → choose your account → **Advanced → Go to (project) (unsafe)** → **Allow**. (It says "unsafe" only because it's your own unpublished script.)
   - Back in the sheet you'll now see two tabs: **Guests** and **Settings**.
7. Click **Deploy → New deployment**.
   - Click the ⚙️ next to "Select type" → **Web app**.
   - **Execute as:** Me
   - **Who has access:** **Anyone** (important — guests don't have Google accounts logged in)
   - Click **Deploy** → copy the **Web app URL** (ends in `/exec`).

## Step 2 — Connect the website to the Sheet

Open `config.js` and paste the URL:

```js
apiUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
```

The yellow "Demo mode" badge disappears once this is set.

## Step 3 — Put it online with GitHub Pages (free)

1. On GitHub, create a new **public** repository, e.g. `veisinia-graduation`.
2. **Add file → Upload files** → drag in **everything in this folder** (including the `lib` and `fonts` folders) → Commit.
3. Repo **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main` / `(root)` → Save.
4. After about a minute your links are:
   - Invite (share this one): `https://w-selui.github.io/veisinia-graduation/`
   - Scanner (ushers only): `https://w-selui.github.io/veisinia-graduation/scan.html`
   - Dashboard (you only): `https://w-selui.github.io/veisinia-graduation/dashboard.html`

Don't post the scanner/dashboard links publicly. They're protected by the PIN anyway.

## Step 4 — Test the real thing

1. Open the invite on your phone → RSVP → you get a ticket.
2. Check the Google Sheet → a new row appears.
3. Open the scanner on another phone → PIN → scan your ticket → Check in.
4. The Sheet row now says `TRUE` under Checked In, and the dashboard count goes up.
5. Delete your test rows from the Sheet before sharing the invite.

---

## On the day

- **Ushers:** open `scan.html` before guests arrive, while there's signal. Log in once with the PIN — after that the guest list is saved on the phone.
- **Two ushers** can scan at the same time on two phones.
- **Weak signal?** Keep scanning. Check-ins are saved on the phone (you'll see a yellow "saved on this phone" line) and upload automatically when signal returns.
- **Guest has no phone/ticket:** tap **Find by name**.
- **Didn't RSVP:** tap **+ Walk-in**, type the name and how many people.
- **Same ticket scanned twice:** it shows "Already checked in" — nobody gets counted twice. There's an **Undo** button for mistakes.
- **"Now on" program:** on the dashboard, tap the program item that's happening. Guests who've been checked in see it highlighted on their invite.

## Older relatives without smartphones

On the dashboard → **Add a guest** → type their name and number of people → **Open their ticket** → print it or screenshot it and send it to a family member who'll bring it.

---

## Changing things later

- **Event details / program / colours:** edit `config.js`, upload it again to GitHub.
- **Photo:** add a file named `photo.jpg` to the folder and set `photo: "photo.jpg"` in `config.js`. A square-ish portrait works best.
- **Changed `Code.gs`?** You must redeploy: **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. (The URL stays the same.) If you skip this, Google keeps running the old code.

## Reusing it for another event

1. Copy the whole folder.
2. Edit `config.js` — change `slug` to something new (e.g. `"mele-21st-2027"`), plus names, date, venue, program and colours.
3. Make a **new** Google Sheet and repeat Step 1 (each event gets its own guest list).
4. Upload to a new GitHub repo.

## Troubleshooting

| Problem | Fix |
|---|---|
| RSVP says "Couldn't send" | Check `apiUrl` is the `/exec` URL and the deployment access is **Anyone**. |
| Scanner says "Couldn't open the camera" | Allow camera permission in the browser. Must be opened over `https://`. |
| Changes to `Code.gs` don't work | Redeploy a **New version** (see above). |
| "Wrong PIN" | It must match `STAFF_PIN` in `Code.gs` exactly. |
