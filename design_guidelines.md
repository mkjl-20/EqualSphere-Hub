# Equalsphere Hub - Design System & Guidelines (v2.0)

## 1. Core Philosophy: "Sanctuary & Safety"
Equalsphere is a **Progressive Web App (PWA)** designed as a safe, anonymous sanctuary for those experiencing injustice. The design focuses on **calming aesthetics**, **ultra-fast responsiveness**, and **mobile-first usability**.

---

## 2. Brand Identity: The "Equal Ring"
- **Logo**: A minimalist, high-definition SVG featuring an elegant **Equal Sign (=)** with a **Saturn-like celestial ring** circling it.
- **Meaning**: The "=" represents the core mission of equality, while the ring symbolizes a safe, protected boundary (the "sphere") for sharing sensitive stories.

---

## 3. Color System
**Palette**: Curated for trust, calm, and modern professionalism.

| Role | Tailwind Class | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Primary** | `bg-primary` | `#2563EB` | Base blue for main actions & branding |
| **Accent** | `text-primary` | `#3B82F6` | Glows, active states, and highlights |
| **Surface** | `bg-card` | `#FFFFFF` | Cards and modular panels |
| **Dark Base** | `bg-background`| `#020617` | Deep obsidian theme for Dark Mode |

**Dark Mode**: High-contrast obsidian base. Uses `#020617` for background and `#0f172a` for cards/panels.

---

## 4. Typography
- **UI & Controls**: `Inter` (Sans-serif) - Clean, neutral, and highly legible.
- **Reading Stories**: `Literata` (Serif) - Optimized for long-form comfort and empathy.

---

## 5. Interaction Patterns
### Floating Action Button (FAB)
- **Centralized Creation**: The "Share Story" action is moved to a single, consistent (+) button at the **bottom-right** of the screen.
- **Contextual Visibility**: Only appears on the **Community Feed (Home)** and **My Threads** pages to minimize clutter.
- **High Layering**: Positioned at `z-[60]` with a large `shadow-2xl` to stand out above all content.

### Multi-Step Story Creation
- **Progress Tracking**: Top-aligned step bars that double as **interactive back-navigation**.
- **Instant Feel**: Modal closes immediately on submission with an "instant" posting toast, while backend processing happens silently.

### AI Companion Experience
- **Mobile Optimized**: Expands to a **full-screen overlay** on mobile devices for focus.
- **Optimistic UI**: Messages appear instantly in the chat list. Artificial delays are removed for a snappy, high-performance feel.
- **Direct Access**: Accessible via a dedicated icon in the top navbar for one-tap convenience.

---

## 6. Iconography & Visuals
- **Library**: `Lucide React` (Style: 2px stroke, minimalist).
- **Toasts**: Relocated to the **top-center** for maximum visibility of system alerts.
- **Animations**: Staggered fade-ins and smooth transitions using `framer-motion` to make the app feel "alive".

---

## 7. Technical & Safety Architecture
- **Anonymity**: No tracking, IP-based temporary session IDs, and custom UUIDs.
- **Profanity Shield**: Real-time server-side masking of violent or hateful language.
- **Offline PWA**: Full Service Worker integration (`sw.js`) allowing the app to be installed to the home screen with a custom icon.
- **Fallback Mode**: In-memory database and local AI responses enable the app to run perfectly even without PostgreSQL or OpenAI API keys.

---

## 8. Development Organization
The codebase is strictly organized into clearly labeled domains:
- **`frontend/`**: All visual elements, React components, and styling assets.
- **`backend/`**: API routes, database logic, and the AI Companion engine.
- **`shared/`**: Database schemas and shared TypeScript types used by both systems.