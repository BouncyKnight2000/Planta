import { Inter_400Regular, Inter_500Medium, Inter_700Bold, useFonts } from "@expo-google-fonts/inter";
import { RouteProp, useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Location from "expo-location";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Image, Keyboard, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppStackParamList } from "../../AppNavigator";
import { Images } from "../../Images";
import { useCheckoutAuthenticator } from "../Authenticator";


export const CheckoutScreen = ({ route }: { route: RouteProp<AppStackParamList, "CheckoutScreen"> }) => {
    const { price } = route.params;
    const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_700Bold, Inter_500Medium });
    const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
    const [footerHeight, setFooterHeight] = useState(0);
    const [datePickerWidth, setDatePickerWidth] = useState(0);
    const [isFetchingAddress, setIsFetchingAddress] = useState(false);

    const inputRefAddress = useRef<TextInput>(null);
    const inputRefPin = useRef<TextInput>(null);
    const inputRefCardName = useRef<TextInput>(null);
    const inputRefCvv = useRef<TextInput>(null);

    const [showExpiryPicker, setShowExpiryPicker] = useState(false);
    const [showYearDropdown, setShowYearDropdown] = useState(false);
    const [tempDate, setTempDate] = useState(new Date());

    const monthNames = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    // Years: 1970 → 2040
    const years = Array.from(
        { length: 2040 - 1970 + 1 },
        (_, i) => 1970 + i
    );

    // Months: 0–11
    const months = Array.from({ length: 12 }, (_, i) => i);

    const YEAR_OPTION_HEIGHT = 44;
    const YEAR_DROPDOWN_HEIGHT = 180;
    const selectedYearIndex = Math.max(0, Math.min(years.length - 1, tempDate.getFullYear() - years[0]));
    const yearDropdownMaxOffset = Math.max(0, years.length * YEAR_OPTION_HEIGHT - YEAR_DROPDOWN_HEIGHT);
    const yearDropdownInitialOffset = Math.min(
        yearDropdownMaxOffset,
        Math.max(
            0,
            selectedYearIndex * YEAR_OPTION_HEIGHT - (YEAR_DROPDOWN_HEIGHT - YEAR_OPTION_HEIGHT) / 2
        )
    );

    const formatExpiryDate = (date: Date) => {
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = String(date.getFullYear()).slice(-2);
        return `${month}/${year}`;
    };

    const setYear = (y: number) => {
        const d = new Date(tempDate);
        d.setFullYear(y);
        setTempDate(d);
    };

    const closeExpiryPicker = () => {
        setShowYearDropdown(false);
        setShowExpiryPicker(false);
    };

    const handleYearSelect = (year: number) => {
        setYear(year);
        setShowYearDropdown(false);
    };

    const handleMonthSelect = (month: number) => {
        const nextDate = new Date(tempDate);
        nextDate.setMonth(month);
        setTempDate(nextDate);
        setExpiryDate(formatExpiryDate(nextDate));
        closeExpiryPicker();

        // After selecting expiry, move focus to CVV.
        setTimeout(() => {
            inputRefCvv.current?.focus();
        }, 150);
    };

    const {
        email,
        address,
        setAddress,
        addressErr,
        handleCheckout,
        checkoutState,
        setCheckoutState,
        paymentMethod,
        setPaymentMethod,
        deliveryMethod,
        setDeliveryMethod,
        isLoading,
        pin,
        setPin,
        pinErr,
        cardName,
        setCardName,
        cardNameErr,
        expiryDate,
        setExpiryDate,
        expiryDateErr,
        cvv,
        setCvv,
        cvvErr
    } = useCheckoutAuthenticator();

    const addressValueRef = useRef(address);
    useEffect(() => {
        addressValueRef.current = address;
    }, [address]);

    const fetchAndAutofillAddress = useCallback(async () => {
        if (addressValueRef.current.trim()) return;

        setIsFetchingAddress(true);

        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') return;

            const position = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            const [place] = await Location.reverseGeocodeAsync({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
            });

            if (!place) return;

            const parts = [
                place.name,
                place.street,
                place.district,
                place.city,
                place.region,
                place.postalCode,
                place.country,
            ].filter((p): p is string => Boolean(p && String(p).trim()));

            const formattedAddress = parts.join(', ');
            if (!formattedAddress) return;
            setAddress(formattedAddress);
        } catch (e) {
            // Silent fail; user can still type manually.
            console.log("Failed to fetch current location address:", e);
        } finally {
            setIsFetchingAddress(false);
        }
    }, [setAddress]);

    useFocusEffect(
        useCallback(() => {
            const timeout = setTimeout(() => {
                const targetRef =
                    checkoutState === 0 ? inputRefAddress : inputRefPin;
                targetRef.current?.focus();
            }, 100);
            fetchAndAutofillAddress();
            return () => clearTimeout(timeout);
        }, [fetchAndAutofillAddress, checkoutState])
    );

    useEffect(() => {
        const targetRef =
            checkoutState === 0 ? inputRefAddress : inputRefPin;

        const timeout = setTimeout(() => {
            targetRef.current?.focus();
        }, 100);

        return () => clearTimeout(timeout);
    }, [checkoutState]);

    if (!fontsLoaded) return null;

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>CHECKOUT</Text>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image source={Images.back} style={styles.backIcon} />
                </TouchableOpacity>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="never">
                {/*Banking Information*/}
                {checkoutState === 1 &&
                    <View style={styles.infoBG}>
                        <Text style={[styles.subHeaderText, { borderBottomColor: 'black', borderBottomWidth: 1 }]}>Banking Information</Text>
                        <TextInput
                            ref={inputRefPin}
                            keyboardType="numeric"
                            style={styles.input}
                            placeholder="PIN"
                            value={pin}
                            onChangeText={setPin}
                            secureTextEntry
                            returnKeyType="next"
                            onSubmitEditing={() => inputRefCardName.current?.focus()}
                        />
                        {pinErr && (
                            <Text style={styles.error}>{pinErr}</Text>
                        )}
                        <TextInput
                            ref={inputRefCardName}
                            style={styles.input}
                            placeholder="Card Name"
                            value={cardName}
                            onChangeText={setCardName}
                            returnKeyType="next"
                            onSubmitEditing={() => {
                                Keyboard.dismiss();
                                setShowExpiryPicker(true);
                            }}
                        />
                        {cardNameErr && (
                            <Text style={styles.error}>{cardNameErr}</Text>
                        )}
                        <TouchableOpacity onPress={() => setShowExpiryPicker(true)}>
                            <TextInput
                                style={styles.input}
                                placeholder="Expired Date (MM/YY)"
                                value={expiryDate}
                                editable={false}
                                pointerEvents="none"
                            />
                        </TouchableOpacity>
                        {expiryDateErr && (
                            <Text style={styles.error}>{expiryDateErr}</Text>
                        )}
                        <TextInput
                            ref={inputRefCvv}
                            style={styles.input}
                            keyboardType="numeric"
                            placeholder="CVV"
                            value={cvv}
                            onChangeText={setCvv}
                            returnKeyType="done"
                        />
                        {cvvErr && (
                            <Text style={styles.error}>{cvvErr}</Text>
                        )}
                        <Modal animationType="fade" transparent visible={showExpiryPicker}>
                            <View style={styles.pickerOverlay}>
                                <Pressable
                                    style={StyleSheet.absoluteFill}
                                    onPress={closeExpiryPicker} // 👈 outside tap closes
                                />
                                <View style={styles.pickerBox}>
                                    {/*Header*/}
                                    <View
                                        style={styles.pickerHeader}
                                    >
                                        <View
                                            style={styles.yearSelector}
                                        >
                                            <TouchableOpacity
                                                style={{ flexDirection: 'row', alignItems: 'center' }}
                                                onPress={() => setShowYearDropdown((prev) => !prev)}
                                            >
                                                <Text style={styles.yearTriggerText}>{tempDate.getFullYear()}</Text>
                                                <Image
                                                    source={Images.back}
                                                    style={[
                                                        styles.yearTriggerIcon,
                                                        { transform: [{ rotate: showYearDropdown ? '90deg' : '-90deg' }] }
                                                    ]}
                                                />
                                            </TouchableOpacity>
                                        </View>

                                        <View style={{ flexDirection: 'row' }}>
                                            <TouchableOpacity onPress={() => {
                                                const maxYear = years[0];
                                                const currentYear = tempDate.getFullYear();
                                                if (currentYear > maxYear) {
                                                    setTempDate(new Date(currentYear - 1, tempDate.getMonth(), 1));
                                                }
                                                setShowYearDropdown(false);
                                            }}>
                                                <Image source={Images.back} style={{ width: 24, height: 24, tintColor: 'white' }} />
                                            </TouchableOpacity>
                                            <TouchableOpacity onPress={() => {
                                                const maxYear = years[years.length - 1];
                                                const currentYear = tempDate.getFullYear();
                                                if (currentYear < maxYear) {
                                                    setTempDate(new Date(currentYear + 1, tempDate.getMonth(), 1));
                                                }
                                                setShowYearDropdown(false);
                                            }}>
                                                <Image source={Images.back} style={{ width: 24, height: 24, transform: [{ rotate: '180deg' }], tintColor: 'white' }} />
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    <View style={{ padding: 15, backgroundColor: 'white' }}>
                                        {/* Months */}
                                        <FlatList
                                            data={months}
                                            numColumns={3}
                                            scrollEnabled={false}
                                            columnWrapperStyle={{ gap: 15, justifyContent: 'space-between' }}
                                            onLayout={(e) => setDatePickerWidth(e.nativeEvent.layout.width)}
                                            renderItem={({ item }) => {
                                                const isSelected = item === tempDate.getMonth();
                                                return (
                                                    <TouchableOpacity onPress={() => handleMonthSelect(item)} style={{ width: datePickerWidth / 3 - 10, justifyContent: 'center', alignItems: 'center' }}>
                                                        <Text style={{ fontFamily: 'Inter_500Medium', fontSize: 18, textAlign: 'center', paddingVertical: 10, width: '100%', borderRadius: 15, color: isSelected ? 'white' : 'black', backgroundColor: isSelected ? '#0A8F3E' : 'white' }}>
                                                            {monthNames[item]}
                                                        </Text>
                                                    </TouchableOpacity>
                                                );
                                            }}
                                        />
                                    </View>

                                    {showYearDropdown && (
                                        <View
                                            style={[
                                                styles.yearDropdown,
                                            ]}
                                        >
                                            <FlatList
                                                data={years}
                                                keyExtractor={(item) => item.toString()}
                                                style={styles.yearDropdownList}
                                                scrollEnabled
                                                nestedScrollEnabled
                                                getItemLayout={(_, index) => ({
                                                    length: YEAR_OPTION_HEIGHT,
                                                    offset: YEAR_OPTION_HEIGHT * index,
                                                    index,
                                                })}
                                                contentOffset={{ x: 0, y: yearDropdownInitialOffset }}
                                                showsVerticalScrollIndicator={false}
                                                renderItem={({ item }) => {
                                                    const isSelected = item === tempDate.getFullYear();
                                                    return (
                                                        <TouchableOpacity
                                                            onPress={() => handleYearSelect(item)}
                                                            style={[
                                                                styles.yearOption,
                                                                isSelected && styles.yearOptionSelected
                                                            ]}
                                                        >
                                                            <Text
                                                                style={[
                                                                    styles.yearOptionText,
                                                                    isSelected && styles.yearOptionTextSelected
                                                                ]}
                                                            >
                                                                {item}
                                                            </Text>
                                                        </TouchableOpacity>
                                                    );
                                                }}
                                            />
                                        </View>
                                    )}
                                </View>
                            </View>
                        </Modal>
                    </View>
                }

                {/* Personal Information */}
                <View style={styles.infoBG}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomColor: 'black', borderBottomWidth: 1, paddingBottom: 8 }}>
                        <Text style={styles.subHeaderText}>Personal Information</Text>
                        {checkoutState === 1 && (
                            <TouchableOpacity onPress={() => setCheckoutState(0)}>
                                <Text style={{ color: '#7D7B7B', fontFamily: 'Inter_400Regular' }}>edit</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                    <TextInput style={[styles.input, checkoutState === 1 ? { borderBottomColor: 'transparent' } : { borderBottomColor: '#7D7B7B' }]} editable={false} value={email} />
                    <View style={styles.addressInputWrapper}>
                        <TextInput
                            multiline
                            ref={inputRefAddress}
                            style={[
                                styles.input,
                                checkoutState === 1 ? { borderBottomColor: 'transparent' } : { borderBottomColor: '#7D7B7B' },
                                isFetchingAddress && styles.addressInputLoading,
                            ]}
                            editable={checkoutState === 0}
                            onChangeText={(text) => {
                                setAddress(text);
                                setIsFetchingAddress(false);
                            }}
                            placeholder={isFetchingAddress ? "Fetching current location..." : "Address"}
                            value={address}
                        />
                        {isFetchingAddress && (
                            <View style={styles.addressInputSpinner}>
                                <ActivityIndicator size="small" color="#0A8F3E" />
                            </View>
                        )}
                    </View>
                    {addressErr && (
                        <Text style={styles.error}>Please input your address</Text>
                    )}
                </View>


                {/* Delivery Method */}
                <View style={styles.infoBG}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomColor: 'black', borderBottomWidth: 1, paddingBottom: 8 }}>
                        <Text style={styles.subHeaderText}>Delivery Method</Text>
                        {checkoutState === 1 && (
                            <TouchableOpacity onPress={() => setCheckoutState(0)}>
                                <Text style={{ color: '#7D7B7B', fontFamily: 'Inter_400Regular' }}>edit</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                    {checkoutState === 0 ? (
                        <View>
                            <TouchableOpacity onPress={() => setDeliveryMethod(0)}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomColor: '#7D7B7B', borderBottomWidth: 1 }}>
                                    <View>
                                        <Text style={{ marginTop: 15, fontFamily: 'Inter_400Regular', fontSize: 16, letterSpacing: 0, color: deliveryMethod === 0 ? '#007537' : '#7D7B7B' }}>Quick Shipping - $15</Text>
                                        <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 16, letterSpacing: 0, color: '#7D7B7B' }}>Expected Shipping Date:  May 5th</Text>
                                    </View>
                                    {deliveryMethod === 0 && (
                                        <View style={{ justifyContent: 'center', marginTop: 15 }}>
                                            <Image source={Images.tick} style={styles.tickIcon} />
                                        </View>
                                    )}
                                </View>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setDeliveryMethod(1)}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomColor: '#7D7B7B', borderBottomWidth: 1 }}>
                                    <View>
                                        <Text style={{ marginTop: 15, fontFamily: 'Inter_400Regular', fontSize: 16, letterSpacing: 0, color: deliveryMethod === 1 ? '#007537' : '#7D7B7B' }}>COD - $20</Text>
                                        <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 16, letterSpacing: 0, color: '#7D7B7B' }}>Expected Shipping Date:  May 13th</Text>
                                    </View>
                                    {deliveryMethod === 1 && (
                                        <View style={{ justifyContent: 'center', marginTop: 15 }}>
                                            <Image source={Images.tick} style={styles.tickIcon} />
                                        </View>
                                    )}
                                </View>
                            </TouchableOpacity>
                        </View>
                    ) :
                        <View style={{ marginTop: 15 }}>
                            <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 16, letterSpacing: 0, color: deliveryMethod === 0 ? '#007537' : '#7D7B7B' }}>{deliveryMethod === 0 ? 'Quick Shipping - $15' : 'COD - $20'}</Text>
                            <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 16, letterSpacing: 0, color: '#7D7B7B' }}>{deliveryMethod === 0 ? 'Expected Shipping Date:  May 5th' : 'Expected Shipping Date:  May 13th'}</Text>
                        </View>}

                </View>

                {/* Payment Method */}
                {checkoutState === 0 && (
                    <View style={styles.infoBG}>
                        <Text style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomColor: 'black', borderBottomWidth: 1, paddingBottom: 8 }}>Payment Method</Text>
                        <TouchableOpacity onPress={() => setPaymentMethod(0)}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomColor: '#7D7B7B', borderBottomWidth: 1 }}>
                                <View>
                                    <Text style={{ marginTop: 15, fontFamily: 'Inter_400Regular', fontSize: 16, letterSpacing: 0, color: paymentMethod === 0 ? '#007537' : '#7D7B7B' }}>VISA/MASTERCARD</Text>
                                </View>
                                {paymentMethod === 0 && (
                                    <View style={{ justifyContent: 'center', marginTop: 15 }}>
                                        <Image source={Images.tick} style={styles.tickIcon} />
                                    </View>
                                )}
                            </View>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setPaymentMethod(1)}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomColor: '#7D7B7B', borderBottomWidth: 1 }}>
                                <View>
                                    <Text style={{ marginTop: 15, fontFamily: 'Inter_400Regular', fontSize: 16, letterSpacing: 0, color: paymentMethod === 1 ? '#007537' : '#7D7B7B' }}>Debit Card</Text>
                                </View>
                                {paymentMethod === 1 && (
                                    <View style={{ justifyContent: 'center', marginTop: 15 }}>
                                        <Image source={Images.tick} style={styles.tickIcon} />
                                    </View>
                                )}
                            </View>
                        </TouchableOpacity>
                    </View>
                )
                }
                <View style={{ height: footerHeight + 20 }} />
            </ScrollView >

            <CheckoutFooter onLayoutHeight={setFooterHeight} onContinue={handleCheckout} isLoading={isLoading} checkoutState={checkoutState} price={price} deliveryMethod={deliveryMethod} />
        </SafeAreaView >
    );
}

