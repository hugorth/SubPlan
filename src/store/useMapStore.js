import { create } from 'zustand';

const useMapStore = create((set) => ({
  // Origin point tapped by user
  origin: null,
  // GeoJSON with isochrone polygons
  isochrones: null,
  // Loading states
  isochroneLoading: false,
  routeLoading: false,
  // Selected route legs
  route: null,
  routeDestination: null,
  // Filter state
  filters: {
    agencies: {
      ratp: true,
      sncf: true,
      optile: true,
    },
    modes: {
      metro: true,
      bus: true,
      rer: true,
      tram: true,
      ferry: false,
    },
  },

  // Actions
  setOrigin: (origin) => set({ origin, isochrones: null, route: null }),
  setIsochrones: (isochrones) => set({ isochrones }),
  setRoute: (route, destination) => set({ route, routeDestination: destination }),
  clearRoute: () => set({ route: null, routeDestination: null }),
  setIsochroneLoading: (v) => set({ isochroneLoading: v }),
  setRouteLoading: (v) => set({ routeLoading: v }),

  toggleAgency: (key) =>
    set((state) => ({
      filters: {
        ...state.filters,
        agencies: {
          ...state.filters.agencies,
          [key]: !state.filters.agencies[key],
        },
      },
      // Reset isochrones when filter changes
      isochrones: null,
    })),

  toggleMode: (key) =>
    set((state) => ({
      filters: {
        ...state.filters,
        modes: {
          ...state.filters.modes,
          [key]: !state.filters.modes[key],
        },
      },
      isochrones: null,
    })),
}));

export default useMapStore;
