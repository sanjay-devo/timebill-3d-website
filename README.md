# TimeBill — 3D Landing Page

An immersive, scroll-driven 3D landing page for **TimeBill**, the time tracking and invoicing app.
**Track every minute. Bill every hour.**

🔗 **Live:** https://sanjay-devo.github.io/timebill-3d-website/

## The story
One continuous Three.js scene plays as you scroll:
**clock → shatters into lost hours → reassembles into a running timer → time-entry cards → invoice → stamped PAID.**

## Tech
- **Three.js** (r160) — procedural 3D scene, instanced fragments, canvas-textured cards and invoice
- **GSAP + ScrollTrigger** — pinned, scrubbed scroll timelines
- **Lenis** — smooth scrolling, synced to the GSAP ticker
- Zero build step: ES modules + import map, served straight by GitHub Pages

## Sections
Navbar · Hero · Problem · Solution · Features · How it works (horizontal scroll) · Product preview · Social proof · Pricing · FAQ · Final CTA · Footer

## Run locally
```bash
git clone https://github.com/sanjay-devo/timebill-3d-website.git
cd timebill-3d-website
python3 -m http.server 8080   # or: npx serve .
# open http://localhost:8080
```

## Structure
```
index.html          markup + import map
styles/main.css     design system, layout, responsive
src/main.js         Lenis + GSAP/ScrollTrigger wiring, UI interactions
src/scene.js        Three.js scene, objects and scroll-driven state
docs/PRD.md         product requirements
```

## Accessibility & performance
- `prefers-reduced-motion` disables smooth scroll and heavy motion
- Canvas is `aria-hidden`; all content is real HTML
- Adaptive pixel ratio, lighter scene on mobile, render pauses when the tab is hidden
- Falls back gracefully when WebGL is unavailable

## License
MIT
