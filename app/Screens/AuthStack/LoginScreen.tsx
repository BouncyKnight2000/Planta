import { Inter_400Regular, Inter_900Black, useFonts } from "@expo-google-fonts/inter";
import React, { useState } from "react";
import { ActivityIndicator, Image, Keyboard, Pressable, Text, TextInput, TouchableWithoutFeedback, View } from "react-native";
import { Images } from "../../Images";
import { useLoginAuthenticator } from "../Authenticator";

const LoginScreen = () => {
    const [isFocused, setIsFocused] = useState(false);
    const authenticator = useLoginAuthenticator();
    const { email, setEmail, emailError, setEmailError, isLoading, handleLogin } = authenticator;

    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_900Black,
    });

    if (!fontsLoaded) {
        return null;
    }

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={{ flex: 1 }}>

                {/* 🔼 Upper Section (Image) */}
                {!isFocused && (
                    <View style={{ flex: 1 }}>
                        <Image
                            source={Images.loginPlantBG}
                            style={{ width: '100%', height: '100%' }}
                        />
                    </View>
                )}

                {/* 🔽 Lower Section (Content) */}
                <View style={{ flex: 1 }}>
                    <Text style={{ color: "#007537", fontSize: 48, textAlign: 'center', paddingTop: isFocused ? 75 : 17, paddingBottom: isFocused ? 31 : 17, fontFamily: 'Inter_900Black', letterSpacing: -3 }}>
                        Planta
                    </Text>
                    <Text style={{ color: "black", fontSize: 16, textAlign: 'center', paddingHorizontal: 48, paddingTop: 15, fontFamily: 'Inter_400Regular', letterSpacing: -0.5 }}>
                        Your Premier Destination for Lush Greenery: Elevate your space with our exceptional plant selection
                    </Text>
                    <TextInput
                        placeholder="Email"
                        placeholderTextColor="#ABABAB"
                        value={email}
                        onChangeText={(text) => { setEmail(text); setEmailError(''); }}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        style={{ fontSize: 16, paddingVertical: 10, fontFamily: 'Inter_400Regular', width: '63%', alignSelf: 'center', borderBottomWidth: 1, borderBottomColor: emailError ? 'red' : '#ABABAB' }}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                    />
                    {emailError && <Text style={{ color: 'red', fontSize: 12, textAlign: 'center', marginTop: 5 }}>{emailError}</Text>}
                    <Pressable style={{ backgroundColor: '#7D7B7B', width: '63%', alignSelf: 'center', borderRadius: 10, paddingVertical: 14, marginTop: 16.5, marginBottom: 11 }} onPress={handleLogin} disabled={isLoading}>
                        {isLoading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={{ color: 'white', fontSize: 16, textAlign: 'center', fontFamily: 'Inter_400Regular' }}>Login/Register</Text>
                        )}
                    </Pressable>

                </View>
            </View>
        </TouchableWithoutFeedback>
    );
};
export default LoginScreen
