# PestAI Dashboard

A React + Tailwind recreation of the PestAI dashboard design, split into small, reusable components.

## Setup

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

To build for production:

```bash
npm run build
```

## Project structure

```
src/
  App.jsx                     # Layout: assembles all widgets in a grid
  index.css                   # Tailwind directives + global styles
  main.jsx                    # React entry point
  components/
    Card.jsx                  # Shared card wrapper (used by most widgets)
    Sidebar.jsx                # Left nav + AI Co-Pilot promo
    Topbar.jsx                 # Logo, live status, search, user menu
    StatsRow.jsx                # Row of 4 KPI stat cards
    StatCard.jsx                # Single KPI stat card
    OrchardHeatmap.jsx          # Trap heatmap with legend + controls
    TodaysInsights.jsx          # AI Co-Pilot insights list
    DetectionsChart.jsx         # Area chart (recharts) with 24H/7D/30D toggle
    AlertStream.jsx              # Scrollable list of recent alerts
    SmartTrapStatus.jsx          # Table of trap sensors, battery/signal, status
    SpeciesBreakdown.jsx         # Donut chart (recharts) + legend
    FieldConditions.jsx          # Temperature/humidity/wind mini stats
    SystemHealth.jsx             # Footer strip of service status icons
```

## Notes

- Colors, spacing, and radii are defined as custom Tailwind tokens in `tailwind.config.js` under the `base` and `accent` color families — tweak those to adjust the whole theme at once.
- `OrchardHeatmap` and `DetectionsChart` use deterministic pseudo-random data generators so the layout is stable; swap those functions for real API data whenever you're ready.
- Charts use [recharts](https://recharts.org/); icons use [lucide-react](https://lucide.dev/).
- The layout is responsive: the sidebar collapses on screens below `lg`, and grids stack to a single column on mobile.
