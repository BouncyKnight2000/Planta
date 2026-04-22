export interface Product {
    id: string;
    name: string;
    image: string;
    price: number;
}

export interface CartItem extends Product {
    quantity: number;
    selected: boolean;
    category: string;
}

export interface ApiResponse {
    plants: Product[];
    equipment: Product[];
}

export type SectionType = 'header' | 'list' | 'footer' | 'general' | 'security';

export interface SectionItem {
    id: string;
    items?: Product[];
}

export interface SectionData {
    title: string;
    type: SectionType;
    data: SectionItem[];
}

export interface User {
    email: string,
    token: string
}
