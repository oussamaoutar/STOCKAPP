import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

const useAuthStore = create(
    persist(
        (set) => ({
            user: null,
            isLoading: false,
            error: null,

            login: async (username, password) => {
                set({ isLoading: true, error: null });
                try {
                    const { data } = await api.post('/auth/login', { username, password });
                    set({ user: data, isLoading: false });
                } catch (error) {
                    set({
                        isLoading: false,
                        error: error.response?.data?.message || error.message
                    });
                    throw error;
                }
            },

            register: async (username, password, role) => {
                set({ isLoading: true, error: null });
                try {
                    const { data } = await api.post('/auth/register', { username, password, role });
                    set({ user: data, isLoading: false });
                } catch (error) {
                    set({
                        isLoading: false,
                        error: error.response?.data?.message || error.message
                    });
                    throw error;
                }
            },

            logout: () => {
                set({ user: null });
            },

            clearError: () => set({ error: null })
        }),
        {
            name: 'auth-storage',
        }
    )
);

export default useAuthStore;
