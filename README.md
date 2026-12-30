# Arjo Ghosh · Personal portfolio

I’m a software developer from Kolkata, currently pursuing my M.Tech in Computer Science and Engineering at IIT Bhubaneswar. I’m interested in how software makes decisions with incomplete information. That’s a thread running through my work, from mapping flood hazards to helping a driver clarify a request.

[Résumé](public/Arjo-Ghosh.pdf) · [GitHub](https://github.com/ArjoGhosh12) · [LinkedIn](https://www.linkedin.com/in/arjo-ghosh-23bb72254/) · [Email](mailto:arjoghosh123@gmail.com)

![Victoria Memorial illuminated at night, reflected in the water beside my contact form](docs/room-contact.jpg)

## Why I chose Victoria Memorial

I wanted my portfolio to feel like spending an evening in Kolkata. I also wanted to bring my interest in cinema and photography into the way I presented my engineering work.

The first thing you see is a sheet of paper burning away. Behind it, Victoria Memorial catches the last light of the day. As you scroll, the sky turns pink, then violet, then deep blue. You can scroll back or use the time slider to watch the light change across the marble and water.

The central arch leads into my story. I write about building websites for college events, working at CodeClouds and preparing for GATE alongside my coursework. I went from AIR 2313 in GATE CS 2025 to AIR 819 in 2026. I’ve included what changed between those attempts and what I’m studying now.

Further inside, you can explore my [Recognition hall](docs/room-recognition.jpg), select a skill to see how I use it, or browse [my photographs](docs/room-photo.jpg). The film projector and globe bring together my interests in storytelling and travel. At the end, you’re back outside the Memorial at night.

## Five projects I’ve featured

Each case study starts with a problem I was trying to solve. I walk through the implementation, the data flow and the limits of the result.

| Project | What I worked on |
| --- | --- |
| [Orion](https://github.com/ArjoGhosh12/ORION-Your-Personal-AI-Development-Assistant) | I built a Windows voice assistant so I could set reminders, open applications and ask about a project without leaving my editor. |
| [FloodWatch](https://github.com/ArjoGhosh12/Flash-Flood-Prediction-System-for-Hilly-Regions-using-Multi-Source-Data-Theme) | I combined village terrain data with district-level rainfall and soil moisture in Chamoli, Uttarakhand. The [dashboard](https://flash-flood-prediction-system-for-h.vercel.app/) shows relative hazard. It can’t issue reliable emergency warnings. |
| [VisionDrive](https://github.com/ArjoGhosh12/VisionDrive-ADAS) | I tracked road users across video frames and followed lane boundaries to place each vehicle in the context of the road. |
| [StudyPal](https://github.com/ArjoGhosh12/StudyPal) | I built a study assistant that retrieves passages from a selected chapter, even when a student phrases a question differently from the textbook. |
| [Ambiguity-Aware In-Car Copilot](https://github.com/ArjoGhosh12/Ambiguity-aware-copilot-backend) | I worked on natural language understanding for this team project. My part was to identify possible intentions and extract the details a driver supplied. The [simulator](https://ambiguity-aware-copilot-backend-oxt.vercel.app/) shows how the team handles ambiguity. |

The 3D scenes illustrate how these projects work. For example, the [cockpit](docs/cockpit.jpg) lets you explore a scripted conversation. You can find the team’s simulator interface in the [Copilot frontend repository](https://github.com/ArjoGhosh12/Ambiguity-aware-copilot-frontend).

## How I built the site

I used the Next.js App Router, React, TypeScript and Tailwind CSS. The chapters live in one document, so you can link directly to sections such as `/#work` or `/#skills`.

- **Light and water.** I started with a photograph that already contained the Memorial and its reflection. In [horizon.tsx](src/app/horizon.tsx), a GLSL shader replaces the sky, lights the façade and moves the reflected image with small ripples. The slider and scroll position feed the same time value.
- **The opening sequence.** [burn.tsx](src/app/burn.tsx) uses noise to draw a moving charred edge, embers and ash. The opening plays on each home page load or refresh. You can skip it. Direct links to other chapters bypass it.
- **The galleries.** I used SVG for the windows, columns and floor reflections in [hall.tsx](src/app/hall.tsx). Lenis and GSAP ScrollTrigger coordinate the scroll movement, chapter reveals and parallax in [motion.ts](src/app/motion.ts).
- **Interactive scenes.** I used Three.js, React Three Fiber and Drei for [project models](src/app/scene.tsx), [gallery exhibits](src/app/exhibits.tsx) and [simulated traffic](src/app/traffic.tsx). Zustand shares the motion and flashlight settings. The browser remembers the flashlight setting across visits.

### Rendering and motion

[The renderer](src/app/renderer.tsx) keeps the Memorial, particle typography and Recognition arch together. A second React Three Fiber canvas starts when the first exhibit enters view. A React DOM portal moves its host between the nearest visible model and the native gallery dialog. This keeps the existing perspective, clipping, pointer coordinates and dialog stacking. Other models show their existing diagrams. The foreground canvas stays allocated between exhibits to avoid context churn. Hidden or inactive views use demand rendering. The paper burn releases its temporary WebGL resources when it ends or is skipped.

GSAP's ticker drives Lenis. A scoped ScrollTrigger reads scroll progress and [the controls](src/app/ui.tsx) anchor manual time changes to the current scroll position. The slider, DOM and shaders consume the same normalized day value. [Shared scroll measurements](src/app/environment.ts) feed the camera, portal and Recognition shader without React state changes per frame. React cleans up the GSAP context, ticker, observers and project transition. The flashlight tracks visible surfaces only while enabled.

### Automatic graphics quality

[AdaptiveQualityManager](src/app/quality.ts) measures two-second frame windows on the active canvas. Two consecutive windows averaging over 28 ms lower the level. Four below 18 ms raise it. The manager waits eight seconds before sampling again. Small screens under 760 CSS pixels and devices reporting four or fewer logical processors start at Low and cannot promote while constrained. Other devices start at Balanced.

| Level | Pixel ratio cap | Glyph sampling and arch budget |
| --- | ---: | ---: |
| Low | 0.85 | 65% |
| Balanced | 1.25 | 88% |
| High | 1.45 | 100% |

Point size compensates for lower density. The same architecture, lighting and reflection shaders run at all levels. There are no shadow maps or postprocessing passes to disable. Reduced motion skips the intro and uses the existing stills. Context loss reveals the photographic fallback until restoration.

### Asset loading

The first scene requests only the Memorial and sky textures. An explicit image preload was tested and omitted because it gave no consistent loading advantage and conflicted with CSS fallback credentials. Its original 2450 by 1640 WebP and the 2400 by 1350 sky stay unchanged. The exhibit module and diagram images warm within 650 pixels of a model. Gallery thumbnails stay lazy and full images load on preview or gallery entry. Public scene WebPs cache for one day and Instagram assets for a week. Change the URL when replacing a cached asset. The public directory contains 33 WebPs, three JPEGs, five SVGs and the resume PDF. No duplicate file hashes, model files or videos were found.

### Local production measurements

Playwright Chromium at 1280 by 800, device scale 1, localhost, browser cache cleared. One baseline run and three final runs. The browser recorded Resource Timing encoded bodies for about nine seconds after navigation. The sum excludes the HTML document and transport headers. A three-second frame sample began six seconds after load.

| Metric | Baseline | Optimized |
| --- | ---: | ---: |
| Resource entries | 22 | 18 |
| Encoded JS bytes | 487,483 | 477,591 |
| Encoded image bytes | 1,395,196 | 1,222,972 |
| All encoded resource bytes | 1,972,678 | 1,790,962 |
| All emitted JS chunks, uncompressed bytes | 1,795,290 | 1,801,802 |
| Load event, ms | 434 | 547 to 721 |
| Largest contentful paint, ms | 380 | 368 to 564 |
| Long tasks and longest duration | 10 / 243 ms | 9 to 11 / 435 to 606 ms |
| Idle hero FPS / mean frame time | 60 / 16.7 ms | 60 / 16.7 ms |
| Idle hero React commits observed | 0 | 0 |
| Active Cinema draw calls per frame | 49 | 33 |
| Distinct contexts created across two tours | 11 | 3 |

The tour centered the project, skills, projector, globe and home twice. The context counts include the temporary burn and the original capability probe. The original left one live context at home and normally two in an exhibit. The new version retains two after the first exhibit, with one rendering continuously at most. Repeated mesh parts on the projector now use instancing. Context reuse and deferred requests were the clearest gains. The combined build grew slightly. Startup and long tasks need further profiling. These runs do not demonstrate faster loading or higher FPS.

The post-tour JS heap samples were roughly 14 to 17 MB before and 19 to 20 MB after. Retaining the foreground renderer trades some idle memory for fewer context creations. Garbage collection was uncontrolled. No direct GPU memory, field INP or long-duration leak measurement was available.

Desktop screenshots at five slider values and nine chapter positions had mean absolute RGB differences of 0.05 to 3.95 on a 255-point scale. The timed burn was checked separately because its captures were at different phases. Test the mobile layout, dialog navigation, reduced motion and context restoration when changing the renderer. Formspree was intercepted in browser tests so no live message was sent.

The installed Fiber version emits a Three.Clock deprecation warning. ESLint 9.39.5 satisfies the bundled Next lint plugins' peer ranges but npm marks it unsupported. Revisit the lint toolchain when all those plugins support ESLint 10.

## Run locally

I use Node.js 22 or newer with npm. To clone the repository and start the development server, run the following commands.

```sh
git clone https://github.com/ArjoGhosh12/Personal-Portfolio-website.git
cd Personal-Portfolio-website
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) or the address Next.js prints in the terminal. The first build needs network access to fetch Geist and Geist Mono. The repository includes the images and PDF, so you can run the site without Python.

### Checks and production preview

```sh
npm run lint
npx tsc --noEmit
npm run build
npm start
```

Stop the development server first if it’s using the same port. For a visual check, I replay the intro, scroll in both directions and compare the slider with the sky. I also try the five project selectors, keyboard navigation, the mobile gallery and reduced motion.

### Contact form

The visible [contact form](src/app/message.tsx) submits directly to Formspree. If you fork the site, replace `FORMSPREE_FORM_ID` with your own form ID before testing submissions. The form uses the same destination during local development.

The repository also includes a separate [POST /api/contact route](src/app/api/contact/route.ts). The current form doesn’t call it. That route writes JSON files to `~/.arjo-portfolio/messages` by default. If you use it, set `PORTFOLIO_INBOX` to a private, writable directory on persistent storage.

## Where I update the portfolio

| File | What I edit |
| --- | --- |
| [page.tsx](src/app/page.tsx) | The rotating introduction, chapter order and page markup. |
| [data.ts](src/app/data.ts) | My story, education, experience, recognition, project links, skill notes and photo collections. The skill scores are my own estimates out of 10. Each skill category’s `work` array references projects by zero-based index. |
| [globals.css](src/app/globals.css) | Typography, responsive layouts, lighting overlays and motion preferences. |
| [resume.py](scripts/resume.py) | The résumé has its own source. I run `python scripts/resume.py` with ReportLab installed to regenerate the PDF. |
| [landscape.py](scripts/landscape.py) | I run `python scripts/landscape.py` with NumPy and Pillow installed to regenerate the sky, peaks and lake textures. |

Both Python scripts write to `public/` from the repository root. For gallery updates, I put the full-size WebP in `public/assets/instagram/` and a 384px preview in its `thumbs/` subfolder, then update `prints` and `collections` in `data.ts`. My [cache settings](next.config.ts) let browsers keep these images for seven days, so I use a new filename when replacing a photo.

## Photography and credits

- **Victoria Memorial.** I adapted [Victoria Memorial Hall with its reflection at Kolkata](https://commons.wikimedia.org/wiki/File:Victoria_Memorial_Hall_with_its_reflection_at_Kolkata.jpg) by Amitabha Gupta, licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). I compressed and cropped the image, replaced the sky, adjusted the colours and added simulated lighting and ripples. I share the adapted WebP, architectural crops and rendered adaptations under the same license.
- **Personal photography.** The nine gallery photographs come from my accounts [@myself_arjo](https://www.instagram.com/myself_arjo/) and [@arjo_captures](https://www.instagram.com/arjo_captures/). The Memorial photograph’s license doesn’t cover these images.
- **Globe.** I used the public-domain 1:110m land dataset from [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/).
- **Project images.** The FloodWatch and Copilot screenshots come from the linked applications. The VisionDrive illustration uses an [annotated frame](https://github.com/ArjoGhosh12/VisionDrive-ADAS/blob/HEAD/000012.jpg) from the [KITTI dataset](https://www.cvlibs.net/datasets/kitti/).
