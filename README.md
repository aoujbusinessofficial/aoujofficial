<div align="center">

<!-- Animated Hero Banner -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f0f0f,50:2c241b,100:8c6d46&height=220&section=header&text=AOUJ&fontSize=70&fontColor=f5efe6&animation=fadeIn&fontAlignY=38&desc=Luxury%20Fashion%20E-Commerce%20Platform&descAlignY=62&descSize=20" width="100%" alt="AOUJ Luxury Fashion Banner" />

<!-- Animated Typing Subtitle -->
<a href="https://git.io/typing-svg">
  <img src="https://readme-typing-svg.demolab.com?font=Playfair+Display&weight=600&size=22&duration=3000&pause=1000&color=8C6D46&center=true&vCenter=true&width=650&lines=Editorial+Luxury+Fashion+Storefront;Full-Stack+Next.js+16+%2B+Supabase+Atelier;Seamless+Shopping%2C+Wishlist+%26+Order+Tracking;Protected+Admin+Portal+%26+Transactional+Emails" alt="Typing SVG" />
</a>

<br/>

<!-- Tech Stack Badges -->
![Next.js](https://img.shields.io/badge/Next.js-16.3.8-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.2.8-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-14.x-0055FF?style=for-the-badge&logo=framer&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%26_RLS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)

</div>

---

## ✨ Overview

**AOUJ** is a modern, full-stack luxury fashion e-commerce storefront and atelier admin portal built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, and **Supabase**. Designed with an editorial aesthetic, smooth animations, and secure role-based architecture.

<div align="center">

| Atelier & Couture | Luxury Editorial | Timeless Craft |
| :---: | :---: | :---: |
| <img src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=400&h=500&q=80" width="260" height="325" alt="Luxury Fashion Atelier" /> | <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=400&h=500&q=80" width="260" height="325" alt="Luxury Editorial" /> | <img src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=400&h=500&q=80" width="260" height="325" alt="Timeless Craft" /> |

</div>

---

## 🚀 Features

### 🛍️ Editorial Storefront
- **Animated Home Page:** Hero carousel with smooth transitions, category showcase (**Women**, **Girls**, **Family**), **New Arrivals**, brand benefits, Instagram gallery, and newsletter signup.
- **Brand & Info Pages:** Dedicated `/about`, `/about-us`, and `/contact` pages with interactive contact form inquiries.
- **Responsive & Motion-Rich UI:** Crafted with **Tailwind CSS v4**, **Framer Motion**, and **Lucide React** icons.

### 👗 Product Catalog & Details
- **Filterable Catalog (`/products`):** Browse and filter luxury collections seamlessly.
- **Rich Product Pages (`/products/[id]`):** Interactive color swatches, fabric guarantee badges, customer reviews, and recently viewed items.

### 🛒 Shopping, Wishlist & Order Tracking
- **Persistent Cart (`/cart`):** Context-backed shopping cart with real-time quantity and total updates.
- **Wishlist (`/wishlist`):** Save favorite pieces for later.
- **Order Tracking (`/track-order`):** Track order status in real time, plus invoice and return modals.

### 👤 Customer Accounts
- **Authentication & Profiles:** Full registration, login, and account management (`/account`, `/login`, `/register`, `/signup`).
- **Secure Sessions:** Powered by Supabase Auth & custom session/crypto helpers.

### 🛡️ Admin Portal (`/admin`)
- **Protected Dashboard:** Role-gated admin interface with sidebar navigation.
- **Full Store Management:** Manage **Products**, **Orders**, **Promos**, **Users**, and **Admin Profile**.

### 🔌 API Routes (`src/app/api/`)
- `/api/admin` — Admin operations & management
- `/api/auth` — Authentication & session handling
- `/api/contact` — Contact form inquiries
- `/api/orders` — Order creation and tracking
- `/api/reviews` — Product reviews
- `/api/send-email` — Transactional emails via **Nodemailer**

### 🔍 SEO & Performance
- Dynamic `sitemap.ts` and `robots.ts`
- JSON-LD structured data (`src/lib/seo/structuredData.ts`)

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `16.3.8` (App Router) |
| **UI & Animations** | React `19.2.8`, Tailwind CSS `^4`, Framer Motion `^14`, Lucide React |
| **Backend & Database** | Supabase (`@supabase/supabase-js`, `@supabase/ssr`) with Row-Level Security (RLS) |
| **Email** | Nodemailer (`^10.1.2`) |
| **Language** | TypeScript `^5` |

---

## ⚡ Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key-here
# Optional: only for secure server environments
# SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key-here
```

### 3. Database Setup
Run the SQL scripts in `supabase/` in your Supabase SQL editor to set up tables, RLS policies, storage buckets, and seed data:
- `supabase/schema.sql`
- `supabase/seed_products.sql`
- `supabase/enable_rls_policies.sql` / `supabase/strict_rls_security.sql`
- `supabase/storage_setup.sql`

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

---

## 📁 Project Structure

```text
src/
├── app/            # Next.js App Router pages, layouts, and API routes
├── components/     # UI, home, product, layout, invoice, and admin components
├── context/        # React Contexts (Auth, AdminAuth, Cart, Wishlist)
├── data/           # Static categories, navigation, content, and fallback data
├── lib/            # Supabase clients, auth crypto/session, and SEO helpers
└── services/       # Business logic (admin, auth, catalog, email, orders)
supabase/           # SQL schemas, RLS policies, and seed scripts
```

---

## ✦ Credit

<div align="center">

**Credit goes to M Bilal**

[![Gmail](https://img.shields.io/badge/Gmail-bilalfaz666%40gmail.com-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:bilalfaz666@gmail.com)

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:8c6d46,50:2c241b,100:0f0f0f&height=120&section=footer" width="100%" alt="Footer Wave" />

</div>
