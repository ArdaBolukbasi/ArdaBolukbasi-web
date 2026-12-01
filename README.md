# Arda Bölükbaşı · Portfolio

[Live portfolio](https://ardabolukbasi.com/) · [Design demos](https://ardabolukbasi.com/tasarimlar) · [GitHub profile](https://github.com/ArdaBolukbasi)

A bilingual software development portfolio built around an interactive desktop. Open project write-ups, read the newspaper, browse certificates and videos, or preview the Turkish and English résumés inside Workbench. On mobile, the same portfolio uses a phone-style home screen.

[![Workbench desktop with the projects window, profile card, and taskbar](docs/screenshots/workbench-desktop.jpg)](https://ardabolukbasi.com/)

## Workbench

- Move, resize, minimize, and reopen windows from the desktop taskbar. Use the command palette to jump to a section.
- Browse the Crow link-auditing case study, project galleries, certificates, and demo videos. Open the résumé in the desktop or the mobile viewer.
- Flip the hanging profile card to find contact links and a scannable QR code. The home screen also shows Istanbul time and current weather.
- Play the mini-games, including the eight-level Slingshot Lab, or interact with the desktop cat.

## Screenshots

<table>
  <tr>
    <th>Mobile home screen</th>
    <th>Bölükbaşı Gazetesi</th>
  </tr>
  <tr>
    <td align="center" valign="top">
      <a href="https://ardabolukbasi.com/"><img src="docs/screenshots/workbench-mobile.jpg" width="210" alt="Phone-style home screen with the profile card, widgets, and app icons" /></a>
    </td>
    <td align="center" valign="top">
      <a href="https://ardabolukbasi.com/tasarimlar/editorial"><img src="docs/screenshots/newspaper.jpg" width="560" alt="Bölükbaşı Gazetesi front page featuring the Crow case study" /></a>
    </td>
  </tr>
</table>

## Design demos

| Design | What to explore |
| --- | --- |
| [Workbench](https://ardabolukbasi.com/tasarimlar/console) | Interactive desktop and mobile home screen |
| [Bölükbaşı Gazetesi](https://ardabolukbasi.com/tasarimlar/editorial) | Single-page newspaper with project stories |
| [Switchboard](https://ardabolukbasi.com/tasarimlar/blueprint) | Project map and detail inspector |
| [Contact Sheet](https://ardabolukbasi.com/tasarimlar/studio) | Full-width project image exhibition |
| [Offset](https://ardabolukbasi.com/tasarimlar/offset) | Scroll-driven project stories and a hanging ID card |

## Local development

The site uses Next.js 16 App Router, TypeScript, Tailwind CSS, Framer Motion, and Lucide. Firebase Authentication and Firestore handle live content management, and Firebase Hosting serves the static export.

```bash
git clone https://github.com/ArdaBolukbasi/ArdaBolukbasi-web.git
cd ArdaBolukbasi-web
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run build` to generate the static site in `out/`.

## Content management

The `/admin` panel manages the profile, contact copy, projects, certificates, articles, videos, and both résumés. On localhost, **Yerel önizlemeyi düzenle** saves a local preview in the browser.

Live editing uses Firebase email/password authentication and Firestore rules that require the `portfolioAdmin` custom claim. Set `NEXT_PUBLIC_PORTFOLIO_ADMIN_EMAIL` before building if the owner account uses a different email. Grant the claim through the Firebase Admin SDK from a trusted environment and sign in again to refresh the account token.

Add a direct MP4 URL in the video editor, or bundle a video in `public/videos/` and rebuild. The video app automatically lists bundled MP4 files.

## Deployment

```bash
npm run build
firebase deploy --project ardabolukbasicom --only hosting
```

The Hosting configuration publishes `out/`. Firestore rules are deployed separately when they change.

## Contact

[LinkedIn](https://www.linkedin.com/in/ardabolukbasi/) · [GitHub](https://github.com/ArdaBolukbasi) · [Email](mailto:info@ardabolukbasi.com)
