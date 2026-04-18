# Anga Vihar Restaurant - Premium Digital Experience

A modern, high-conversion restaurant website built with React, GSAP, and Supabase.

## Features

- **Premium UI/UX**: Scroll-based storytelling using GSAP & ScrollTrigger.
- **AI Sales Agent**: Proactive AI assistant designed with conversion psychology.
- **Admin Dashboard**: Full CRUD for Menu, Hero Section, Offers, and AI Knowledge.
- **Real-time Backend**: Powered by Supabase for data and authentication.
- **Conversion Focused**: High CTA visibility, exit-intent popups, and trust-building social proof.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS (v4)
- **Animations**: GSAP (GreenSock)
- **Backend / Auth**: Supabase
- **Icons**: Lucide React

## Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/lordporus/anga-vihar-demo.git
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file based on `.env.example`:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run Development Server**:
   ```bash
   npm run dev
   ```

## Admin Panel

Access the admin panel at `/login`. Use your Supabase Auth credentials (ensure your user has the `admin` role in your database logic if applicable, or modify the protection in `src/App.tsx`).

---
Built with ❤️ for Anga Vihar Restaurant.
