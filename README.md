<div align="center">

<img src="public/logo-bookbridge.svg" alt="BookBridge logo" width="380" />

### Buy, sell, auction, and exchange used books — bridging readers to their next favourite story.

A full-stack, community-driven book marketplace built with Next.js, TypeScript, MongoDB, and Tailwind CSS.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-6D28D9?style=for-the-badge)](LICENSE)

[Features](#-features) · [Tech Stack](#-tech-stack) · [Getting Started](#-getting-started) · [Environment](#-environment-variables) · [Demo Accounts](#-demo-accounts) · [License](#-license)

</div>

---

## 📖 About

**BookBridge** connects readers in a community-driven marketplace where they can buy, sell, auction, and exchange second-hand books. It bundles real-time chat, AI-powered exchange matching, seller analytics, admin moderation, wishlists, reviews, and secure checkout into one polished experience — so finding (or passing on) your next read is as smooth as turning a page.

The project is built on the modern **Next.js App Router** with a typed API layer, **MongoDB/Mongoose** models, **NextAuth** authentication, **Socket.IO** real-time messaging, **Cloudinary** image hosting, and **Google Gemini** for smart book matching and listing auto-fill.

---

## ✨ Features

- 🛒 **Marketplace** — browse, search, filter, and purchase second-hand books
- 🔨 **Live auctions** — place bids in real time with countdown timers
- 🔁 **AI-powered exchange matching** — Gemini suggests swaps based on wishlists and inventory
- 💬 **Real-time chat** — buyer ↔ seller messaging over Socket.IO
- 📊 **Seller dashboard** — analytics, charts, order management, and listing controls
- 🛡️ **Admin moderation** — approve listings, moderate users, and manage moderators
- ❤️ **Wishlist** — save books and get matched for exchanges
- ⭐ **Reviews & ratings** — build trust through seller feedback
- 📦 **Order tracking** — escrow-style status bar and delivery timeline
- 💳 **Secure payments** — PayHere integration with sandbox support
- 🔐 **Authentication** — email/password + role-based access (user, seller, moderator, admin)

---

## 🧱 Tech Stack

| Layer          | Technology                                                            |
| -------------- | --------------------------------------------------------------------- |
| Framework      | [Next.js 16](https://nextjs.org/) (App Router)                        |
| Language       | [TypeScript](https://www.typescriptlang.org/)                         |
| UI / Styling   | [React 19](https://react.dev/), [Tailwind CSS 4](https://tailwindcss.com/) |
| Database       | [MongoDB](https://www.mongodb.com/) via [Mongoose 9](https://mongoosejs.com/) |
| Auth           | [NextAuth.js](https://next-auth.js.org/) + bcrypt                     |
| Realtime       | [Socket.IO](https://socket.io/)                                       |
| AI             | [Google Gemini](https://ai.google.dev/) (`@google/generative-ai`)     |
| Media          | [Cloudinary](https://cloudinary.com/)                                 |
| Charts         | [Chart.js](https://www.chartjs.org/) + react-chartjs-2                |
| Payments       | [PayHere](https://www.payhere.lk/)                                    |
| Validation     | [Zod](https://zod.dev/)                                               |

---

## 📁 Project Structure

```text
bookbridge/
├── app/
│   ├── api/                 # Route handlers (REST API)
│   │   ├── auth/            # NextAuth + signup
│   │   ├── books/ bids/     # Listings & auctions
│   │   ├── chat/            # Messaging
│   │   ├── orders/ payment/ # Checkout & tracking
│   │   ├── admin/           # Moderation endpoints
│   │   └── ai/              # Gemini match & autofill
│   ├── components/          # Shared UI components
│   ├── pages/               # App route pages (home, browse, dashboards…)
│   ├── models/              # Mongoose schemas (Book, User, Order…)
│   ├── lib/                 # Auth, DB, socket helpers
│   ├── context/             # React context (auth)
│   ├── globals.css          # Theme + Tailwind
│   └── layout.tsx           # Root layout & metadata
├── public/                  # Static assets, fonts, logo
├── scripts/seed.ts          # Sample data seeder
├── server.ts                # Custom Socket.IO server
├── types/                   # Global TypeScript types
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20+ (Node 24 recommended)
- **npm**
- A **MongoDB** database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- *(Optional)* Cloudinary, Google Gemini, and PayHere accounts for those features

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
cp .env.example .env.local   # or create .env.local manually (see below)

# 3. Seed sample data (optional but recommended)
npm run seed

# 4. Start the dev server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

> **Realtime chat:** run the socket server in a second terminal with `npm run dev:socket`.

### Production

```bash
npm run build
npm start
```

---

## 🔐 Environment Variables

Create a `.env.local` in the project root:

```env
# Database
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/bookbridge

# Auth
NEXTAUTH_SECRET=your_session_secret
NEXTAUTH_URL=http://localhost:3000

# Cloudinary (image uploads)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset

# Google Gemini (AI matching & autofill)
GEMINI_API_KEY=your_gemini_api_key

# PayHere (payments — optional)
PAYHERE_MERCHANT_ID=your_merchant_id
PAYHERE_SECRET=your_payhere_secret
PAYHERE_SANDBOX=true
```

| Variable | Required | Description |
| --- | :---: | --- |
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `NEXTAUTH_SECRET` | ✅ | Secret used to sign sessions |
| `NEXTAUTH_URL` | ✅ | Base URL of the app |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | ⬜ | Cloudinary cloud name |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | ⬜ | Cloudinary upload preset |
| `GEMINI_API_KEY` | ⬜ | Enables AI matching / autofill |
| `PAYHERE_MERCHANT_ID` / `PAYHERE_SECRET` | ⬜ | Enables PayHere checkout |

---

## 👤 Demo Accounts

After running `npm run seed`, you can sign in with:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@bookhaven.lk` | `Password123` |
| Admin | `dumindu@bookhaven.lk` | `helloworld123` |
| Moderator | `moderator@bookhaven.lk` | `Password123` |
| Seller / Buyer | `kavindu.perera@gmail.com` | `Password123` |

> Demo emails use the legacy `@bookhaven.lk` domain and are kept as-is so seeded logins keep working.

---

## 🧪 Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run dev:socket` | Start the Socket.IO server |
| `npm run build` | Build for production |
| `npm start` | Run the production server |
| `npm run lint` | Lint the codebase |
| `npm run seed` | Seed the database with sample data |

---

## 🎨 Theme

The UI uses a **purple + yellow** palette defined as Tailwind theme tokens in `app/globals.css`:

| Token | Color |
| --- | --- |
| `--color-purple` | `#6D28D9` |
| `--color-purple-light` | `#7C3AED` |
| `--color-purple-dark` | `#4C1D95` |
| `--color-gold` | `#FACC15` |
| `--color-gold-light` | `#FDE047` |
| `--color-gold-dark` | `#EAB308` |
| `--color-bg` | `#F5F1FC` |

---

## 🤝 Contributing

Contributions are welcome! To get started:

1. Fork the repository
2. Create a feature branch — `git checkout -b feature/your-feature`
3. Commit your changes — `git commit -m "feat: add your feature"`
4. Push the branch — `git push origin feature/your-feature`
5. Open a Pull Request

Please keep the code typed, linted, and consistent with the existing patterns.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Built with ❤️ for book lovers · **BookBridge**

</div>
