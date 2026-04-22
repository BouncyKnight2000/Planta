import { Inter_400Regular, Inter_700Bold, Inter_900Black, useFonts } from "@expo-google-fonts/inter";
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useRef, useState } from 'react';
import {
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppStackParamList } from '../../AppNavigator';
import { Images } from '../../Images';

import CartBadge from '../../Components/CartBadge';
import { useProductStore } from '../../store';

const ProductDetailScreen = () => {

    const flatListRef = useRef<FlatList>(null);
    const { width } = useWindowDimensions();

    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_700Bold,
        Inter_900Black,
    });

    const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
    const route = useRoute<RouteProp<AppStackParamList, 'ProductDetailScreen'>>();
    const { addToCart } = useProductStore();

    const [quantity, setQuantity] = useState(1);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    if (!fontsLoaded || !route.params?.product) return null;

    const { product } = route.params;

    const subtotal = product.price * quantity;

    const productImages = product.id.includes('p')
        ? [Images.plant, Images.plant2, Images.plant3]
        : [Images.equipment, Images.equipment2, Images.equipment3];

    const handleAddToCart = () => {
        const category = product.id.includes('p') ? 'Plants' : 'Tools';
        addToCart(product, quantity, category);
        navigation.navigate('CartScreen');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image source={Images.back} style={styles.headerIconBack} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>{product.name}</Text>

                <TouchableOpacity onPress={() => navigation.navigate('CartScreen')}>
                    <View>
                        <Image source={Images.cart} style={styles.headerIconCart} />
                        <CartBadge />
                    </View>
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Image Carousel */}
                <View style={[styles.imageContainer, { height: width * 0.75 }]}>
                    <FlatList
                        ref={flatListRef}
                        data={productImages}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(_, i) => i.toString()}
                        onMomentumScrollEnd={(e) => {
                            const index = Math.round(
                                e.nativeEvent.contentOffset.x / width
                            );
                            setCurrentImageIndex(index);
                        }}
                        renderItem={({ item }) => (
                            <View style={{ width, justifyContent: 'center', alignItems: 'center' }}>
                                <Image
                                    source={item}
                                    style={{ width: width * 0.8, height: '80%' }}
                                    resizeMode="contain"
                                />
                            </View>
                        )}
                    />

                    {/* Left Arrow */}
                    {currentImageIndex > 0 && (
                        <TouchableOpacity
                            onPress={() =>
                                flatListRef.current?.scrollToIndex({
                                    index: currentImageIndex - 1,
                                    animated: true,
                                })
                            }
                            style={[styles.carouselArrow, { left: 15 }]}
                        >
                            <Image
                                source={Images.arrowRight}
                                style={[styles.arrowIcon, { transform: [{ scaleX: -1 }] }]}
                            />
                        </TouchableOpacity>
                    )}

                    {/* Right Arrow */}
                    {currentImageIndex < productImages.length - 1 && (
                        <TouchableOpacity
                            onPress={() =>
                                flatListRef.current?.scrollToIndex({
                                    index: currentImageIndex + 1,
                                    animated: true,
                                })
                            }
                            style={[styles.carouselArrow, { right: 15 }]}
                        >
                            <Image source={Images.arrowRight} style={styles.arrowIcon} />
                        </TouchableOpacity>
                    )}

                    {/* Dots */}
                    <View style={styles.pagination}>
                        {productImages.map((_, index) => (
                            <View
                                key={index}
                                style={[
                                    styles.dot,
                                    currentImageIndex === index && styles.activeDot
                                ]}
                            />
                        ))}
                    </View>
                </View>

                {/* Info */}
                <View style={styles.infoContainer}>
                    <View style={styles.tagContainer}>
                        <View style={styles.tag}>
                            <Text style={styles.tagText}>
                                {product.id.includes('p') ? 'Plants' : 'Tools'}
                            </Text>
                        </View>
                        <View style={styles.tag}>
                            <Text style={styles.tagText}>Indoor</Text>
                        </View>
                    </View>

                    <Text style={styles.priceText}>${product.price.toFixed(2)}</Text>

                    <Text style={styles.detailsTitle}>Details</Text>
                    <View style={styles.detailsDivider} />

                    <View style={styles.specRow}>
                        <Text style={styles.specLabel}>Mass</Text>
                        <Text style={styles.specValue}>1kg</Text>
                    </View>

                    <View style={styles.specRow}>
                        <Text style={styles.specLabel}>Origin</Text>
                        <Text style={styles.specValue}>Africa</Text>
                    </View>

                    <View style={styles.specRow}>
                        <Text style={styles.specLabel}>Status</Text>
                        <Text style={[styles.specValue, { color: '#007537' }]}>
                            156 items left
                        </Text>
                    </View>
                </View>
            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>
                <View style={styles.footerRow}>
                    <View>
                        <Text style={styles.pickedLabel}>
                            You picked {quantity} item
                        </Text>

                        <View style={styles.counterContainer}>
                            <TouchableOpacity
                                disabled={quantity === 1}
                                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                                style={[
                                    styles.counterBtn,
                                    { borderColor: quantity > 1 ? '#000' : '#BDBDBD' }
                                ]}
                            >
                                <Text style={{ color: quantity > 1 ? '#000' : '#BDBDBD' }}>-</Text>
                            </TouchableOpacity>

                            <Text style={styles.counterText}>{quantity}</Text>

                            <TouchableOpacity
                                onPress={() => setQuantity(quantity + 1)}
                                style={styles.counterBtn}
                            >
                                <Text>+</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View>
                        <Text style={styles.subtotalLabel}>Subtotal</Text>
                        <Text style={styles.subtotalValue}>
                            ${subtotal.toFixed(2)}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.addToCartBtn} onPress={handleAddToCart}>
                    <Text style={styles.addToCartText}>ADD TO CART</Text>
                </TouchableOpacity>
            </View>

        </SafeAreaView>
    );
};

