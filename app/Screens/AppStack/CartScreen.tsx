import { Inter_400Regular, Inter_700Bold, Inter_900Black, useFonts } from "@expo-google-fonts/inter";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { FlatList, Image, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppStackParamList } from '../../AppNavigator';
import { Images } from '../../Images';

import { useProductStore } from '../../store';

const CartScreen = () => {
    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_700Bold,
        Inter_900Black,
    })
    const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();

    // Retrieve cart data and actions from the global store
    const {
        cart,
        updateCartQuantity,
        toggleCartSelection,
        removeSelectedFromCart
    } = useProductStore();
    const cartItems = cart ?? [];

    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

    if (!fontsLoaded) {
        return null;
    }

    const selectedCount = cartItems.filter(item => item.selected).length;
    const subtotal = cartItems
        .filter(item => item.selected)
        .reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const deleteSelected = () => {
        removeSelectedFromCart();
        setIsDeleteModalVisible(false);
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image source={Images.back} style={styles.headerIconBack} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>CART</Text>
                <View style={styles.headerRight}>
                    {selectedCount > 0 && (
                        <TouchableOpacity onPress={() => setIsDeleteModalVisible(true)}>
                            <Ionicons name="trash-outline" size={24} color="#333" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Cart List */}
            <FlatList
                data={cartItems}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <View style={styles.itemContainer}>
                        <TouchableOpacity
                            onPress={() => toggleCartSelection(item.id)}
                            style={styles.checkboxContainer}>
                            <Ionicons
                                name={item.selected ? "checkbox" : "square-outline"}
                                size={24}
                                color={item.selected ? "#007537" : "#BDBDBD"}
                            />
                        </TouchableOpacity>
                        <View style={styles.imageBox}>
                            <Image
                                source={item.id.includes('p') ? Images.plant : Images.equipment}
                                style={styles.productImage}
                                resizeMode="contain"
                            />
                        </View>
                        <View style={styles.infoContainer}>
                            <Text style={styles.productName}>{item.name} | <Text style={styles.categoryText}>{item.category}</Text></Text>
                            <Text style={styles.priceText}>${item.price.toFixed(2)}</Text>
                            <View style={styles.counterContainer}>
                                <TouchableOpacity
                                    disabled={item.quantity === 1}
                                    onPress={() => updateCartQuantity(item.id, -1)}
                                    style={[styles.counterBtn, item.quantity === 1 && styles.btnDisabled]}>
                                    <Text style={[styles.counterBtnText, item.quantity === 1 && styles.textDisabled]}>-</Text>
                                </TouchableOpacity>
                                <Text style={styles.counterText}>{item.quantity}</Text>
                                <TouchableOpacity
                                    onPress={() => updateCartQuantity(item.id, 1)}
                                    style={styles.counterBtn}>
                                    <Text style={styles.counterBtnText}>+</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }}>
                        <Text style={{ fontFamily: 'Inter_400Regular', color: '#828282' }}>Your cart is empty</Text>
                    </View>
                }
            />

            {/* Footer */}
            <View style={styles.footer}>
                <View style={styles.subtotalRow}>
                    <Text style={styles.subtotalLabel}>Subtotal</Text>
                    <Text style={styles.subtotalValue}>${subtotal.toFixed(2)}</Text>
                </View>

                <TouchableOpacity style={styles.checkoutBtn} disabled={selectedCount === 0} onPress={() => navigation.navigate("CheckoutScreen", { price: subtotal })}>
                    <Text style={[styles.checkoutText, selectedCount === 0 && { color: '#BDBDBD' }]}>Proceed to Checkout</Text>
                    <Image source={Images.arrowRight} style={[styles.chevronIcon, selectedCount === 0 && { tintColor: '#BDBDBD' }]} />
                </TouchableOpacity>
            </View>

            {/* Delete Modal */}
            <Modal
                transparent
                visible={isDeleteModalVisible}
                animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Delete selected orders</Text>
                        <Text style={styles.modalSubTitle}>This cannot be undone</Text>
                        <View style={styles.modalBtnContainer}>
                            <TouchableOpacity
                                onPress={deleteSelected}
                                style={styles.modalBtnYes}>
                                <Text style={styles.modalBtnTextYes}>Yes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setIsDeleteModalVisible(false)}
                                style={styles.modalBtn}>
                                <Text style={styles.modalBtnTextCancel}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        height: 54,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    headerIconBack: {
        width: 24,
        height: 24,
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        fontFamily: 'Inter_900Black',
        fontSize: 18,
        letterSpacing: 1,
        color: '#333',
    },
    headerRight: {
        width: 24,
    },
    listContent: {
        paddingTop: 20,
    },
    itemContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 25,
    },
    checkboxContainer: {
        marginRight: 15,
    },
    imageBox: {
        width: 80,
        height: 80,
        borderRadius: 12,
        backgroundColor: '#F6F6F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    productImage: {
        width: '80%',
        height: '80%',
    },
    infoContainer: {
        flex: 1,
        marginLeft: 15,
    },
    productName: {
        fontFamily: 'Inter_700Bold',
        fontSize: 16,
        color: '#333',
    },
    categoryText: {
        fontFamily: 'Inter_400Regular',
        color: '#828282',
    },
    priceText: {
        fontFamily: 'Inter_700Bold',
        fontSize: 18,
        color: '#007537',
        marginTop: 4,
        marginBottom: 8,
    },
    counterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    counterBtn: {
        width: 28,
        height: 28,
        borderWidth: 1,
        borderColor: '#333',
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnDisabled: {
        borderColor: '#BDBDBD',
    },
    counterBtnText: {
        fontSize: 18,
        lineHeight: 18,
    },
    textDisabled: {
        color: '#BDBDBD',
    },
    counterText: {
        marginHorizontal: 15,
        fontSize: 16,
        fontFamily: 'Inter_400Regular',
    },
    footer: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    subtotalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15,
    },
    subtotalLabel: {
        fontFamily: 'Inter_400Regular',
        fontSize: 16,
        color: '#828282',
    },
    subtotalValue: {
        fontFamily: 'Inter_700Bold',
        fontSize: 20,
        color: '#333',
    },
    checkoutBtn: {
        backgroundColor: '#007537',
        height: 56,
        borderRadius: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkoutText: {
        color: '#FFFFFF',
        fontFamily: 'Inter_700Bold',
        fontSize: 18,
    },
    chevronIcon: {
        width: 20,
        height: 20,
        marginLeft: 20,
        tintColor: '#FFFFFF',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
        paddingBottom: 30,
        alignItems: 'center',
    },
    modalContent: {
        width: '80%',
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        padding: 24,
        alignItems: 'center',
    },
    modalTitle: {
        fontFamily: 'Inter_400Regular',
        fontSize: 16,
        color: '#333',
        marginBottom: 8,
        textAlign: 'center',
    },
    modalSubTitle: {
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
        color: '#7D7B7B',
        marginBottom: 16,
        textAlign: 'center',
    },
    modalBtnContainer: {
        width: '100%',
        flexDirection: 'column',
    },
    modalBtn: {
        width: '100%',
        height: 38,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 16
    },
    modalBtnYes: {
        width: '100%',
        backgroundColor: '#007537',
        borderRadius: 4,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalBtnTextYes: {
        color: '#FFFFFF',
        fontFamily: 'Inter_700Bold',
        fontSize: 16,
    },
    modalBtnTextCancel: {
        color: '#333',
        fontFamily: 'Inter_400Regular',
        fontSize: 16,
        borderBottomColor: 'black',
        borderBottomWidth: 1
    },
});

export default CartScreen;
