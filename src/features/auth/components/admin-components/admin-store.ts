import { create } from 'zustand';

type fetchData = {
  refetchData: boolean;
  setRefetchData: () => void;
};

export const useRefetchData = create<fetchData>((set) => ({
  refetchData: false,
  setRefetchData: () => set((state) => ({ refetchData: !state.refetchData })),
}));

type LocationData = {
  locationData: any[];
  allData: any[];
  isLoading: boolean;
  setLocationData: (data: any[]) => void;
  setAllData: (data: any[]) => void;
  setIsLoading: (loading: boolean) => void;
  resetLocationData: () => void;
  updateLocationItem: (index: number, updatedItem: any) => void;
  toggleLocationOpen: (index: number) => void;
  expandAllLocations: () => void;
  collapseAllLocations: () => void;
};

export const useLocationData = create<LocationData>((set, get) => ({
  locationData: [],
  allData: [],
  isLoading: false,

  setLocationData: (data: any[]) => set({ locationData: data }),

  setAllData: (data: any[]) => set({ allData: data }),

  setIsLoading: (loading: boolean) => set({ isLoading: loading }),

  resetLocationData: () => set({ locationData: [], allData: [], isLoading: false }),

  updateLocationItem: (index: number, updatedItem: any) => {
    const { locationData } = get();
    const updatedData = [...locationData];
    updatedData[index] = updatedItem;
    set({ locationData: updatedData });
  },

  toggleLocationOpen: (index: number) => {
    const { locationData } = get();
    const updatedData = locationData.map((item: any, i: number) => ({
      ...item,
      open: i === index ? !item.open : item.open,
    }));
    set({ locationData: updatedData });
  },

  expandAllLocations: () => {
    const { locationData } = get();
    const updatedData = locationData.map((item: any) => ({
      ...item,
      open: true,
    }));
    set({ locationData: updatedData });
  },

  collapseAllLocations: () => {
    const { locationData } = get();
    const updatedData = locationData.map((item: any) => ({
      ...item,
      open: false,
    }));
    set({ locationData: updatedData });
  },
}));
