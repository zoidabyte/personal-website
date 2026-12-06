# Eisen Weins Vicente — personal site (Vite + React + TypeScript)

## Run it (Codespaces or local)
```
npm install
npm run dev
```
Codespaces will offer to open port 5173. Edits show up instantly.
Add `?motion=on` to the address to force full animation if your computer has "reduce motion" turned on.

## Edit the content
Every word on the site lives in **`src/data/content.ts`**. Search it for `EDIT:` to find what still needs his real details
(project descriptions, MO.V.E.R regional result, the Java line, the about text).
Projects can show links: add `links: [{ label: "View on GitHub", url: "https://github.com/zoidabyte/..." }]`.

## Add his photo and resume
- Portrait: save as `public/images/eisen.png` (a cutout PNG with a transparent background looks best).
- Resume: save as `public/resume.pdf` and a Resume button appears in the hero automatically.
- Project photos: see the comment at the top of `src/components/Projects.tsx`.

## Deploy on Vercel
1. Push this folder to a GitHub repo (the repo root must contain `package.json`).
2. On vercel.com choose Add New, then Project, and import the repo.
3. Vercel detects Vite by itself. Leave the defaults (build `npm run build`, output `dist`) and click Deploy.

After deploying, add the live address and a share image (1200x630) to the `og:` tags in `index.html`.
If you would rather Google not list the site, add `<meta name="robots" content="noindex">` to `index.html`.

## The cursor swarm
`src/lib/swarm.ts` has six behaviours: drag, resize, move (with alignment guides), type, trace, comment.
To limit or reorder them, pass `actions: ["type", "resize"]` to `swarm.run()` in `src/hooks/useSwarmChoreography.ts`.
Cursor names live at the top of `swarm.ts`.

## Where things are
- `src/lib/swarm.ts` — the reusable `SwarmBuilder`
- `src/hooks/useSwarmChoreography.ts` — intro and per-section rebuilds
- `src/hooks/useLenis.ts` — inertia scrolling and anchor glide
- `src/lib/circuit.ts` — the circuit board behind the hero
- `src/styles.css` — all styling; change `--accent` to recolor the site (and `RGB` in `circuit.ts`)
