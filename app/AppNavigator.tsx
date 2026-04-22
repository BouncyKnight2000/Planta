import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { View } from 'react-native';
import { useAuthContext } from './AuthContext';
import CartScreen from './Screens/AppStack/CartScreen';
import { CheckoutScreen } from './Screens/AppStack/CheckoutScreen';
import ProductDetailScreen from './Screens/AppStack/ProductDetailScreen';
import ProductListScreen from './Screens/AppStack/ProductListScreen';
import TabScreen from './Screens/AppStack/TabScreen';
import LoginScreen from './Screens/AuthStack/LoginScreen';
import SplashScreen from './Screens/SplashScreen';
import { Product } from './types';

export type AuthStackParamList = {
    Login: undefined;
};

export type AppStackParamList = {
    TabScreen: undefined;
    ProductListScreen: { title: string, items: Product[] };
    ProductDetailScreen: { product: Product };
    CartScreen: undefined;
    CheckoutScreen: { price: number };
};

const Auth = createNativeStackNavigator<AuthStackParamList>();
const App = createNativeStackNavigator<AppStackParamList>();

const AuthStack = () => (
    <Auth.Navigator id="auth" screenOptions={{ headerShown: false }}>
        <Auth.Screen name="Login" component={LoginScreen} />
    </Auth.Navigator>
)

const AppStack = () => (
    <App.Navigator id="app" screenOptions={{ headerShown: false }}>
        <App.Screen name="TabScreen" component={TabScreen} />
        <App.Screen name="ProductListScreen" component={ProductListScreen} />
        <App.Screen name="ProductDetailScreen" component={ProductDetailScreen} />
        <App.Screen name="CartScreen" component={CartScreen} />
        <App.Screen name="CheckoutScreen" component={CheckoutScreen} />
    </App.Navigator>
);

export function AppNavigator() {
    const { token, isLoading } = useAuthContext();

    if (isLoading) {
        return (
            <View style={{ flex: 1 }}>
                <SplashScreen />
            </View>
        );
    }

    // This ensures Login and Home are NEVER in the same stack.
    // Switching layers happens at the top level.
    return (!!token) ? <AppStack /> : <AuthStack />;
}