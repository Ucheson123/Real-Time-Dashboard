# Frontend Wizards Stage 5: Real-Time Analytics Dashboard

## 🚀 Overview
A high-performance, real-time data visualization platform built with Vue 3, Vite, and ECharts. It simulates a live DevOps monitoring terminal handling continuous data streams without UI blockages.

## 🛠️ Tech Stack & Architecture Decisions
* **Vue 3 (Composition API):** Chosen for its lightweight reactivity system.
* **Pinia:** Used for centralized state management to handle the incoming data stream predictably.
* **Apache ECharts:** Selected over Chart.js/Recharts because it renders via HTML5 Canvas. Canvas is significantly more performant than manipulating DOM SVGs when handling high-frequency data updates.
* **Tailwind CSS v4:** Used for rapid, maintainable styling of the terminal UI.

## ⚡ Rendering Optimization Strategy
* **Memory Leak Prevention:** The mock data interval (`useIntervalFn`) automatically clears itself upon component unmount.
* **Data Capping:** The Pinia store restricts the data array to a maximum of 150 entries via `Array.prototype.shift()`. This ensures the DOM and Chart do not get bloated over time, preventing browser freezing.
* **Computed Properties:** Employed heavily to format and reverse data streams only when dependencies change, avoiding unnecessary recalculations on every render tick.

## ⚙️ Setup Instructions
1. Clone the repository
2. Run `npm install`
3. Run `npm run dev`