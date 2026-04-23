import { create } from 'zustand';

const useMapStore = create((set) => ({
  origin: null,
  isochrones: null,
  isochroneLoading: false,
  routeLoading: false,
  route: null,
  routeDestination: null,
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
