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

### Earlier optimization measurements before the new features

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

## Portfolio features

Open [the cinematic home page](http://localhost:3000/) for the Memorial or [Recruiter Mode](http://localhost:3000/recruiter) for the server-rendered résumé. Both have an Ask Arjo AI button. The default route still owns every Three.js import. The root layout supplies fonts, metadata and global styles. Recruiter Mode uses ordinary HTML, print CSS, links with prefetch disabled for the return trip, and small client components for the optional diagrams and assistant. Use the browser print command to save the editorial version or Download Résumé to get the original PDF.

### Architectural reveal

After the original paper burn, hover over the Memorial to draw the elevation. The outline stays visible until you move away. Re-enter to draw it again. On a touchscreen, tap the building to toggle the drawing. Scrolling or pressing a key dismisses it. [MemorialHover](src/app/MemorialHover.tsx) loads the SVG on first interaction, skips reduced motion and ignores controls, sky and water.

The inline SVG uses a 980 by 656 tracing of the original 2450 by 1640 Memorial photo. [Projection](src/app/projection.ts) inverts the opening shader coordinates including its mobile breakpoint and smoothed mouse displacement. The overlay follows the same camera movement as the photo. Animated water is not part of the rigid elevation. A GSAP context controls the mask, DrawSVG outlines, secondary details and fade-in. The effect cleans up on exit and creates no rendering context. [Diagram](src/app/Diagram.tsx) uses the same [DrawSVG helper](src/app/drawing.ts) inside Behind the Build and the recruiter project disclosures. Parallel columns denote separate branches. [Designs](src/app/designs.ts) contains the five pipelines and implementation notes. Diagrams load the plugin on demand and remain legible with motion disabled.

### Ask Arjo AI

The [launcher](src/app/Assistant.tsx) loads [Chat](src/app/Chat.tsx) on first click. No AI request is made until a question is submitted, including via a suggestion. The native dialog supports keyboard focus, Escape to minimize, clear, stop and close. Minimize retains the conversation in memory. Close unmounts it. The interface keeps up to 20 turns and sends at most four preceding questions. The service does not save conversations. Selected questions go to Groq and, when using an OpenAI index, the contextualized query also goes to OpenAI. Do not submit private details.

```text
Public résumé + portfolio data + verified project notes
  -> knowledge:docs -> Markdown -> knowledge:build -> private server path in Git
Visitor question -> POST /api/ask-arjo -> validation and quota check
  -> bounded context -> query vector -> cosine and keyword ranking
  -> up to five distinct documents -> Groq JSON -> checked citations
```

The JSON index contains **public information**. It is kept outside the web root to avoid downloading it in the browser. The API reads it once per warm process from [vector-index.json](src/server/knowledge/vector-index.json). Next's output file tracing includes it in the deployed function. Do not store secrets, unpublished résumés or chat histories in this repository.

The source of truth is [data.ts](src/app/data.ts) for the existing portfolio, [profile.ts](src/app/profile.ts) for résumé details and [designs.ts](src/app/designs.ts) for project notes. Compare the actual [résumé](public/Arjo-Ghosh.pdf) before changing grades or jobs. The historical résumé script is not the source of the current PDF. The 14 files under [knowledge-base](knowledge-base) cover profile, education, experience, achievements, skills, research, interests, contact, FAQ and the five projects. The project documents include repository and implementation links. The StudyPal demo can return a Streamlit redirect. Its availability was not verified. LinkedIn is a contact link only.

### Updating knowledge

Use Node 24 or newer for the scripts, which import erasable TypeScript directly. The documentation generator overwrites its 14 files. Edit shared data or the generator for permanent changes. You may add separate Markdown files with a title line, blank line, `Source: URL`, blank line and public paragraphs. Extend the source allowlist in [core.ts](src/server/knowledge/core.ts) for any new trusted domains.

```sh
npm run knowledge:docs
npm run knowledge:build
npm run knowledge:validate
npm run knowledge:test
```

The default build uses the official OpenAI SDK and `text-embedding-3-small`. The builder reads the actual response dimension, hashes titles and text, preserves whole paragraphs and targets up to about 2,100 characters per chunk. It carries over a short trailing paragraph where it fits. Short topics stay separate. Batches contain up to 32 inputs. Unchanged vectors are reused for the same model. Validation checks dimensions, finite nonzero vectors, unique IDs, references, hashes and agreement with the Markdown. Successful builds use an atomic rename. Failed builds leave the last valid index intact. Normal Next builds never call an embedding API.

**Current index** uses the local `portfolio-tfidf-v1` provider because OpenAI returned `credit_balance_exhausted`. Run `npm run knowledge:build -- --local` to reproduce it without paid embeddings. It has 14 documents, 14 chunks and 749 vocabulary dimensions. This lexical model uses term frequency, inverse document frequency and query aliases. It can miss paraphrases. It does not reproduce OpenAI semantic embeddings. The running API selects the query encoder from the index. Groq still generates real answers. To switch to semantic search, restore OpenAI credit and run the default build, validate and test before committing the new index. Set `OPENAI_API_KEY` in the test process environment for live semantic retrieval tests. Otherwise those cases are skipped. Recalibrate on real questions after switching providers.

[JsonVectorStore](src/server/knowledge/core.ts) computes cosine similarity with additional title, keyword and project-name weights. It discards low scores, duplicate documents and weak matches relative to the best result. The local cutoff is 0.125 and requires positive similarity. The OpenAI thresholds are initial estimates pending funded tests. To add another embedding provider, implement batch and query encoding in [embeddings.ts](src/server/knowledge/embeddings.ts), give it a distinct model ID and regenerate the index. To use pgvector, Qdrant or Pinecone, implement `VectorStore.search`, upsert the same public chunks using stable IDs, enforce the model and dimension on ingestion and replace the store in [answer.ts](src/server/knowledge/answer.ts). Keep personal conversations in a separate authenticated service with per-user isolation, deletion and retention controls if persistence is ever added.

### API and deployment

Copy only missing settings from [.env.example](.env.example) to an ignored local environment file. Keep all variables server-side. Preserve existing Formspree settings.

| Variable | Use |
| --- | --- |
| `GROQ_API_KEY`, `GROQ_MODEL` | Required for answers. Select an enabled chat model supporting JSON object output. Tested locally with `openai/gpt-oss-20b`. |
| `OPENAI_API_KEY`, `EMBEDDING_MODEL` | Required for OpenAI embedding generation and semantic queries. Default model is `text-embedding-3-small`. |
| `EMBEDDING_PROVIDER` | Optional build selection, `openai` or `local`. The local flag overrides it. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Required for chat on Vercel, optional on localhost. Supply a writable Redis REST token. |

[POST /api/ask-arjo](src/app/api/ask-arjo/route.ts) accepts JSON such as `{"question":"Which models does it use?","history":["Tell me about FloodWatch"]}`. The Node handler checks the origin when supplied, limits request bytes to 12 KiB and validates questions of up to 600 characters with Zod. The overall provider deadline is 23 seconds with a generation cap of 1,300 completion tokens. Retrieved records and user text are untrusted. Only numeric citations inside the retrieved set can produce links. The client escapes text and supports a limited bold and inline-code syntax. Answers can still contain errors, so check the references.

On Vercel, [rate limiting](src/server/knowledge/limit.ts) uses an atomic Redis script, a hashed platform address, eight requests per minute per address and a shared 400-request daily budget. Redis holds expiring counters only. A missing shared limiter fails closed on Vercel. Local development without Redis uses a process-local limit. Responses use no-store and return safe errors for invalid input, timeout, unavailable providers, invalid indexes and exhausted quotas. Add provider spending caps and monitor quota errors. Persistent Redis integration needs a live deployment test.

Set the variables for Preview and Production in the existing Vercel project before publishing. Review the public files and dependency changes first. For a fresh checkout run `npm ci`. Run the checks below from the repository root. The existing Git integration deploys the checked-in index when you push.

```sh
npm run knowledge:validate
npm run knowledge:test
npm run lint
npx tsc --noEmit
npm run build
git add .env.example .gitignore README.md next.config.ts package.json package-lock.json tsconfig.json knowledge-base scripts/*.mjs src/app src/server/knowledge
git diff --cached --stat
git diff --cached --check
git commit -m "Add Memorial elevation, Ask Arjo retrieval and recruiter résumé"
git push origin main
```

Check the preview on mobile, try a cited question and confirm the budget is enforced. Do not add a knowledge build step to the Vercel production build. No Python service or hosted vector database is required.

### Local measurements for the additions (before switching to hover)

Playwright Chromium on localhost, production build, 1280 by 800, device scale 1. One cold run per version. Resource Timing encoded body sizes exclude the HTML and headers. The three-second frame sample begins six seconds after load. Timing differences this small are inconclusive.

| Metric | Before additions | With additions |
| --- | ---: | ---: |
| Initial JS bytes | 477,591 | 486,984 |
| Image bytes | 1,222,972 | 1,222,972 |
| All resource bytes | 1,790,962 | 1,802,929 |
| Resource requests | 18 | 23 |
| Load event | 653 ms | 665 ms |
| Largest contentful paint | 540 ms | 512 ms |
| Long tasks | 11 | 13 |
| Longest task | 364 ms | 286 ms |
| Warm hero frames per second | 60 | 60 |
| Contexts created across the tour, including burn | 3 | 3 |

The second visit without the elevation requested 482,019 JS bytes. The drawing and plugin therefore accounted for 4,965 additional bytes on the first visit. Opening chat on the cinematic page added 2,111 JS bytes in that session. Direct recruiter navigation requested 142,240 JS bytes, loaded in 250 ms and recorded LCP at 264 ms. Opening chat there added 29,484 JS bytes including GSAP. Opening the first diagram after chat added another 2,105 bytes. Recruiter Mode created zero WebGL contexts throughout.

The same chapter positions and all five slider settings were captured before and after. Mean absolute RGB differences were 0.58 to 1.64 on a 255-point scale, including the new navigation and launcher. The drawing and burn were inspected separately. Additional checks covered 320 to 1440 CSS pixels, printing, reduced motion, skip and repeat visits, live Groq answers and citations, the five project disclosures and gallery. Timeout and Formspree responses were intercepted for browser tests. Local embedding and API tests run via `npm run knowledge:test`. The OpenAI index and hosted quota store still need live verification.

## Run locally

Use Node.js 24 or newer with npm for the application and knowledge scripts. To clone the repository and start the development server, run the following commands.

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
