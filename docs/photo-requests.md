# Pending items and photo requests

Status on 26 November 2026, updated 19 December 2026: the photos have arrived, several for each placeholder, and are now uploaded on the hidden admin page (section 3). Row IDs (H3, IMG2 and so on) match [content-decisions.md](content-decisions.md).

## 1. What is still pending

### Photos (the only open content)

Until these photos arrive, the pages show an illustration with an orange "PLACEHOLDER IMAGE" badge. **9 badges on 4 live pages** (Careers 6, About 1, Contact 1, Shambhavi 108 1).

| # | What we need | Tracker rows | Owner | Where it shows | Live on the site? |
| --- | --- | --- | --- | --- | --- |
| P1 | Team photo at the Vijayapura office | H3, IMG2 | HR | Careers → Life at Texiri (the large first photo) | **Yes, with a badge** |
| P2 | Five photos of office life | H4, IMG12 | HR | Careers → Life at Texiri gallery | **Yes, 5 badges** |
| P3 | Vijayapura office building | IMG3 | Founder | About → Our story; Contact → Offices | **Yes, 2 badges** |
| P4 | Shambhavi 108 learners at work | IMG11 | Programme lead | Shambhavi 108 page | **Yes, with a badge** |
| P5 | Sharper founder portrait | L1 | Founder | About → Leadership | Yes, current photo accepted for launch (no badge, but soft) |
| P6 | Sharper photo of Santosh S Angadi | L5 (marked Done) | Santosh | About → Leadership | Yes; the supplied photo is 430×537, below the size the layout needs (see section 2) |
| P7 | Photos from the first real CSR event, with consent | CSR1, CSR2, IMG13 | HR / founder | `/about/csr/`, About → CSR band | No: the CSR page stays hidden until a real event is added |

**Launch decision still needed for P1–P4:** if a photo isn't ready in time, either wait for it, remove the image for launch and add it later, or replace it with a final illustration.

### Not photos

| Item | Owner | What to do |
| --- | --- | --- |
| Create the `careers@texiri.com` mailbox (H2) | Founder / IT | Must exist before launch, or CVs sent from the Careers page bounce |

### Housekeeping (no input needed)

- **IMG1** (consultants with a client team): not shown anywhere on the site. Can be dropped.
- **X7** (who supplies each photo, and by when): this file covers it, so the row can be closed.
- **IMG11:** the tracker says it also appears on the Community page. It doesn't; it is only on Shambhavi 108.

## 2. Photo specifications

### How to send photos

- **Send the original file** from the camera or phone, in the highest quality setting. Don't send photos through WhatsApp or as screenshots: they come through shrunk and blurry. Use a shared Google Drive folder, email them as attachments, or use AirDrop.
- **Format:** JPEG (HEIC from iPhone is fine; we convert it). Colour profile sRGB, which is the default on phones.
- **File size:** whatever the camera produces, usually 2–10 MB. Up to 25 MB per photo is fine. The website makes small, fast versions automatically, so there is no need to compress anything.
- **Landscape (horizontal)** for everything except the two portraits.
- **Leave space around the subject.** The site crops each photo differently on phones and desktops (shown in the "Crops to" column). Keep faces and the main subject in the middle, away from the edges.
- **Daylight, sharp and natural.** Candid moments beat posed ones. No stock photos, no filters, no text or logos added on top.
- **For each photo, send one line** saying what it shows (for example "Team lunch at Diwali, Vijayapura office, October 2026"). We use it as the caption and as the description for screen-reader users.
- **Consent:** everyone who can be recognised must agree to being on the website. For children, we need written consent from a parent or the school.
- **File names:** short and descriptive, for example `life-diwali-2026.jpg` or `csr-school-kits-1.jpg`.

### Sizes per photo

"Minimum" is the smallest size that still looks sharp on a laptop or phone screen. "Preferred" also looks sharp on large tablets and high-resolution monitors. Any modern phone camera (12 MP, about 4000×3000) meets both.

