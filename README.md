# Paris Transit Map

A mobile-first web application to visualize travel times and public transport itineraries in the Paris region.

This project uses the Navitia API for routing and isochrone calculations, overlaid on an interactive map powered by MapLibre GL.

## Features

- **Interactive Isochrone Map**: Visualize travel times from an origin point.
- **Routing**: Select a departure and destination point to get detailed route information.
- **Transport Filters**: Toggle different transport modes (Metro, RER, Bus, Tramway).
- **Mobile-first UI**: A smooth and optimized user experience for smartphones with animations.
- **Free Cartography**: Powered by OpenFreeMap and MapLibre for high-performance, cost-free map tiles.

## Tech Stack

- **Frontend**: React 19, Vite
- **Mapping**: MapLibre GL JS, react-map-gl
- **State Management**: Zustand
- **Animations**: Framer Motion
- **HTTP Requests**: Axios
- **Routing & Data**: Navitia API

## Prerequisites

- Node.js (version 18 or higher recommended)
- A Navitia API token. You can get one for free at [navitia.io](https://navitia.io/).

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/paris-transit-map.git
   cd paris-transit-map
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory and add your Navitia API key:
   ```env
   VITE_NAVITIA_API_KEY=your_api_key_here
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

The application will be accessible at `http://localhost:5173`.

## Available Scripts

- `npm run dev`: Starts the local development environment.
- `npm run build`: Builds the application for production.
- `npm run preview`: Previews the production build locally.
- `npm run lint`: Lints the code with ESLint.

## License

This project is licensed under the MIT License. Transport data is provided by the Navitia API, and map data by OpenStreetMap.
