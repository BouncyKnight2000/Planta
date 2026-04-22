import { Inter_400Regular, Inter_900Black, useFonts } from "@expo-google-fonts/inter";
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    StatusBar,
    StyleSheet,
    Text
} from 'react-native';

const SplashScreen = () => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.9)).current;

    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_900Black,
    });

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 1500,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 5,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    if (!fontsLoaded) {
        return null;
    }

    return (
        <LinearGradient
            colors={['#081C15', '#1B4332', '#40916C']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.container}
        >
            <StatusBar barStyle="light-content" />

            <Animated.View
                style={[
                    styles.overlay,
                    {
                        opacity: fadeAnim,
                        transform: [{ scale: scaleAnim }],
                    },
                ]}
            >
                <Text style={styles.title}>Planta</Text>

                <Text style={styles.subtitle}>
                    Grow your space beautifully 🌿
                </Text>
            </Animated.View>
        </LinearGradient>
    );
};

export default SplashScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 52,
        color: '#E6F4EA',
        fontFamily: 'Inter_900Black',
        letterSpacing: -2,
    },
    subtitle: {
        marginTop: 12,
        fontSize: 16,
        color: '#CFE8D5',
        fontFamily: 'Inter_400Regular',
    },
});