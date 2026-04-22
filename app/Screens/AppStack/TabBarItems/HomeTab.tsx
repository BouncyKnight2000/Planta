import { Inter_400Regular, Inter_700Bold, Inter_900Black, useFonts } from "@expo-google-fonts/inter";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useCallback, useEffect } from "react";
import { ActivityIndicator, FlatList, Image, ImageBackground, SectionList, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Shadow } from "react-native-shadow-2";
import { AppStackParamList } from "../../../AppNavigator";
import CartBadge from "../../../Components/CartBadge";
import { Images } from "../../../Images";
import { useProductStore } from "../../../store";
import { Product, SectionData } from "../../../types";

export const HomeTab = () => {
    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_700Bold,
        Inter_900Black,
    })
    const { plants, equipment, loading, fetchProducts } = useProductStore();
    const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const goToCart = useCallback(() => {
        navigation.navigate("CartScreen");
    }, [navigation]);

    const goToProduct = useCallback((product: Product) => {
        navigation.navigate("ProductDetailScreen", { product });
    }, [navigation]);

    const goToList = useCallback((title: string, items: Product[]) => {
        navigation.navigate("ProductListScreen", { title, items });
    }, [navigation]);

    if (!fontsLoaded) {
        return null;
    }

    if (loading) {
        return (
            <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#007537" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            <SectionBG onPressCart={goToCart} onPressProduct={goToProduct} onPressSeeMore={goToList} plants={plants} equipment={equipment} />
        </SafeAreaView>
    )
};

type HomeHeaderProps = {
    style?: any;
    onPressCart: () => void;
    goToList: () => void;
};


export const HomeHeader = ({ style, onPressCart, goToList }: HomeHeaderProps) => {
    return (
        <ImageBackground
            source={Images.homeBG}
            style={[style, { height: 274, flexDirection: 'row' }]}>
            <View style={{ flex: 2 }}>
                <Text style={{ marginTop: 65, marginLeft: 25, fontFamily: 'Inter_400Regular', fontSize: 24 }}>
                    Planta - shining your little space
                </Text>
                <TouchableOpacity onPress={goToList}>
                    <View style={{ flexDirection: 'row' }} >
                        <Text style={{ marginTop: 8, marginLeft: 25, fontFamily: 'Inter_400Regular', fontSize: 24, letterSpacing: -0.5 }}>
                            {"See New Arrivals"}
                        </Text>
                        <Image source={Images.arrowRight} style={{ width: 24, height: 24, marginTop: 12 }} />
                    </View>
                </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }}>
                <TouchableOpacity
                    onPress={() => onPressCart()}
                    style={{ position: 'absolute', right: 25, top: 65 }}>
                    <Shadow distance={3} offset={[0, 0]} startColor="rgba(0,0,0,0.15)">
                        <View
                            style={{ width: 46, height: 46, backgroundColor: "#FFFFFF", borderRadius: 23, justifyContent: 'center', alignItems: 'center' }}>
                            <Image source={Images.cart} style={{ width: 24, height: 24, transform: [{ translateX: -2 }] }} />
                            <CartBadge />
                        </View>
                    </Shadow>
                </TouchableOpacity>
            </View>
        </ImageBackground>
    )
}

type SectionBGProps = {
    plants: Product[];
    equipment: Product[];
    onPressCart: () => void;
    onPressProduct: (p: Product) => void;
    onPressSeeMore: (title: string, items: Product[]) => void;
};

const SectionBG = ({ plants, equipment, onPressCart, onPressProduct, onPressSeeMore }: SectionBGProps) => {
    const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();

    const sections: SectionData[] = [
        {
            title: "New Arrivals",
            type: "header",
            data: [{ id: 'section-header', items: [...plants, ...equipment] }],
        },
        {
            title: 'Plants',
            type: 'list',
            data: [{ id: 'plants-list', items: plants }],
        },
        {
            title: 'Equipment',
            type: 'list',
            data: [{ id: 'equipment-list', items: equipment }],
        },
        {
            title: 'Section 3',
            type: 'footer',
            data: [{ id: 'section-footer' }],
        },
    ];

    return (
        <SectionList
            sections={sections}
            keyExtractor={(item) => item.id}
            renderItem={({ section, item }) => {

                if (section.type === 'header') {
                    return <HomeHeader style={{ marginBottom: 25 }} onPressCart={onPressCart} goToList={() => onPressSeeMore(section.title, item.items || [])} />;
                }

                if (section.type === 'list') {
                    return (
                        <View>
                            <Text style={{ fontFamily: 'Inter_700Bold', fontSize: 24, marginTop: 10, marginHorizontal: 20 }}>{section.title}</Text>
                            <HorizontalList items={item.items?.slice(0, 6) || []} onPressProduct={onPressProduct} />
                            <TouchableOpacity
                                onPress={() => onPressSeeMore(section.title, item.items || [])}
                                style={{
                                    height: 30,
                                    alignItems: 'flex-end'
                                }}>
                                <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 14, color: '#000000ff', borderBottomColor: 'black', borderBottomWidth: 1, width: 60, alignItems: 'flex-end', marginRight: 20 }}>
                                    See More
                                </Text>
                            </TouchableOpacity>
                        </View>)
                }

                if (section.type === 'footer') {
                    return (
                        <View style={{ paddingTop: 10, marginHorizontal: 20, marginBottom: 20 }}>
                            <Text style={{ fontFamily: 'Inter_700Bold', fontSize: 24 }}>Planta Care Kit (new)</Text>
                            <Image source={Images.careKit} style={{ width: '100%', height: 120, borderRadius: 6, marginTop: 15 }} />
                        </View>
                    );
                }
                return null;
            }}
        />
    )
}

type HorizontalListProps = {
    items: Product[];
    onPressProduct: (p: Product) => void;
};

const HorizontalList = ({ items, onPressProduct }: HorizontalListProps) => {
    return (
        <View style={{ marginTop: 10, flex: 1 }}>
            <FlatList
                data={items}
                keyExtractor={(item) => item.id || item.toString()}
                numColumns={2}
                scrollEnabled={false}
                columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 15 }}
                contentContainerStyle={{ gap: 12 }}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        onPress={() => onPressProduct(item)}
                        style={{
                            width: '48%',
                            height: 220,
                            justifyContent: 'space-between',

                        }}>
                        <Image
                            source={item.id.includes('p') ? Images.plant : Images.equipment}
                            style={{ width: '100%', height: 170, borderRadius: 6, backgroundColor: '#F6F6F6', marginBottom: 5 }}
                            resizeMode="cover"
                        />
                        <View>
                            <Text
                                numberOfLines={1}
                                style={{ fontFamily: 'Inter_900Black', fontSize: 16, color: '#4F4F4F' }}>
                                {item.name}
                            </Text>
                            <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 14, color: '#007537', marginTop: 5 }}>
                                ${item.price.toFixed(2)}
                            </Text>
                        </View>
                    </TouchableOpacity>
                )}
            />
        </View>
    )
};