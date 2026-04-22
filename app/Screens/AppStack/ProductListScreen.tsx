import { Inter_400Regular, Inter_700Bold, Inter_900Black, useFonts } from "@expo-google-fonts/inter";
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppStackParamList } from '../../AppNavigator';
import { Images } from '../../Images';

const ProductListScreen = () => {
    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_700Bold,
        Inter_900Black,
    })
    const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
    const route = useRoute<RouteProp<AppStackParamList, 'ProductListScreen'>>();
    const title = route.params?.title ?? 'Products';
    const items = route.params?.items ?? [];

    if (!fontsLoaded) {
        return null;
    }

    return (
        <SafeAreaView style={{
            flex: 1,
            backgroundColor: '#FFFFFF',
        }} edges={['top']}>
            <Header title={title} />
            <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                numColumns={2}
                columnWrapperStyle={{ justifyContent: 'space-between' }}
                contentContainerStyle={{
                    paddingHorizontal: 15,
                    paddingTop: 0,
                    paddingBottom: 10
                }}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        onPress={() => navigation.navigate('ProductDetailScreen', { product: item })}
                        style={{
                            width: '48%',
                            backgroundColor: '#FFFFFF',
                            padding: 5
                        }}>
                        <Image
                            source={item.id.includes('p') ? Images.plant : Images.equipment}
                            style={{
                                width: '100%',
                                height: 160,
                                borderRadius: 12,
                                backgroundColor: '#F6F6F6'
                            }}
                            resizeMode="cover"
                        />
                        <View style={{ padding: 8 }}>
                            <Text numberOfLines={1} style={{ fontFamily: 'Inter_900Black', fontSize: 14, color: '#4F4F4F', }}>{item.name}</Text>
                            <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 14, color: '#007537', marginTop: 4 }}>${item.price.toFixed(2)}</Text>
                        </View>
                    </TouchableOpacity>
                )}
            />
        </SafeAreaView>
    );
};

import CartBadge from '../../Components/CartBadge';

const Header = (props: { title: string }) => {
    const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
    return (
        <View style={{ height: 54, alignItems: 'center', marginHorizontal: 20, flexDirection: 'row', justifyContent: 'center' }}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={{ position: 'absolute', left: 0 }}>
                <Image source={Images.back} style={{ width: 24, height: 24 }} />
            </TouchableOpacity>
            <Text style={{ fontFamily: 'Inter_700Bold', fontSize: 24, color: '#333', alignSelf: 'center', justifyContent: 'center' }}>{props.title}</Text>
            <TouchableOpacity onPress={() => navigation.navigate('CartScreen')} style={{ position: 'absolute', right: 0 }}>
                <View>
                    <Image source={Images.cart} style={{ width: 24, height: 24 }} />
                    <CartBadge />
                </View>
            </TouchableOpacity>
        </View>
    )
}

export default ProductListScreen;
