# TimeBill Landing Page — PRD (v1.0)

## 1. Overview
A single-page, scroll-driven 3D landing page for **TimeBill**, a time tracking and billing app for freelancers, agencies and small teams. One continuous 3D scene (Three.js) tells the story "time → tracked work → paid invoice" as the user scrolls (GSAP ScrollTrigger), with buttery smooth scrolling (Lenis).

**One-line pitch:** Track every minute. Bill every hour. Get paid faster.

## 2. Goals & Success Metrics
| Goal | Metric | Target |
|---|---|---|
| Convert visitors | Primary CTA click-through ("Start free") | ≥ 6% |
| Hold attention | Scroll depth to pricing | ≥ 45% |
| Feel premium, stay fast | Lighthouse Performance (desktop / mobile) | ≥ 90 / ≥ 75 |
| Load quickly | LCP / CLS / INP | < 2.5s / < 0.1 / < 200ms |
| Accessible | Lighthouse Accessibility | ≥ 95 |

**Non-goals:** sign-up flow, dashboard, blog, multi-page routing, CMS, i18n (v1).

## 3. Target Audience
- Freelancers (designers, developers, consultants) billing hourly
- Small agencies (2–25 people) juggling clients and projects
- Ops/finance leads who chase timesheets and late invoices

**Pain points:** forgotten hours, manual invoicing, late payments, scattered tools.

## 4. Tech Stack
- **Build:** Vite + vanilla JS/TypeScript (ES modules)
- **3D:** Three.js (r160+), GLTFLoader + DRACOLoader, optional postprocessing (bloom, subtle)
- **Scroll animation:** GSAP 3 + ScrollTrigger (scrub timelines, pinned sections)
- **Smooth scroll:** Lenis, synced to GSAP ticker (`lenis.on('scroll', ScrollTrigger.update)`; `gsap.ticker.add(t => lenis.raf(t*1000))`; `gsap.ticker.lagSmoothing(0)`)
- **Styling:** CSS (custom properties) or Tailwind
- **Hosting:** GitHub Pages / Vercel from `sanjay-devo/timebill-3d-website`

## 5. Page Structure (single page, top to bottom)

### 5.1 Navbar (sticky, glass blur)
Logo · Features · How it works · Pricing · FAQ · **Start free** (CTA). Anchor links scroll via `lenis.scrollTo()`. Collapses to menu on mobile.

### 5.2 Hero — "Time, made tangible"
- **Headline:** Track every minute. Bill every hour.
- **Sub:** TimeBill turns your work hours into polished invoices automatically, so you get paid faster.
- **CTAs:** Start free (primary), Watch demo (secondary)
- **Trust line:** No credit card · Free for 1 user
- **3D:** A floating, glossy 3D clock/hourglass at center, slowly rotating, reacting to mouse (parallax tilt). Particles drift like time "grains".
- **Scroll cue:** animated mouse/chevron.

### 5.3 Problem — "Where did the hours go?" (pinned)
- Copy reveals line by line (ScrollTrigger scrub).
- **3D:** clock shatters into floating fragments/coins representing lost billable hours. Counter animates "₹/$ lost per month: 23 hours unbilled".

### 5.4 Solution / Transformation (pinned, signature moment)
- **3D:** fragments reassemble into a 3D timer → timer morphs into a stack of time-entry cards → cards fold into a single invoice document. Camera dollies along a spline as the user scrolls.
- Three caption steps synced to progress: **Track → Organize → Bill**.

### 5.5 Features (grid, 6 cards)
1. One-click timer (desktop, web, mobile)
2. Smart timesheets by client & project
3. Auto-generated invoices from tracked time
4. Multi-currency & tax (GST/VAT) support
5. Online payments & payment reminders
6. Reports: billable vs non-billable, profitability
- Cards fade/rise in with stagger; 3D scene shifts to subtle background mode (low-intensity orbiting objects).

### 5.6 How it works (3 steps, horizontal scroll on desktop)
Start timer → Review timesheet → Send invoice & get paid. Pinned horizontal scroll via ScrollTrigger; vertical stack on mobile.

### 5.7 Product preview
Dashboard mockup on a 3D laptop/screen plane; screen texture swaps as user scrolls (timer → reports → invoice).

### 5.8 Social proof
Stats row with count-up: "10,000+ hours tracked", "₹/$ 2M+ invoiced", "2x faster payments" (placeholders until real data). 3 testimonials; client logo strip (marquee).

### 5.9 Pricing (3 tiers, monthly/yearly toggle)
| Plan | Price | For |
|---|---|---|
| Free | $0 | 1 user, unlimited time tracking, 3 clients |
| Pro | $9/user/mo | Unlimited clients, invoices, payments, reports |
| Team | $19/user/mo | Team timesheets, approvals, roles, priority support |
Pro highlighted. Yearly = 2 months free. (Prices are placeholders.)

### 5.10 FAQ (accordion, 5–6 Qs)
Free plan limits · Data security · Integrations · Currencies & tax · Cancel anytime · Offline tracking.

