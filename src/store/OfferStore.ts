import { OFFER_STATUS } from "@/constants";
import { axiosInstance } from "@/lib/axios";
import type { OfferStore, OfferType } from "@/type/types";
import { create } from "zustand";

export const offerStore = create<OfferStore>((set) => ({
    isLoading: false,
    error: null,
    offers: [],
    offer: null,

    // Métodos del store
    fetchOfferById: async (id: number) => {
        set({ isLoading: true, error: null });
        try {
            const response = await axiosInstance.get(`/offer/${id}`);
            set({ offer: response.data, isLoading: false });
        } catch (error) {
            set({ error: "Failed to fetch offer", isLoading: false });
        } finally {
            set({ isLoading: false });
        }
    },
    fetchOffersByPropertyId: async (id: number) => {
        set({ isLoading: true, error: null });
        try {
            const response = await axiosInstance.get(`/offer/property/${id}`);
            set({ offers: response.data, isLoading: false });
        } catch (error) {
            set({ error: "Failed to fetch offers", isLoading: false });
        } finally {
            set({ isLoading: false });
        }
    },
    createOffer: async (offer: OfferType) => {
        set({ isLoading: true, error: null });
        try {
            const response = await axiosInstance.post(`/offer`, offer);
            set({ offer: response.data, isLoading: false });
        } catch (error) {
            set({ error: "Failed to create offer", isLoading: false });
        } finally {
            set({ isLoading: false });
        }
    },
    updateOffer: async (offer: OfferType) => {
        set({ isLoading: true, error: null });
        try {
            const response = await axiosInstance.put(`/offer/${offer.id}`, offer);
            set({ offer: response.data, isLoading: false });
        } catch (error) {
            set({ error: "Failed to update offer", isLoading: false });
        } finally {
            set({ isLoading: false });
        }
    },
    deleteOffer: async (id: number) => {
        set({ isLoading: true, error: null });
        try {
            await axiosInstance.delete(`/offer/${id}`);
            set((state) => ({
                offers: state.offers.filter((offer) => offer.id !== id),
                isLoading: false
            }));
        } catch (error) {
            set({ error: "Failed to delete offer", isLoading: false });
        } finally {
            set({ isLoading: false });
        }
    },
    toggleOfferStatus: async (id: number, accept: boolean) => {
        set({ isLoading: true, error: null });
        try {
            await axiosInstance.patch(`/offer/${id}/status`, { accept });
            set((state) => ({
                offers: state.offers.map((offer) =>
                    offer.id === id ? { ...offer, status: accept ? OFFER_STATUS.ACCEPTED : OFFER_STATUS.REJECTED } : offer
                ),
                isLoading: false
            }));
        } catch (error) {
            set({ error: "Failed to toggle offer status", isLoading: false });
        } finally {
            set({ isLoading: false });
        }
    },
}));