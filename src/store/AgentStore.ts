import { axiosInstance } from "@/lib/axios";
import type { AgentStore} from "@/type/types";
import type { AxiosError } from "axios";
import { create } from "zustand";

export const agentStore = create<AgentStore>((set) => ({
    isLoading: false,
    error: null,
    agent: null,
    agents: [],
    data: null,
    fetchAgents: async () => {
        set({ isLoading: true });
        try {
            const response = await axiosInstance.get("/agent");
            set({ agents: response.data });
        } catch (error) {
            set({ error: (error as AxiosError).message });
        } finally {
            set({ isLoading: false });
        }
    },
    fetchAgentById: async (id: string) => {
        set({ isLoading: true });
        try {
            const response = await axiosInstance.get(`/agent/${id}`);
            set({ agent: response.data });
        } catch (error) {
            set({ error: (error as AxiosError).message });
        } finally {
            set({ isLoading: false });
        }
    },
    fetchAgentProperties: async (id: string) => {
        set({ isLoading: true });
        try {
            const response = await axiosInstance.get(`/agent/${id}/properties`);
            set((state) => state.agent ? { agent: { ...state.agent, properties: response.data.properties } } : { agent: state.agent });
        } catch (error) {
            set({ error: (error as AxiosError).message });
        } finally {
            set({ isLoading: false });
        }
    },
    fetchAgentListings: async (id: string) => {
        set({ isLoading: true });
        try {
            const response = await axiosInstance.get(`/agent/${id}/properties`);
            set({ data: response.data });
        } catch (error) {
            set({ error: (error as AxiosError).message });
        } finally {
            set({ isLoading: false });
        }
    },
    deleteAgentListing: async (id: number) => {
        set({ isLoading: true });
        try {
            await axiosInstance.delete(`/property/${id}`);
            set((state) => ({
                data: state.data ? { ...state.data, properties: (state.data.properties ?? []).filter((listing) => listing.id !== id) } : null
            }));
        } catch (error) {
            set({ error: (error as AxiosError).message });
        } finally {
            set({ isLoading: false });
        }
    },
    updateListingStatus: (id: number) => {
        set((state) => ({
            data: state.data ? { ...state.data, properties: (state.data.properties ?? []).map((listing) =>
                listing.id === id ? { ...listing, isAvailable: false } : listing
            )
        } : null
        }));
    }
}));
