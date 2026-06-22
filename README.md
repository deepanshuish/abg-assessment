# Easecruit | Talent Assessment Hub

A premium, highly interactive candidate performance dashboard and mock assessment engine. Built using a modern dark-mode-first glassmorphic UI, it showcases visual candidate analytics, real-time tests, interactive score progress indicators, and dynamic state transitions.

## Live Demo features

- **Dynamic Theme System**: Seamless toggle between sleek obsidian dark mode and clean slate light mode.
- **Dynamic SVG Charting**: A custom, lightweight 4-dimension radar/polygon chart generated in real-time using vanilla JS and CSS variables.
- **Interactive Mock Assessment Engine**:
  - Ticking countdown timer with warning colors when time runs short.
  - Dynamic progress tracking (questions completed out of 10).
  - Modern multiple-choice cards with hover transformations and active status indicators.
- **Live Scoring & Detailed Metrics**:
  - Circular progress ring showing final score.
  - Interactive skill-wise rating bars.
  - Recruiter recommendation feedback based on scoring tiers.
- **Interactive Dashboard State Progression**: Completing the pending Frontend Engineering assessment updates the dashboard stats (completion counts, score display, progress bars) and unlocks the next level test (System Architecture).

## Tech Stack

- **Structure**: Semantic HTML5 (with strict single `<h1>` outline hierarchy and custom a11y labels).
- **Styling**: Vanilla CSS3 (utilizing custom variables, CSS grids, flexbox, glassmorphic layout principles, and subtle CSS transitions).
- **Logic**: Vanilla ES6+ JavaScript (compiled structure for timer callbacks, event listeners, state tracking, and vector SVG injection).
- **Icons**: [Lucide Icons Library](https://lucide.dev/) via CDN.
- **Fonts**: [Google Fonts: Outfit & Inter](https://fonts.google.com/).

## Getting Started

### Prerequisites

No compilers, node modules, or environment dependencies are required! The project runs directly in the browser.

### Option 1: Direct Execution
Simply open the `index.html` file in any modern web browser:
```bash
open index.html
```

### Option 2: Local HTTP Server (Recommended)
To run in a clean server environment, you can launch a quick static server from the terminal:

**Using Python:**
```bash
python3 -m http.server 8080
```
Then visit `http://localhost:8080` in your browser.

**Using npm/Node:**
```bash
npx live-server
```
This will automatically launch the project at `http://127.0.0.1:8080` and enable auto-reload on changes.
