# Ebhath website

[ebhath.org](https://www.ebhath.org): the programs, the fields students choose from, the open courses, the team and how to join.
Next.js, exported as plain HTML. No server, no database, no sign-in.

```
npm ci
npm run dev      # http://localhost:3000
npm run check    # the copy and the types
npm run build    # writes out/
```

Node 22 or newer.

## Changing things

| What | Where |
|---|---|
| Every word on the site | `messages/en.json` |
| Applications open or closed, email, phone, social links, donation link | `src/site/config.ts` |
| Lessons of the Arabic course | `src/site/lessons.ts`, their words under `lessons` in `messages/en.json` |
| Pages and their order in the menu | `src/site/pages.ts`, `src/site/pages/` |
| Colours and layout | `src/app/globals.css` |

When the Foundations Program form opens or closes, set `applicationsOpen` in `src/site/config.ts`.
`npm run check:form` asks Google Forms and fails if the site says something else.

## Pictures

They are finished files in `public/`. The scripts that draw them are in `3d/` and `tools/`; run one only to change its picture.

| Script | Makes |
|---|---|
| `3d/fields.mjs` | the nine fields |
| `3d/figures.mjs`, `3d/textures.mjs` | the sheets of paper, on the home page and in the course |
| `3d/sheets.py` (Blender) | the still paper stair for visitors who turn motion off |
| `3d/portraits.mjs` | the teachers and the team, from the cut-out photos in `photos-src/team/` |
| `tools/brand.mjs` | the logo mark and the icons |
| `3d/og.mjs` | the picture a shared link shows |

## Hosting

Any static host: build with `npm ci && npm run build`, serve `out/`. `NEXT_PUBLIC_SITE_URL` sets the site's address and defaults to `https://www.ebhath.org`.
Old links (`/research-programs`, `/testimonials`) are redirected in `vercel.json`; another host needs the same two rules.
