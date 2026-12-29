# ARJO GHOSH

Arjo Ghosh’s portfolio is a Next.js App Router site built with TypeScript, React, Tailwind CSS and Three.js.

## Run locally

Use Node.js 22 LTS or newer and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) or the port printed by Next. The first build needs network access for Geist fonts. Barlow Condensed is bundled through Fontsource.

## Architecture

This is one scrollable document with native fragment links. See the [experience corridor](docs/room-experience.jpg), [recognition hall](docs/tablet-recognition.jpg), [cockpit](docs/cockpit.jpg), [photo gallery](docs/camera.jpg) and [night exterior](docs/pocket-night.jpg).

The lockfile pins Next.js 16.5.3, React 19.3.1 and Three.js 0.187.0. The app uses TypeScript 5, Tailwind CSS 4, React Three Fiber 9.8, Drei 10.7, GSAP 3.15, Lenis, Zustand and Lucide icons. The current scene pipeline renders directly without a postprocessing pass.

- `src/app/page.tsx` renders the introduction, story, education, interests and contact sections as HTML.
- `src/app/data.ts` holds contact details, navigation, project records, skills and milestones.
- `src/app/ui.tsx` manages navigation, project and skill selection, the flashlight and scroll effects. Zustand shares motion and flashlight state. Lenis uses the GSAP ticker. ScrollTrigger reveals headings and timeline entries.
- `src/app/burn.tsx` plays the paper burn on each home page load and refresh. Direct links to other sections and reduced motion skip it.
- `src/app/horizon.tsx` shades the exterior, garden lamps, water and interior vaults. The exterior is a 2.5D photo-based scene with a fixed viewpoint.
- `src/app/particles.tsx` projects the semantic text and the Recognition arch on the same WebGL canvas.
- `src/app/scene.tsx` and `src/app/exhibits.tsx` render the interactive models. Nearby displays load on demand. The stage closest to the viewport centre runs continuously. Reduced motion uses stills.
- `src/app/hall.tsx` builds mirrored architectural bays, windows, floor reflections and dome ribs in SVG. ScrollTrigger drives the depth and arch masks in `globals.css`. The exterior and particle effects share a persistent canvas. Individual exhibits use separate canvases with demand rendering for inactive views. The renderer lowers pixel density on smaller devices or under load.
- `src/app/traffic.tsx` animates two-way traffic on spline paths. The road and cockpit dialogue are illustrative simulations. Neither sends real vehicle commands.
- `src/app/message.tsx` and `src/app/api/contact/route.ts` handle the form, private inbox and paper plane feedback after a successful write.

## Edit the exhibition

In `data.ts`, edit `introductions` and `interests` for chapter copy. Keep the subtitle first and put each paragraph in its own item. Experience dates and certificate fields require a supporting record. The CodeClouds links identify independent projects.

Each case study carries a question, approach, architecture, ordered data flow, usage, limitations and links. The visual ID selects the model and its fallback in `public/study<ID>.webp`. Tool-specific notes live in `toolNotes`. The ten categories in `expertise` use zero-based project indexes in `work`. Update them when changing project order. Node clicks and the mobile list share a selection.

For a new photograph, add the WebP and a 384px preview, then update `prints` and `collections`. The browser can cache these images for seven days. Use a new filename for an immediate replacement.

## Sources and credits

[Victoria Memorial Hall with its reflection at Kolkata](https://commons.wikimedia.org/wiki/File:Victoria_Memorial_Hall_with_its_reflection_at_Kolkata.jpg) by Amitabha Gupta is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The optimized WebP, relit exterior, architectural crops and their rendered adaptations are shared under that same license. Changes include compression, projection, sky replacement, colour grading, simulated lights and ripples. The photo is an architectural reference, not a personal travel photograph.

The nine personal photos in `public/assets/instagram` are local, optimized copies of public posts from [@myself_arjo](https://www.instagram.com/myself_arjo/) and [@arjo_captures](https://www.instagram.com/arjo_captures/). The grid and 3D exhibits use 384px WebP previews from the `thumbs` subfolder. Full-size files load on demand. Post links, descriptions and editorial titles are stored in `src/app/data.ts`. The Memorial photo license does not cover these images.

The globe uses [Natural Earth 1:110m land](https://www.naturalearthdata.com/about/terms-of-use/), public domain. The FloodWatch and Copilot images are captures of the linked applications. The 3D project illustrations are conceptual demonstrations.

Experience and recognition use Arjo’s supplied information, existing portfolio records, the [résumé](public/Arjo-Ghosh.pdf) and [CipherByte projects](https://github.com/ArjoGhosh12/CBTCIP). LinkedIn required sign-in during the latest review. Unverified fields remain blank. Regenerate the résumé from its separate source with Python and ReportLab using `python scripts/resume.py`.

| Project | Implementation and visual sources |
| --- | --- |
| Orion | [Windows assistant architecture and commands](https://github.com/ArjoGhosh12/ORION-Your-Personal-AI-Development-Assistant#readme) |
| FloodWatch | [Model comparison and limitations](https://github.com/ArjoGhosh12/Flash-Flood-Prediction-System-for-Hilly-Regions-using-Multi-Source-Data-Theme#readme) and [dashboard capture](https://flash-flood-prediction-system-for-h.vercel.app/) |
| VisionDrive | [Pipeline](https://github.com/ArjoGhosh12/VisionDrive-ADAS#readme) and [annotated KITTI frame](https://github.com/ArjoGhosh12/VisionDrive-ADAS/blob/HEAD/000012.jpg) saved as `public/visiondrive.jpg`. See [KITTI](https://www.cvlibs.net/datasets/kitti/) for dataset attribution. |
| StudyPal | [Retrieval and language model configuration](https://github.com/ArjoGhosh12/StudyPal/blob/HEAD/src/main.py). The Streamlit deployment may sleep between visits. |
| In-Car Copilot | [Team roles and architecture](https://github.com/ArjoGhosh12/Ambiguity-aware-copilot-backend#readme), [frontend](https://github.com/ArjoGhosh12/Ambiguity-aware-copilot-frontend) and [setup screen](https://ambiguity-aware-copilot-backend-oxt.vercel.app/) |

## Verify and deploy

```sh
npm run lint
npx tsc --noEmit
npm run build
npm start
```

Check chapter links, keyboard focus, intro skip and repeat visits, reverse scrolling, all project selectors, flashlight persistence and menu Escape, résumé download, mobile navigation and reduced motion. With WebGL disabled, project stills and text should remain available. On touch screens, tap or drag to move the flashlight.

Deploy on a Node.js host with Next.js App Router support and a persistent private volume. Include the public directory and lockfile. Install with `npm ci`, build with `npm run build` and run `npm start` behind HTTPS. A static export cannot serve the contact endpoint. Configure the inbox below before accepting submissions and verify public links and the PDF on the deployed URL.

[Desktop preview](docs/hero.jpg) and [mobile preview](docs/mobile.jpg)

## Contact form

The Next.js server stores one JSON file per accepted submission in `~/.arjo-portfolio/messages`. Set `PORTFOLIO_INBOX` to a private, writable, persistent directory outside the web root on your host. Check this directory for messages. No notification email is sent. On ephemeral or read-only hosting, connect a persistent volume or replace the file storage before enabling submissions.
