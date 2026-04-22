import { create } from 'zustand';
import ApiService from './ApiService';
import { CartItem, Product } from './types';

interface ProductState {
    plants: Product[];
    equipment: Product[];
    cart: CartItem[];
    recentSearches: string[];
    loading: boolean;
    error: string | null;
    setProducts: (data: { plants: Product[]; equipment: Product[] }) => void;
    fetchProducts: () => Promise<void>;
    addToCart: (product: Product, quantity: number, category: string) => void;
    updateCartQuantity: (id: string, delta: number) => void;
    toggleCartSelection: (id: string) => void;
    removeSelectedFromCart: () => void;
    addRecentSearch: (query: string) => void;
    removeRecentSearch: (query: string) => void;
}

export const useProductStore = create<ProductState>((set) => ({
    plants: [],
    equipment: [],
    cart: [],
    recentSearches: [],
    loading: false,
    error: null,
    setProducts: (data) => set({ plants: data.plants, equipment: data.equipment, loading: false }),
    fetchProducts: async () => {
        set({ loading: true, error: null });
        try {
            const data = await ApiService.getProducts();
            set({
                plants: data.plants || [],
                equipment: data.equipment || [],
                loading: false
            });
        } catch (err: any) {
            console.error("Failed to fetch products:", err);
            set({ error: err.message, loading: false });
        }
    },
    addToCart: (product, quantity, category) => set((state) => {
        const existingItem = state.cart.find(item => item.id === product.id);
        if (existingItem) {
            return {
                cart: state.cart.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                )
            };
        }
        return {
            cart: [...state.cart, { ...product, quantity, category, selected: true }]
        };
    }),
    updateCartQuantity: (id, delta) => set((state) => ({
        cart: state.cart.map(item =>
            item.id === id
                ? { ...item, quantity: Math.max(1, item.quantity + delta) }
                : item
        )
    })),
    toggleCartSelection: (id) => set((state) => ({
        cart: state.cart.map(item =>
            item.id === id ? { ...item, selected: !item.selected } : item
        )
    })),
    removeSelectedFromCart: () => set((state) => ({
        cart: state.cart.filter(item => !item.selected)
    })),
    addRecentSearch: (query) => set((state) => {
        if (!query.trim()) return state;
        const filtered = state.recentSearches.filter(s => s !== query);
        return {
            recentSearches: [query, ...filtered].slice(0, 10)
        };
    }),
    removeRecentSearch: (query) => set((state) => ({
        recentSearches: state.recentSearches.filter(s => s !== query)
    })),
}));
