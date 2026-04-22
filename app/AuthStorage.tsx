import * as SecureStore from 'expo-secure-store';
import { z } from 'zod';

const TOKEN_KEY = 'auth_token';

const authDataSchema = z.object({
    token: z.string(),
    email: z.string(),
});

type AuthData = z.infer<typeof authDataSchema>;

export const setAuthData = async (token: string, email: string): Promise<void> => {
    if (!token || !email) return;
    try {
        const data: AuthData = { token, email };
        await SecureStore.setItemAsync(TOKEN_KEY, JSON.stringify(data));
        if (__DEV__) console.log('Saved auth data (token + email)');
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        console.error('Error saving auth data:', message);
        throw error;
    }
};

export const getAuthData = async (): Promise<AuthData | null> => {
    try {
        const raw = await SecureStore.getItemAsync(TOKEN_KEY);
        if (!raw) return null;

        try {
            const parsed = authDataSchema.safeParse(JSON.parse(raw));

            if (!parsed.success) {
                throw new Error('Unexpected auth data shape');
            }

            if (__DEV__) console.log('Retrieved auth data');
            return parsed.data;
        } catch {
            // Stored value is a legacy raw token string (pre-refactor) — wipe it
            if (__DEV__) console.log('Legacy auth format detected, clearing SecureStore');
            await SecureStore.deleteItemAsync(TOKEN_KEY);
            return null;
        }
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        console.error('Error retrieving auth data:', message);
        return null; // Don't throw — treat as unauthenticated
    }
};


export const removeAuthToken = async (): Promise<void> => {
    try {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
        if (__DEV__) console.log('Successfully removed auth token from SecureStore');
    } catch (error: unknown) {
        throw error;
    }
};
