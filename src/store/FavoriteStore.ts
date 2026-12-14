import { axiosInstance } from "@/lib/axios";
import type { FavoriteStore } from "@/type/types";
import { create } from "zustand";

export const favoriteStore = create<FavoriteStore>((set) => ({
    isLoading: false,
    error: null,
    favorite: null,
    favoriteProperties: [],

    // Métodos del store
    isFavorite: async (propertyId: number) => {
        set({ isLoading: true, error: null });  
        try {
            const response = await axiosInstance.get(`/favorite/${propertyId}`);
            return response.data;
        } catch (error) {
            set({ error: "Failed to check favorite status", isLoading: false });
            throw error;
        } finally {
            set({ isLoading: false });
        }
    },
    fetchFavoritesByCustomer: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await axiosInstance.get(`/favorite/customer`);
            set({ favoriteProperties: response.data, isLoading: false });
        } catch (error) {
            set({ error: "Failed to fetch favorites", isLoading: false });
        } finally {
            set({ isLoading: false });
        }
    },
    createFavorite: async (propertyId: number) => {
        set({ isLoading: true, error: null });  
        try {
            const response = await axiosInstance.post(`/favorite`,  propertyId, { headers: { "Content-Type": "application/json" } });
            return response.data;
        } catch (error) {
            set({ error: "Failed to create favorite", isLoading: false });
            throw error;
        } finally {
            set({ isLoading: false });
        }
    },
    deleteFavorite: async (id: number) => {
        set({ isLoading: true, error: null });
        try {
            await axiosInstance.delete(`/favorite/${id}`);
            set((state) => ({
                favoriteProperties: state.favoriteProperties.filter((fav) => fav.id !== id),
                isLoading: false
            }));
        } catch (error) {
            set({ error: "Failed to delete favorite", isLoading: false });
            throw error;
        } finally {
            set({ isLoading: false });
        }
    }
}));