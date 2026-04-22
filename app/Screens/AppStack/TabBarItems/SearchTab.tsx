import { Inter_400Regular, Inter_700Bold, useFonts } from "@expo-google-fonts/inter";
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Image, Keyboard, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppStackParamList } from "../../../AppNavigator";
import { Images } from "../../../Images";
import { useProductStore } from "../../../store";
import { Product } from "../../../types";

export const SearchTab = () => {
    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_700Bold,
    })

    const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
    const [searchQuery, setSearchQuery] = useState("");
    const [searchLoading, setSearchLoading] = useState(false);
    const [debouncedQuery, setDebouncedQuery] = useState("");
    const { plants, equipment, loading, recentSearches, addRecentSearch, removeRecentSearch } = useProductStore();
    const searchHistory = recentSearches ?? [];
    const inputRef = useRef<TextInput>(null);

    const allProducts = useMemo(() => [...(plants ?? []), ...(equipment ?? [])], [plants, equipment]);

    const filteredResults = useMemo(() => {
        if (!debouncedQuery) return [];

        return allProducts.filter(product =>
            product.name.toLowerCase().includes(debouncedQuery.toLowerCase())
        );
    }, [debouncedQuery]);

    useFocusEffect(
        useCallback(() => {
            const timeout = setTimeout(() => {
                inputRef.current?.focus();
            }, 100);

            return () => clearTimeout(timeout);
        }, [])
    );

    useEffect(() => {
        if (searchQuery.trim().length < 3) {
            setDebouncedQuery("");
            setSearchLoading(false);
            return;
        }

        setSearchLoading(true);

        const timeout = setTimeout(() => {
            setDebouncedQuery(searchQuery);
            setSearchLoading(false);
        }, 800);

        return () => clearTimeout(timeout);
    }, [searchQuery]);

    if (!fontsLoaded) {
        return null;
    }

    const handleResultPress = (item: Product) => {
        addRecentSearch(item.name);
        navigation.navigate("ProductDetailScreen", { product: item });
    };

    const renderResultItem = ({ item }: { item: Product }) => (
        <TouchableOpacity style={styles.resultItem} onPress={() => handleResultPress(item)} >
            <View style={styles.imageContainer}>
                <Image source={item.id.includes('p') ? Images.plant : Images.equipment} style={styles.resultImage} resizeMode="cover" />
            </View>
            <View style={styles.resultInfo}>
                <Text style={styles.resultName}>{item.name}</Text>
                <Text style={styles.resultPrice}>${item.price.toFixed(2)}</Text>
            </View>
        </TouchableOpacity>
    );

    const renderRecentItem = ({ item }: { item: string }) => (
        <View style={styles.recentItem}>
            <TouchableOpacity
                style={styles.recentItemMain}
                onPress={() => setSearchQuery(item)}
            >
                <Ionicons name="time-outline" size={22} color="#ABABAB" />
                <Text style={styles.recentText}>{item}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => removeRecentSearch(item)}>
                <Ionicons name="close-outline" size={22} color="#4F4F4F" />
            </TouchableOpacity>
        </View>
    );

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}  >
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} >
                <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }} edges={['top']}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>SEARCH</Text>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Image source={Images.back} style={styles.headerIconBack} />
                        </TouchableOpacity>
                        <View style={{ width: 24 }} />
                    </View>

                    {/* Search Bar */}
                    <View style={styles.searchbarContainer}>
                        <TextInput
                            ref={inputRef}
                            style={styles.searchbar}
                            placeholder="Search"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            autoFocus={true}
                        />
                        <TouchableOpacity style={styles.searchIconContainer}>
                            <Image source={Images.search} style={styles.searchIcon} />
                        </TouchableOpacity>
                    </View>

                    {/* Content */}
                    <View style={{ flex: 1 }}>
                        {searchQuery.trim().length < 3 ? (
                            <View style={styles.recentContainer}>
                                {searchHistory.length > 0 && (
                                    <>
                                        <Text style={styles.recentTitle}>Recent searches</Text>
                                        <FlatList
                                            data={searchHistory}
                                            keyExtractor={(item) => item}
                                            renderItem={renderRecentItem}
                                            contentContainerStyle={{ paddingTop: 10 }}
                                            showsVerticalScrollIndicator={false}
                                        />
                                    </>
                                )}
                            </View>
                        ) : (
                            <>
                                {loading || searchLoading ? (
                                    <View style={styles.centerContainer}>
                                        <ActivityIndicator size="small" color="#007537" />
                                    </View>
                                ) : (
                                    <FlatList
                                        data={filteredResults}
                                        keyExtractor={(item) => item.id}
                                        renderItem={renderResultItem}
                                        contentContainerStyle={styles.resultsList}
                                        ListEmptyComponent={
                                            searchQuery.trim() ? (
                                                <View style={styles.centerContainer}>
                                                    <Text style={styles.emptyText}>No results found for &quot;{searchQuery}&quot;</Text>
                                                </View>
                                            ) : null
                                        }
                                    />
                                )}
                            </>
                        )}
                    </View>
                </SafeAreaView>
            </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
    )
};

const styles = StyleSheet.create({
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
    headerTitle: {
        fontFamily: 'Inter_400Regular',
        fontSize: 16,
        letterSpacing: 0,
        position: 'absolute',
        left: 0,
        right: 0,
        textAlign: 'center',
    },
    searchbarContainer: {
        height: 33,
        marginHorizontal: 48,
        flexDirection: 'row',
        alignItems: 'flex-end',
        borderBottomColor: 'black',
        borderBottomWidth: 1,
        paddingBottom: 3,
        marginTop: 20,
    },
    searchbar: {
        flex: 1,
        fontSize: 16,
        fontFamily: 'Inter_400Regular',
        paddingLeft: 0,
        paddingBottom: 0,
    },
    searchIconContainer: {
        paddingBottom: 2,
    },
    searchIcon: {
        width: 20,
        height: 20,
        tintColor: '#000',
    },
    resultsList: {
        paddingTop: 40,
        paddingHorizontal: 48,
    },
    resultItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 25,
    },
    imageContainer: {
        width: 80,
        height: 80,
        backgroundColor: '#F6F6F6',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    resultImage: {
        width: '100%',
        height: '100%',
    },
    resultInfo: {
        marginLeft: 15,
        justifyContent: 'center',
    },
    resultName: {
        fontFamily: 'Inter_700Bold',
        fontSize: 18,
        color: '#212121',
    },
    resultPrice: {
        fontFamily: 'Inter_400Regular',
        fontSize: 16,
        color: '#212121',
        marginTop: 4,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
        color: '#ABABAB',
    },
    recentContainer: {
        flex: 1,
        paddingHorizontal: 48,
        paddingTop: 40,
    },
    recentTitle: {
        fontFamily: 'Inter_700Bold',
        fontSize: 18,
        color: '#212121',
        marginBottom: 20,
    },
    recentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 25,
    },
    recentItemMain: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    recentText: {
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
        color: '#ABABAB',
        marginLeft: 10,
    },
})
