# Interactive Wall Calendar Component

This project is a frontend-only React + Vite implementation of an interactive wall calendar inspired by a physical hanging calendar design.

## What is implemented

- Wall calendar aesthetic with:
	- Spiral binding top strip
	- Hero image panel with geometric accent shape
	- Paper-like notes and date grid section
- Date range selection:
	- Click once to set start date
	- Click a second date to set end date
	- Clear visual states for start/end boundaries and in-between days
- Notes support:
	- Monthly notes (per month)
	- Notes tied to selected date range
	- Persistence with `localStorage` (no backend)
- Responsive behavior:
	- Desktop: split notes/calendar layout
	- Mobile: stacked layout with touch-friendly day cells
- Extra polish:
	- Month navigation and "Jump to Today"
	- Lightweight holiday markers
	- Entrance animation and hover interactions

## Tech stack

- React
- Vite
- Tailwind installed in project (component styling is custom CSS for pixel-level calendar styling)

## Run locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## Design and UX choices

- The top image acts as the visual anchor, while the date grid remains dominant and usable.
- Notes are intentionally integrated into the same "paper" section to mimic practical wall calendar use.
- Range selection follows a simple, predictable interaction model suitable for both mouse and touch input.
- Data persistence is strictly client-side to match frontend-only challenge scope.
