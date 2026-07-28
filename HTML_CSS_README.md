# 🎨 World of Vasra — HTML & CSS Design System Documentation

Welcome to the dedicated **HTML & CSS Design System Documentation** for **World of Vasra**. This document contains the full specification of the frontend HTML architecture, CSS custom properties (design tokens), glassmorphism layer standards, UI component styles, and typography.

---

## 📑 Table of Contents
1. [HTML Architecture (`index.html`)](#1-html-architecture-indexhtml)
2. [Master CSS Design System Tokens (`src/index.css`)](#2-master-css-design-system-tokens-srcindexcss)
3. [Navbar & Navigation Overlay (`src/components/layout/Navbar.css`)](#3-navbar--navigation-overlay-srccomponentslayoutnavbarcss)
4. [Poster Buy Contact Modal Styles (`src/components/common/BuyContactModal.css`)](#4-poster-buy-contact-modal-styles-srccomponentscommonbuycontactmodalcss)
5. [Admin Management Panel Styles (`src/pages/admin/Admin.css`)](#5-admin-management-panel-styles-srcpagesadminadmincss)
6. [Typography System](#6-typography-system)

---

## 1. HTML Architecture (`index.html`)

The HTML foundation provides accessibility meta tags, Google Fonts pre-connections, Bootstrap Icons stylesheet, and the mounting container `#root` for the React Single Page Application.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>World of Vasra — Where Quality Is Felt, Not Told.</title>
  <meta name="description" content="World of Vasra — Premium clothing brand. Elevate your style with handcrafted fashion where quality is felt, not told." />
  
  <!-- Icon Libraries -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/bootstrap-icons.css" rel="stylesheet" />
  
  <!-- Luxury Google Typography -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
  
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
</head>
<body>
  <!-- React Mount Point -->
  <div id="root"></div>
  
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>
```

---

## 2. Master CSS Design System Tokens (`src/index.css`)

```css
/* ═══════════════════════════════════════════════════
   WORLD OF VASRA — Design System
   Premium Dark + Gold E-Commerce Theme
   ═══════════════════════════════════════════════════ */

:root {
  /* Brand Luxury Gold Palette */
  --gold:         #C9A441;
  --gold-light:   #E2C06A;
  --gold-dark:    #9A7820;
  --gold-glow:    rgba(201,164,65,.18);
  --gold-glass:   rgba(201,164,65,.08);
  --border-gold:  rgba(201,164,65,.25);

  /* Typography / Silver */
  --silver:       #D4D4D4;
  --silver-mid:   #999999;
  --silver-dark:  #666666;

  /* Dark Glass & Surface Elevation */
  --black:        #080808;
  --surface-0:    #0d0d0d;
  --surface-1:    #141414;
  --surface-2:    #1c1c1c;
  --surface-3:    #242424;
  --border:       rgba(255,255,255,.07);
  --glass-bg:     rgba(20,20,20,.55);
  --glass-border: rgba(255,255,255,.09);

  /* System Status Colors */
  --green:        #4CAF50;
  --red:          #ff6b6b;
  --amber:        #f0a744;
  --teal:         #38bdf8;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }

body {
  background-color: var(--black);
  color: var(--silver);
  font-family: 'DM Sans', sans-serif;
  font-weight: 300;
  min-height: 100vh;
  overflow-x: hidden;
  line-height: 1.6;
}

/* Background Radial Gold Ambient Light */
body::after {
  content: '';
  position: fixed; top: -20vh; right: -15vw;
  width: 60vw; height: 60vw;
  background: radial-gradient(circle, rgba(201,164,65,.05) 0%, transparent 65%);
  pointer-events: none; z-index: 0;
}

#root { position: relative; z-index: 1; }

h1,h2,h3,h4,h5,h6 {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-weight: 300;
  letter-spacing: .04em;
}

a { text-decoration: none; color: inherit; }

/* Layout Utilities */
.container { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
.d-flex { display: flex; }
.d-grid { display: grid; }
.items-center { align-items: center; }
.justify-between { justify-content: space-between; }
.w-full { width: 100%; }

.grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; }
.grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }

/* Glassmorphism Card Container */
.glass-card {
  background: var(--glass-bg);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  border: 1px solid var(--glass-border);
  border-radius: 20px;
  padding: 32px;
}

/* Primary Vasra Gold Button */
.btn-vasra {
  background: linear-gradient(135deg, var(--gold-dark) 0%, var(--gold) 60%, var(--gold-light) 100%);
  color: #080808;
  border: none;
  font-family: 'DM Sans', sans-serif;
  font-weight: 600;
  font-size: 0.78rem;
  letter-spacing: 2px;
  text-transform: uppercase;
  border-radius: 10px;
  padding: 12px 24px;
  cursor: pointer;
  transition: opacity .2s, box-shadow .2s, transform .15s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-vasra:hover {
  box-shadow: 0 0 20px var(--gold-glow);
  transform: translateY(-2px);
}

/* Secondary Gold Outline Button */
.btn-outline-vasra {
  background: transparent;
  color: var(--silver);
  border: 1px solid var(--border-gold);
  font-family: 'DM Sans', sans-serif;
  font-size: 0.78rem;
  letter-spacing: 2px;
  text-transform: uppercase;
  border-radius: 10px;
  padding: 11px 22px;
  cursor: pointer;
  transition: all .2s ease;
}

.btn-outline-vasra:hover {
  border-color: var(--gold);
  color: var(--gold-light);
  background: var(--gold-glass);
}
```

---

## 3. Navbar & Navigation Overlay (`src/components/layout/Navbar.css`)

```css
.navbar {
  position: sticky;
  top: 0;
  z-index: 1000;
  background: rgba(13, 13, 13, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border);
  padding: 16px 0;
}

.navbar-brand {
  font-family: 'Cormorant Garamond', serif;
  font-size: 1.5rem;
  font-weight: 300;
  letter-spacing: 2px;
  color: var(--silver);
}

.vasra-accent {
  color: var(--gold);
  font-weight: 600;
}

.nav-link {
  color: var(--silver-mid);
  font-size: 0.85rem;
  letter-spacing: 1px;
  text-transform: uppercase;
  transition: color 0.2s ease;
}

.nav-link:hover, .nav-link.active {
  color: var(--gold);
}

/* Mobile Slide-out Drawer */
.mobile-drawer {
  position: fixed;
  top: 0; left: 0; bottom: 0;
  width: 300px;
  background: var(--surface-1);
  border-right: 1px solid var(--border);
  z-index: 10000;
  transform: translateX(-100%);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 24px;
}

.mobile-drawer.open {
  transform: translateX(0);
}
```

---

## 4. Poster Buy Contact Modal Styles (`src/components/common/BuyContactModal.css`)

```css
.buy-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.buy-modal-card {
  position: relative;
  width: 100%;
  max-width: 440px;
  background: radial-gradient(circle at 50% 0%, #1a160d 0%, #0d0c0a 60%, #050505 100%);
  border: 1.5px solid var(--gold);
  border-radius: 20px;
  padding: 36px 28px 30px;
  box-shadow: 
    0 0 35px rgba(201, 164, 65, 0.25),
    0 25px 60px rgba(0, 0, 0, 0.9);
  text-align: center;
}

/* Gold Metallic Corner Accents */
.corner-accent {
  position: absolute;
  width: 12px;
  height: 12px;
  border: 2px solid var(--gold-light);
  pointer-events: none;
}
.corner-accent.top-left { top: 8px; left: 8px; border-right: none; border-bottom: none; }
.corner-accent.top-right { top: 8px; right: 8px; border-left: none; border-bottom: none; }
.corner-accent.bottom-left { bottom: 8px; left: 8px; border-right: none; border-top: none; }
.corner-accent.bottom-right { bottom: 8px; right: 8px; border-left: none; border-top: none; }

.main-brand-title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 2.8rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  background: linear-gradient(180deg, #FFFFFF 0%, #D4D4D4 45%, #999999 75%, #C9A441 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.contact-glass-box {
  background: rgba(30, 28, 25, 0.45);
  border: 1px solid rgba(201, 164, 65, 0.3);
  backdrop-filter: blur(16px);
  border-radius: 16px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.icon-circle {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 1.5px solid var(--gold);
  background: radial-gradient(circle, #2a2415 0%, #12100a 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gold-light);
}
```

---

## 5. Admin Management Panel Styles (`src/pages/admin/Admin.css`)

```css
.admin-layout {
  display: grid;
  grid-template-columns: 220px 1fr;
  min-height: 100vh;
  background: var(--black);
}

.admin-sidebar {
  background: var(--surface-1);
  padding: 28px 0;
  border-right: 1px solid var(--border);
  position: sticky;
  top: 0;
  height: 100vh;
}

.admin-nav-link:hover, .admin-nav-link.active {
  color: var(--gold);
  background: var(--gold-glass);
  border-left-color: var(--gold);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  background: var(--surface-1);
  border-radius: 12px;
  overflow: hidden;
}

.data-table th, .data-table td {
  padding: 14px 20px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}
```

---

## 6. Typography System

| Usage | Font Family | Weights | Letter Spacing |
| :--- | :--- | :--- | :--- |
| **Brand Headings & Titles** | `Cormorant Garamond`, serif | `300` (Light), `600` (SemiBold), `700` (Bold) | `0.04em` to `0.12em` |
| **Body & UI Controls** | `DM Sans`, sans-serif | `300` (Light), `400` (Regular), `500` (Medium), `600` (SemiBold) | `normal` to `0.3em` |
