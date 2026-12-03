# Prasann B Jain — Portfolio

A responsive React + TypeScript portfolio built with Vite, Framer Motion, and Lucide React. The reference inspired the editorial layout and discovery flow; the implementation and visuals are original.

## Run locally

```bash
npm install
npm run dev
```

Create an optimized build with `npm run build`, then preview it with `npm run preview`.

Pull the lamp cord at the top-right to change the room lighting. Its theme is saved in local storage. The full-screen menu includes a keyboard-accessible theme switch. Select any of the five laptops to open its project case studies. The mobile layout uses a compact grid without horizontal overflow.

## Project structure

- `src/main.tsx` — page composition and interactions
- `src/data/portfolio.tsx` — structured project and skill data
- `src/components/SectionHeading.tsx` — reusable section header
- `src/components/LampControl.tsx` — draggable pull-cord theme control
- `src/components/ProjectRoom.tsx` — full-screen project details revealed by each laptop
- `src/components/CertificateGallery.tsx` — browsable certificate archive
- `src/data/certificates.ts` — certificate event and result metadata
- `src/components/StoryTimeline.tsx` — resume-grounded timeline
- `src/redesign.css` — laptop wall, project room, and lamp styling
- `src/style.css` — responsive visual system and motion
- `public/images/prasann-profile.png` — supplied profile image
- `public/certificates/` — 14 optimized certificate scans

Project details are held in the `projects` data collection in `src/data/portfolio.tsx`. CropCare AI and CaneIQ display their current development status. The hackathon entry intentionally avoids naming an unconfirmed project.

The `/editor` portal manages published profile, project, certificate, and event album records in Firebase. Follow [ADMIN_SETUP.md](ADMIN_SETUP.md) to configure Firebase and deploy the Firestore and Storage rules. The public page reads published records when Firebase is configured; otherwise, it uses the bundled portfolio content and the two supplied event photos.
