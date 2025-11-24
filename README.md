# Bitcoin World Simulation 🌍📈

A real-time world simulation driven by live Bitcoin price fluctuations.

## Overview

This project simulates a living world where the economy, happiness, and technological progress are directly influenced by the real-world price of Bitcoin.

**Key Features:**
*   **Real-Time Simulation:** 25 minutes of real-time = 1 month in-game.
*   **Bitcoin Driven:** Positive price action boosts the economy; crashes cause crises.
*   **Narrative Engine:** Procedurally generated news stories based on world events.
*   **Offline Progression:** The world continues to evolve even when you close the browser (Catch-up mechanic).
*   **Observation Deck:** Track the world's age, population, and current Era (Modern, Cyber, Stellar).

## Tech Stack

*   **Frontend:** React (Vite)
*   **Styling:** Tailwind CSS
*   **Data:** CoinGecko API (for BTC price)
*   **Charts:** Recharts
*   **Icons:** Lucide React

## How to Run Locally

1.  Clone the repository:
    ```bash
    git clone https://github.com/YOUR_USERNAME/bitcoin-world-sim.git
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```

## Deployment (Free)

### Option 1: Vercel (Recommended)

1.  Push this code to your GitHub repository.
2.  Go to [Vercel.com](https://vercel.com) and sign up/login with GitHub.
3.  Click "Add New" -> "Project".
4.  Select your `bitcoin-world-sim` repository.
5.  Click "Deploy".
6.  Done! Your simulation will be live on the web.

### Option 2: GitHub Pages

1.  Update `vite.config.js` to set the base path (if needed).
2.  Run `npm run build`.
3.  Deploy the `dist` folder to the `gh-pages` branch.

## License

MIT
