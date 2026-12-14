# Azmeedia: Bespoke Bridal & Groom Tailoring

Single-page website for Azmeedia (bridal & groom designing and tailoring), built with React, TypeScript, Vite and Tailwind CSS.
Motion is handled by GSAP + ScrollTrigger (scroll animation), Lenis (smooth scrolling) and
Motion (menu and form transitions).

## Run

```bash
npm install
npm run dev       # local development
npm run build     # type-check and build to dist/
npm run preview   # serve the production build
```

## Site editor (CMS)

All the wording, photos, films, reviews, FAQ and contact details are edited at **`/admin`**
(e.g. `https://your-site.vercel.app/admin`). Sign in, edit, then click **Publish** (or Ctrl + S).
Visitors see the changes within about a minute. **History** lists the last 30 publishes and can bring
any of them back, and unpublished edits are kept in the browser if the tab is closed.

Images can be uploaded from the editor. They are resized in the browser (2000 px max, WebP) before
upload, so phone photos are fine. Click a photo in the editor to choose the part that stays in view when it is cropped.

### Setting it up on Vercel (once)

1. **Storage** — in the Vercel project: *Storage → Create → Blob*, choose **public** access, and connect it
   to the project. This adds `BLOB_READ_WRITE_TOKEN` automatically.
2. **Password** — *Settings → Environment Variables*: add `ADMIN_PASSWORD` (a long password).
   Optionally `ADMIN_USERNAME` (default `admin`) and `SESSION_SECRET` (any long random string).
3. **Redeploy** so the variables take effect.

Changing `ADMIN_PASSWORD` or `SESSION_SECRET` signs everyone out.

### Locally

Copy `.env.example` to `.env`, set `ADMIN_PASSWORD`, and run `npm run dev`; the editor is at
`http://localhost:5173/admin`. Without a Blob token, edits and uploads are saved in the `.cms/` folder
(not committed) and do not affect the live site. To edit the live content from your machine, put
the project's `BLOB_READ_WRITE_TOKEN` in `.env` too.

### How it works

- `src/content/defaults.ts` — every editable field, with the original wording as defaults. The site
  merges the published content over these, so a field added later shows its default until edited.
- `src/admin/schema.ts` — which fields the editor shows and how (add a field there to make it editable).
- `api/cms.ts` — the backend (one Vercel function): sign-in, saving, history, image uploads.
  The Vite dev server runs the same file locally.
- The page waits for the published content before its first render (up to 3.5 s, then it uses the defaults).

Not editable from the admin: the hero film itself and its caption timings (`src/sections/Hero.tsx`),
the appointment form's field labels and error messages, and section order.

## Before going live

1. **Contact details** — fill in phone, WhatsApp and Instagram in the admin under *Brand & contact*. Customers contact the business by call or WhatsApp only; there is deliberately no email. The floating Call button needs the phone number to dial directly.
   Anything left empty is shown as a visible placeholder.
2. **Appointment form** — there is no booking backend. By default the form validates the
   request and hands it to the visitor to send by WhatsApp (or to call instead). To receive requests
   directly, copy `.env.example` to `.env` and set `VITE_APPOINTMENT_ENDPOINT` to a URL that
   accepts a JSON `POST` (your own API, or a form service).
3. **Photography** — the images in `public/images` are free Unsplash stock used as placeholders
   (credits below). Replace them with Azmeedia's own photography by uploading in the admin.
4. **Reviews** — the review cards (admin → *Reviews*) are placeholders. Replace them
   with real client reviews (with permission); never publish invented ones.
5. **Copy** — collection names and descriptions and the FAQ answers are draft wording to confirm
   with the client (edit them in the admin).

## Adding films and video reviews

Films and customer reviews are edited in the admin (*Films* and *Reviews*). Each video is
either a file or a YouTube video:

- **YouTube (recommended for anything long or numerous)** — upload as a normal or *unlisted* video,
  or as a Short for phone-shaped clips, then paste its link into *YouTube link*. Keeps the site fast and uses no Vercel bandwidth.
- **File** — put an MP4 (H.264, ideally under ~10 MB) in `public/videos/`, enter
  `/videos/name.mp4` as the *Video file link*, and choose a cover image.

Tick *Phone-shaped video* for 9:16 clips, which is how most customer reviews are filmed.
A video with neither a file nor a YouTube link shows as "Video coming soon".

## Structure

```
public/video/        hero film: hero-scrub.mp4 (scroll-scrubbed), hero.mp4 (touch playback), poster
public/images/       photography, two widths per image
admin.html           the site editor page (/admin)
api/cms.ts           CMS backend (Vercel function)
src/admin/           the site editor
src/content/         editable content: defaults, loading, merging
src/config/site.ts   contact links and navigation order
src/components/ui/   Reveal, RevealText, ParallaxImage, AnchorLink, SectionHeading, button style
src/sections/        Hero, Intro, Collections, Process, Lookbook, Testimonials, Faq,
                     Appointment, CtaBand, Footer (contact details live in the footer)
src/lib/             GSAP setup, scroll helpers, form validation
video/               original hero film (source file, not served)
scripts/             encode-hero-scrub.sh rebuilds all three hero files from the source film (needs ffmpeg)
```

## Hero film

On desktop the hero is pinned for 3 screen heights and the scroll drives the film frame by
frame, in both directions (`src/sections/Hero.tsx`). The footage is 10 seconds (240 frames), and
the captions are timed to its shots: the gown and suit, the bride, the groom, the workroom, then the couple and the final reveal.

- **`public/video/hero-scrub.mp4`** has every frame encoded as a keyframe, so any frame can be
  shown instantly. A normal web encode stutters when scrubbed backwards. If you replace the film,
  rebuild it with `scripts/encode-hero-scrub.sh path/to/film.mp4` and adjust the caption timings
  at the top of `Hero.tsx` to the new cuts.
- **Touch devices** play `hero.mp4` once and rest on its last frame (the couple), without pinning. Scroll-driven
  seeking is unreliable on mobile browsers.
- **Reduced motion or data saver** shows the poster frame only.


## Photo credits (Unsplash, free licence)

Bridal and couple placeholders: Naeem Ad (bridal-couture), Alexander Mass (bridal-veil,
bridal-lace-hanger), Lucas T Photography (bridal-lace-mirror), Thomas AE (bridal-lace-sheer),
Jennifer Kalenberg (bridal-party), Alok Verma (bridal-redgold), Bulbul Ahmed (bridal-sari),
ola szkolda (bridal-sheer-fabric), Sou Jest (bridal-window), Nathan Dumlao (couple-bouquet),
Jeremy Wong Weddings (couple-hands), Mohit Maru (couple-lehenga), Khadija Yousaf (detail-rings).

Sketch and finished-piece slider placeholders: Europeana (compare-sketch, a fashion sketch of a
strapless gown) and Sou Jest (compare-gown, a strapless gown on a dress form). They are not the same
gown; replace them with a real sketch and the piece made from it (admin → *Sketch and finished piece*).