### 5.11 Final CTA
"Your time is money. Start billing like it." + email input + Start free. **3D:** invoice stamped "PAID" with a satisfying scale/bloom pulse.

### 5.12 Footer
Logo, links (Product, Company, Legal), socials, © TimeBill.

## 6. 3D Scene Specification
- **One persistent WebGL canvas**, fixed behind content (`position: fixed; inset: 0; z-index: 0`), DOM content above.
- **Scene objects:** clock/timer, fragments (InstancedMesh), entry cards, invoice, particles (Points).
- **Camera:** path along CatmullRomCurve3; progress = master ScrollTrigger timeline.
- **Lighting:** HDRI environment (small, compressed) + 1 key directional light; MeshPhysicalMaterial (clearcoat) for premium gloss.
- **Interaction:** pointer parallax (lerped), hover glow on CTA-adjacent objects.
- **Assets:** GLB with Draco, total 3D payload ≤ 1.5 MB; textures KTX2/WebP ≤ 1024px.
- **Performance:** cap DPR at 1.75; pause render when tab hidden; `frustumCulled`; reduce particles on mobile; adaptive quality if FPS < 45.

## 7. Scroll & Motion
- Lenis: `duration 1.2`, easing expo-out, `smoothWheel: true`; touch uses native.
- GSAP ScrollTrigger: one master timeline per pinned section, `scrub: 1`; text reveals with SplitText-style per-line masks (or manual spans).
- `ScrollTrigger.refresh()` after fonts and models load.
- **prefers-reduced-motion:** disable Lenis, pinning and camera flights; show static 3D render image + fade-ins only.

## 8. Visual Design
- **Theme:** dark, premium. Background #0A0B10, surfaces #12141C, primary accent electric lime #C6F432 or indigo #6C5CE7 (pick one), secondary amber #FFB547 for "money" moments.
- **Type:** Display: "Clash Display"/"Space Grotesk"; Body: "Inter". Fluid type with clamp().
- **Layout:** 12-col grid, max-width 1280px, generous whitespace; glassmorphism cards (backdrop-blur, 1px borders at 8% white).
- **Micro-interactions:** magnetic CTA buttons, cursor-follow glow.

## 9. Responsive
- Desktop ≥1024: full 3D + pinning + horizontal scroll.
- Tablet 768–1023: simplified camera path, fewer particles.
- Mobile <768: lighter scene (no postprocessing, ~30% particles), vertical sections, no horizontal pin; poster image fallback if WebGL unavailable.

## 10. Accessibility & SEO
- Semantic HTML (header/main/section/footer), one H1, logical H2s.
- Canvas `aria-hidden="true"`; all meaning conveyed in text.
- Keyboard focus visible; contrast ≥ 4.5:1.
- Meta title/description, Open Graph + Twitter image, JSON-LD (SoftwareApplication), favicon set, sitemap.

## 11. Performance Budget
- JS ≤ 250 KB gzipped (Three tree-shaken, GSAP + ScrollTrigger, Lenis).
- Lazy-load 3D after hero text paint; show lightweight loader (progress % from LoadingManager) ≤ 1.5s.
- Fonts: preload, `font-display: swap`, subset.

## 12. Analytics
Events: cta_start_free (location), demo_click, pricing_toggle, plan_select, faq_open, scroll_25/50/75/100. Tool: Plausible or GA4.

## 13. Project Structure
```
timebill-3d-website/
  index.html
  src/
    main.js            // boot, Lenis + GSAP wiring
    scene/
      Scene.js         // renderer, camera, lights, loop
      objects/         // Clock, Fragments, Cards, Invoice, Particles
      cameraPath.js
    animations/
      sections.js      // ScrollTrigger timelines per section
    ui/                // navbar, pricing toggle, faq, counters
    styles/main.css
  public/models, public/textures, public/og.jpg
```

## 14. Milestones
1. **M1 Setup (Day 1):** Vite, Three, GSAP, Lenis wiring, layout skeleton.
2. **M2 Content (Day 2):** all sections with copy, responsive CSS.
3. **M3 3D (Days 3–4):** scene objects, camera path, scroll sync.
4. **M4 Polish (Day 5):** micro-interactions, reduced-motion, loader.
5. **M5 QA & Deploy (Day 6):** Lighthouse, cross-browser, GitHub Pages/Vercel.

## 15. Acceptance Criteria
- All 12 sections present and anchor-navigable.
- 3D story (clock → fragments → timer → cards → invoice → PAID) plays smoothly in both scroll directions.
- 55+ FPS on a mid-range laptop; usable on mid-range Android.
- Works in latest Chrome, Safari, Firefox, Edge; graceful fallback without WebGL.
- Reduced-motion mode works; Lighthouse targets in §2 met.

## 16. Open Questions
- Final brand color, logo and real pricing?
- Real stats/testimonials, or keep placeholders?
- CTA destination (sign-up URL or waitlist form)?