export default ProductDetailScreen;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF' },

    header: {
        height: 54,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },

    headerIconBack: {
        width: 24,
        height: 24,
    },

    headerIconCart: { width: 24, height: 24 },

    headerTitle: {
        fontFamily: 'Inter_700Bold',
        fontSize: 18,
    },

    imageContainer: {
        backgroundColor: '#F6F6F6',
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },

    carouselArrow: {
        position: 'absolute',
        top: '50%',
        marginTop: -15,
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 3,
    },

    arrowIcon: { width: 16, height: 16 },

    pagination: {
        flexDirection: 'row',
        position: 'absolute',
        bottom: 10,
    },

    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#C4C4C4',
        marginHorizontal: 4,
    },

    activeDot: {
        backgroundColor: '#333',
    },

    infoContainer: {
        padding: 25,
    },

    tagContainer: {
        flexDirection: 'row',
        marginBottom: 10,
    },

    tag: {
        backgroundColor: '#007537',
        paddingHorizontal: 10,
        paddingVertical: 5,
        marginRight: 8,
        borderRadius: 4,
    },

    tagText: {
        color: '#FFF',
        fontSize: 12,
        fontFamily: 'Inter_700Bold',
    },

    priceText: {
        fontSize: 30,
        color: '#007537',
        marginBottom: 20,
        fontFamily: 'Inter_700Bold',
    },

    detailsTitle: {
        fontSize: 16,
        fontFamily: 'Inter_700Bold',
    },

    detailsDivider: {
        height: 1,
        backgroundColor: '#EEE',
        marginVertical: 10,
    },

    specRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
    },

    specLabel: {
        color: '#888',
        fontFamily: 'Inter_400Regular',
    },

    specValue: {
        fontFamily: 'Inter_700Bold',
    },

    footer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#EEE',
    },

    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15,
    },

    pickedLabel: {
        fontSize: 12,
        color: '#888',
    },

    counterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },

    counterBtn: {
        width: 32,
        height: 32,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    counterText: {
        marginHorizontal: 15,
    },

    subtotalLabel: {
        fontSize: 12,
        color: '#888',
    },

    subtotalValue: {
        fontSize: 24,
        fontFamily: 'Inter_700Bold',
    },

    addToCartBtn: {
        backgroundColor: '#007537',
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
    },

    addToCartText: {
        color: '#FFF',
        fontFamily: 'Inter_700Bold',
    },
});