| # | Photo | Shape (width:height) | Minimum (px) | Preferred (px) | Crops to | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| P1 | Team at the Vijayapura office | 4:3 landscape | 2000×1500 | 2400×1800 or larger | About 5:4 on desktop (a little cut from the sides) | The first, large Life at Texiri slot (up to 4 photos). Whole team, with space around the group |
| P2 | Office life ×5: festival celebrations; birthdays and work anniversaries; team outings; learning sessions; the Navi Mumbai office | 4:3 landscape | 1200×900 each | 1600×1200 each | 4:3, no extra crop | Shown as small tiles, two per row on phones, three on desktop |
| P3 | Vijayapura office building or entrance | 4:3 landscape | 1600×1200 | 2400×1800 | 4:3 on About; a wide 2:1 strip on Contact (top and bottom cut off) | Keep the building and signboard in the middle half of the frame, so both crops work. Daylight |
| P4 | Shambhavi 108 learners at work (on laptops, in a session) | 16:10 landscape | 1600×1000 | 2400×1500 | 16:10, no extra crop | A 4:3 photo also works, but a little is cut from the top and bottom |
| P5 | Founder portrait (Muttu Sarashetti) | 4:5 portrait (vertical) | 720×900 | 1200×1500 | 4:5, no extra crop | Head and shoulders, plain or softly blurred background, facing the camera. The current photo is 343×444 |
| P6 | Santosh S Angadi portrait | 4:5 portrait (vertical) | 720×900 | 1200×1500 | 4:5, no extra crop | Same style as the founder's, so the two match side by side. The current photo is 430×537 |
| P7 | CSR event: 2–6 photos per event (the activity, the volunteers with the partner organisation, the result) | 4:3 landscape | 1200×900 each; **the first photo 2000×1500** | 1600×1200 each; the first 2400×1800 | The first photo also appears as a 4:3 cover and as a 16:10 banner on About | Put the best photo first: it is the event's cover. Send the event title, date, place and a two- or three-sentence summary with them |

## 3. Putting photos on the website: the admin page

Photos are uploaded and chosen on a hidden page, **www.texiri.com/admin/** (on a preview deployment, the same path). It isn't linked anywhere or shown in search engines. Sign in with the shared admin password; you stay signed in for 8 hours.

### What each section takes

| Section | Shown on | What you do | Limits |
| --- | --- | --- | --- |
| Life at Texiri (P1 team photos, P2 office life) | Careers | Six fixed slots (team at the Vijayapura office, festivals, birthdays and anniversaries, team outings, learning sessions, Navi Mumbai office), the first shown large. Each slot has one caption (you can edit it) and its photos are shown as a **carousel** (visitors swipe or use the arrows). **Add photos** to a slot; the first replaces its placeholder. **Replace** swaps one photo; **← Earlier** / **Later →** set the order (the first is shown first); **Remove** takes one out (removing the last brings the placeholder back) | 1–4 photos per slot |
| Office building (P3) | About → Our story; Contact → Offices | The same as a Life at Texiri slot: a carousel with one caption underneath | 1–4 photos |
| Shambhavi 108 learners (P4) | Shambhavi 108 page | The same: a carousel with one caption | 1–4 photos |
| Leadership portraits (P5, P6) | About → Leadership; the founder also on the RE-FX page | **Replace photo**: one photo per person. The old one is deleted a day after you publish | 1 each |
| CSR events (P7) | `/about/csr/` and the About page | **+ Add event**, fill in the title, date, place and summary, tick **Show on the site**, upload photos. **Make cover** picks the first photo. Delete the two example events once a real one is in | 3–9 photos per event; any number of events, newest first |

### Rules the page checks before you can publish

- **Portraits** need a **caption** and a **description for screen readers** (alt text: what the photo shows, for people who can't see it).
- **Photos in a carousel and CSR photos** have no caption of their own: the slot's caption (or the event's title and summary) describes them, and screen readers hear "caption, photo 2 of 3" or "event title, date, photo 2 of 4". Each carousel needs a caption.
- Tick the **consent box** on every photo: everyone recognisable has agreed; written parent or school consent for children.
- The limits in the table above. **Publish changes** stays disabled, and the bar at the bottom lists what to fix.
- Photos smaller than the minimum in section 2 are accepted, with a warning that they may look blurry on large screens.

### How it works

- Pick the original files (JPEG, PNG, WebP or iPhone HEIC, up to 25 MB each). The browser turns them the right way up, resizes them to at most 3000 px, and **removes hidden camera data, including the GPS location**, before uploading.
- Your changes are a **draft** kept on your device (they survive a reload) until you press **Publish changes**. The website then updates within a few seconds; if a page still shows the old photo, reload it once.
- **Discard changes** goes back to what is live.
- There is no undo after publishing, and **removed photos are deleted permanently**, so keep the originals in your shared folder.
- If two people publish at the same time, the second is asked to reload and make the changes again.

### For the developer

The admin page edits the photo manifest (`lib/photos/`): the schema and limits are in `schema.ts` and `limits.ts`, the edits in `ops.ts`, and the storage in `store.ts` (Vercel Blob; `.data/` with `npm run dev`). Setup: `docs/launch-checklist.md` §5. After the photos are published, set the rows in [content-decisions.md](content-decisions.md) to Done.

The sizes in section 2 are worked out from the layout: an 80rem content column, the column splits on each page and the `sizes` attribute on each `SiteImage`. They're doubled for high-density screens. Next.js resizes and compresses every image it shows.