type CheckoutFooterProps = {
    onLayoutHeight: (h: number) => void;
    onContinue: () => void;
    isLoading: boolean;
    checkoutState: number;
    price: number;
    deliveryMethod: number;
}

const CheckoutFooter = ({ onLayoutHeight, onContinue, isLoading, checkoutState, price, deliveryMethod }: CheckoutFooterProps) => {
    return (
        <View style={styles.container} onLayout={(e) => {
            const height = e.nativeEvent.layout.height;
            onLayoutHeight(height);
        }}>
            <View style={styles.row}>
                <Text style={styles.label}>Subtotal</Text>
                <Text style={styles.price}>${price}</Text>
            </View>
            <View style={styles.row}>
                <Text style={styles.label}>Delivery Fees</Text>
                <Text style={styles.price}>{deliveryMethod === 1 ? '$25' : '$15'}</Text>
            </View>
            <View style={styles.row}>
                <Text style={styles.label}>Total</Text>
                <Text style={[styles.price, { color: '#0A8F3E' }]}>${(price + (deliveryMethod === 1 ? 25.0 : 15.0)).toFixed(2)}</Text>
            </View>

            <TouchableOpacity style={styles.button} onPress={onContinue} disabled={isLoading}>
                <Text style={styles.buttonText}>{checkoutState === 1 ? 'PLACE ORDER' : 'CONTINUE'}</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        height: 54,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    headerTitle: {
        fontFamily: 'Inter_400Regular',
        fontSize: 16,
        letterSpacing: 0,
        position: 'absolute',
        left: 0,
        right: 0,
        textAlign: 'center',
    },
    backIcon: {
        width: 24,
        height: 24,
    },
    tickIcon: {
        width: 24,
        height: 24,
    },
    infoBG: {
        marginHorizontal: 48,
        marginVertical: 15
    },
    subHeaderText: {
        fontFamily: 'Inter_500Medium',
        fontSize: 16,
        letterSpacing: 0,
    },
    input: {
        marginTop: 5,
        color: '#7D7B7B',
        fontFamily: 'Inter_400Regular',
        fontSize: 16,
        letterSpacing: 0,
        borderBottomColor: '#7D7B7B',
        borderBottomWidth: 1,
        paddingBottom: 0,
        paddingLeft: 0
    },
    error: {
        marginTop: 4,
        color: 'red',
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
    },
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: 20,
        borderTopWidth: 1,
        borderColor: '#eee',
        // shadow (iOS)
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 5,
        // elevation (Android)
        elevation: 10,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 0,
    },
    label: {
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
        color: '#00000060'
    },
    price: {
        fontSize: 18,
        fontFamily: 'Inter_500Medium',
        color: '#000000',
        letterSpacing: 0
    },
    button: {
        backgroundColor: '#0A8F3E',
        paddingVertical: 16,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 15
    },
    buttonText: {
        color: '#fff',
        fontWeight: '600',
    },
    pickerOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    pickerBox: {
        width: '80%',
        backgroundColor: 'white',
        borderRadius: 12,
        overflow: 'hidden'
    },
    pickerHeader: {
        backgroundColor: '#088137ff',
        paddingLeft: 22,
        paddingRight: 14,
        paddingTop: 18,
        paddingBottom: 14,
        flexDirection: 'row',
        justifyContent: 'space-between',
        zIndex: 20,
    },
    addressInputWrapper: {
        position: 'relative',
    },
    addressInputLoading: {
        paddingRight: 28,
    },
    addressInputSpinner: {
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: -16,
        justifyContent: 'center',
    },
    yearSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        position: 'relative',
        zIndex: 10,
    },
    yearTriggerText: {
        fontFamily: 'Inter_700Bold',
        color: 'white',
    },
    yearTriggerIcon: {
        marginLeft: 2,
        width: 24,
        height: 24,
        tintColor: 'white',
    },
    yearDropdown: {
        position: 'absolute',
        top: 46,
        left: 8,
        width: 85,
        maxHeight: 180,
        backgroundColor: 'white',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E5E5E5',
        zIndex: 20,
        elevation: 8,
        shadowColor: '#000',
        shadowOpacity: 0.12,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        overflow: 'hidden',
    },
    yearDropdownList: {
        flex: 1,
    },
    yearOption: {
        paddingHorizontal: 14,
        height: 44,
        justifyContent: 'center',
    },
    yearOptionSelected: {
        backgroundColor: '#E8F5EC',
    },
    yearOptionText: {
        fontFamily: 'Inter_500Medium',
        fontSize: 16,
        color: '#111111',
    },
    yearOptionTextSelected: {
        color: '#0A8F3E',
    }

})
