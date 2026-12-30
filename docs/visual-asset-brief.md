# Visual asset brief

The site uses on-brand placeholder illustrations (marked "PLACEHOLDER IMAGE") where a real photo or screenshot is still missing. This brief says what each one should be, so it can be passed straight to a photographer, the product team or marketing. IDs match [content-decisions.md](content-decisions.md) section 9.

**General rules**
- Real people and real client screens only. Nothing staged to look like a client, and no stock photos of "business people".
- Photos of people need written consent from everyone recognisable (and a parent or guardian for under-18s).
- Client names, logos and data must be blurred or removed from screenshots unless the client approved them.
- Supply the original file (JPEG or PNG, sRGB), at least the minimum size below. We resize and compress.
- Landscape unless stated. Leave some empty space at the edges: the image is cropped differently on phones and desktops.
- Add a one-line description of what the picture shows; it becomes the image's alt text for screen-reader users.

| ID | Subject | Ratio · minimum size | Appears on | Supplier | Consent / approval |
| --- | --- | --- | --- | --- | --- |
| IMG1 | Texiri SAP consultants working with a client team (workshop, whiteboard or screen review). **Not needed:** the interim pages it was kept for were removed (Dec 2026). | 4:3 · 1600×1200 | None | Marketing | Everyone shown; client approval if the client is identifiable |
| IMG2 | The Texiri team at the Vijayapura office | 4:3 · 1600×1200 | Careers → Life at Texiri | HR | Everyone shown |
| IMG3 | The Vijayapura office building or entrance, daylight | 4:3 · 1600×1200 | About → Our story | Founder | None |
| IMG4 | A real migration diagram (redacted) or project photo. **Done:** a supplied workflow diagram is live on the SAP data migration page (Nov 2026) | 16:9 · 1920×1080 | SAP data migration (`/migration/`) | Delivery lead | Client approval |
| IMG5 | **Real 2Klicks screenshots**: template screen, upload, validation log. Light theme, browser chrome removed, sample data only. **Not needed at launch** (content decision K7) | 16:10 · 2400×1500 | None | 2Klicks product lead | No real client data |
| IMG6 | An AI readiness workshop in progress. **Not needed:** the AI Services page was replaced by AI for SAP (Dec 2026), which has no photo | 4:3 · 1600×1200 | None | AI practice lead | Everyone shown |
| IMG7 | A TEXIRI AI Community workshop, wide shot. **Not needed:** no photos on community pages (M7) | 4:3 · 1600×1200 | None | Community lead | Everyone shown |
| IMG8 | A community member presenting their project. **Not needed:** no photos on community pages (M7) | 4:3 · 1600×1200 | None | Community lead | The presenter and anyone in frame |
| IMG9 | Three member project screenshots (one per project). **Not needed:** the project showcase was removed (M6) | 16:10 · 1600×1000 each | None | Community lead | Member name and consent per project |
| IMG10 | Article cover images for the three launch articles. **Not needed:** the current illustrations are the final covers (Nov 2026) | 16:9 · 1600×900 | Home, Insights | Marketing | None |
| IMG11 | Shambhavi 108 learners at work | 4:3 · 1600×1200 | Shambhavi 108 | Programme lead | Everyone shown |
| IMG12 | **Life at Texiri**, five photos: festival celebrations, birthdays and work anniversaries, team outings, learning sessions, the Navi Mumbai office. Natural, candid moments over posed shots. | 4:3 · 1600×1200 each | Careers → Life at Texiri gallery | HR | Everyone shown |
| IMG13 | **CSR events**: 2–6 photos per event (the activity, volunteers with the partner organisation, the result), with a caption for each | 4:3 · 1600×1200 each | `/about/csr/`, About → CSR band | HR / founder | Everyone shown; for children, written consent from a parent or the school |

**About the current placeholders.** Only the photos (IMG2, IMG3, IMG11, IMG12, IMG13) still have placeholders: illustrations drawn to show what the real photo should convey, regenerated from `scripts/generate-placeholder-images.mjs` (helpers in `scripts/illustration-kit.mjs`) into `public/images/placeholders/`. Each keeps its "PLACEHOLDER IMAGE" badge until a real photo is published on the hidden admin page `/admin/` (docs/photo-requests.md §3). The illustrations accepted as final (IMG10) go to `public/images/illustrations/`.

**How to swap one in:** upload the photo on `/admin/`, add a caption and publish. The badge disappears with the placeholder. No code change is needed.

**Also wanted, not an image**
- A high-resolution founder portrait (tracker L1). The current one is 343×444 px; aim for at least 1200×1500.
- Client logos, only where the client has agreed in writing (tracker P6, X5).

## Stock photos (Dec 2026)

Photos of the kind of place or equipment a page is about, used on the service pages and case studies (`photos` in `lib/images.ts`). They are not photos of clients, and signs with a readable brand are cropped out. All are CC0: free for commercial use, no credit needed.

| File in `public/images/` | Used on | Source |
| --- | --- | --- |
| `hero/re-fx.webp` | RE-FX | https://wordpress.org/photos/photo/8936905b0c/ |
| `hero/project-site.webp` | Project Systems (home hero) | https://wordpress.org/photos/photo/49369f4fb0/ |
| `photos/wind-farm.webp` | Project Systems page, "Who it's for" | https://wordpress.org/photos/photo/4466af957e/ |
| `hero/project-systems.webp` | Not used now; kept | https://wordpress.org/photos/photo/661682727a/ |
| `hero/fico-coins.webp` | FICO | https://wordpress.org/photos/photo/14463f8aa9/ |
| `hero/data-migration-lights.webp` | SAP data migration | https://wordpress.org/photos/photo/545693d18c/ |
| `photos/server-room.webp` | Migration | https://www.rawpixel.com/image/5906639/photo-image-light-desktop-wallpapers-public-domain |
| `photos/headphones.webp` | Support | https://wordpress.org/photos/photo/4656879089/ |
| `photos/laptop-keyboard.webp` | 2Klicks | https://wordpress.org/photos/photo/8726926e4b/ |
| `photos/shopping-mall.webp` | US retailer case study | https://wordpress.org/photos/photo/3286365616/ |
| `photos/electricity-pylon.webp` | Australian utility case study | https://wordpress.org/photos/photo/6346897b3e/ |
| `photos/telecom-tower.webp` | Telecom 2Klicks case study | https://wordpress.org/photos/photo/2516a6610e/ |
| `photos/singapore-skyline.webp` | Singapore case study | https://wordpress.org/photos/photo/93667cc7fc/ |
