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
- **The galleries.** I used SVG for the windows, columns and floor reflections in [hall.tsx](src/app/hall.tsx). Lenis and GSAP ScrollTrigger coordinate the scroll movement, chapter reveals and parallax in [ui.tsx](src/app/ui.tsx).
- **Interactive scenes.** I used Three.js, React Three Fiber and Drei for [project models](src/app/scene.tsx), [gallery exhibits](src/app/exhibits.tsx) and [simulated traffic](src/app/traffic.tsx). Zustand shares the motion and flashlight settings. The browser remembers the flashlight setting across visits.

The Memorial, [particle typography and Recognition arch](src/app/particles.tsx) share a persistent WebGL canvas. Individual exhibits mount as they enter view. I pause continuous rendering for inactive scenes and lower pixel density on smaller screens or under load. With reduced motion enabled, the intro skips and the exhibits use still images. The page also has a fallback for browsers without WebGL.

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
