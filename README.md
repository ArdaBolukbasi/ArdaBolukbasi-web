# 🚀 Arda Bölükbaşı | Premium Portfolio

![Project Banner](https://img.shields.io/badge/Status-Live-success?style=for-the-badge) ![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js) ![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript) ![Firebase](https://img.shields.io/badge/Firebase-Verified-orange?style=for-the-badge&logo=firebase) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)

> A bilingual developer portfolio built with Next.js and Firebase. The home page features Crow, a link auditing and visual evidence platform.

[**🌐 Visit Live Site**](https://ardabolukbasi-web.pages.dev)

---

## ✨ Features

### 🎨 Portfolio designs

Workbench is the home page. Its desktop includes the interactive profile card and opens the single-page Bölükbaşı Gazetesi in an app window. The demo index at `/tasarimlar` links to each standalone design.

### ⚡ Technical Excellence
- **Next.js 16 App Router:** Prerendered portfolio pages and static export.
- **Firebase Backend:** Real-time data syncing for Projects, Blogs, and Certificates via `Firestore`.
- **Admin Dashboard:** Secure (`/admin`) panel to fully manage content without code changes:
  - **Projects:** Add, edit, delete, and **reorder** (Drag & Drop / Arrows) projects.
  - **Blogs & Certificates:** Full CRUD + Sorting support.
  - **CV Management:** Upload and update CV PDFs directly from the browser.
- **Bilingual System:** Roboust `LanguageContext` for instant Turkish/English switching.
- **SEO Optimized:** Dynamic metadata, OpenGraph tags, and Google Search Console verification (`1PHJhKQ...`).

---

## 🛠️ Tech Stack

| Category | Technologies |
|----------|--------------|
| **Framework** | Next.js 16 (React) |
| **Language** | TypeScript |
| **Styling** | TailwindCSS, Framer Motion, Lucide Icons |
| **Backend** | Firebase (Firestore, Auth, Storage) |
| **Deployment** | Cloudflare Pages / Vercel |

---

## 🚀 Getting Started

Clone the repository and install dependencies to run locally:

```bash
# Clone the repo
git clone https://github.com/ArdaBolukbasi/ArdaBolukbasi-web.git

# Install packages
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the project.

---

## 🛡️ Admin Panel

Open `/admin` to manage the profile, links, contact copy, projects, certificates, writing, videos and both CVs. In development on localhost, **Yerel önizlemeyi düzenle** saves an editable preview in the current browser.

For live editing, enable Firebase Authentication's email/password sign-in and create the owner's account. The username `arda` maps to `arda@ardabolukbasi.com` by default. To use a different email, set `NEXT_PUBLIC_PORTFOLIO_ADMIN_EMAIL` before building. Grant the intended account the `portfolioAdmin: true` custom claim using the Firebase Admin SDK from a trusted environment. Publish the Firestore rules and sign in again after changing claims.

### Project videos

In **Videolar** in the admin panel, add a direct MP4 URL or a path such as `/videos/crow.mp4`. The panel stores the title, cover and URL in Firestore.

To host the video with the site, copy the MP4 into `public/videos` and rebuild before publishing. The Workbench also lists these bundled files automatically. Use `crow.mp4` for Crow's default title and cover image.

### Firebase Hosting

Run `npm run build` and deploy the static export with `firebase deploy --project ardabolukbasicom --only hosting`. The Hosting configuration serves `out`. Live Firestore rules are published separately.

---

## 📬 Contact

**Arda Bölükbaşı**  
Software Developer - Istanbul, TR  

[LinkedIn](https://linkedin.com/in/ardabolukbasi) • [GitHub](https://github.com/ArdaBolukbasi) • [Email](mailto:ardabolukbasi@example.com)

---

<p align="center">
  Built with ❤️ using <strong>Next.js</strong> & <strong>Coffee</strong>.
</p>
