import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useNavigationState } from "@react-navigation/native";
import { Image, Pressable, View } from "react-native";
import { Images } from "../../Images";
import { HomeTab } from "./TabBarItems/HomeTab";
import { ProfileTab } from "./TabBarItems/ProfileTab";
import { SearchTab } from "./TabBarItems/SearchTab";


export type TabStackParamList = {
    HomeTab: undefined;
    SearchTab: undefined;
    ProfileTab: undefined;
};

const Tab = createBottomTabNavigator<TabStackParamList>();

const routeToKey = (routeName: string) => {
    switch (routeName) {
        case 'HomeTab':
            return 'home';
        case 'SearchTab':
            return 'search';
        case 'ProfileTab':
            return 'profile';
        default:
            return 'home';
    }
};

interface TabButtonProps {
    routeName: keyof TabStackParamList;
    onPress?: (e: any) => void;
}

const TabButton = (props: TabButtonProps) => {
    const { routeName, onPress } = props;

    // Most reliable way to get focus in a custom tabBarButton
    const focused = useNavigationState(state => {
        const route = state.routes[state.index];
        return route.name === routeName;
    });

    const key = routeToKey(routeName);
    const src = Images[key as keyof typeof Images];

    return (
        <Pressable
            onPress={onPress}
            style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                paddingVertical: 10
            }}
        >
            <Image
                source={src}
                style={{
                    width: 24,
                    height: 24,
                    tintColor: focused ? '#000000ff' : '#ABABAB'
                }}
                resizeMode="contain"
            />
            {focused && (
                <View
                    style={{
                        backgroundColor: '#000000ff',
                        height: 4,
                        width: 4,
                        borderRadius: 2,
                        marginTop: 4
                    }}
                />
            )}
        </Pressable>
    );
};

const TabScreen = () => {
    return (
        <Tab.Navigator
            screenOptions={{ headerShown: false }}
        >
            <Tab.Screen name="HomeTab" component={HomeTab} options={{ tabBarButton: (props) => <TabButton {...props} routeName="HomeTab" /> }} />
            <Tab.Screen name="SearchTab" component={SearchTab} options={{ tabBarButton: (props) => <TabButton {...props} routeName="SearchTab" /> }} />
            <Tab.Screen name="ProfileTab" component={ProfileTab} options={{ tabBarButton: (props) => <TabButton {...props} routeName="ProfileTab" /> }} />
        </Tab.Navigator>
    );
};

export default TabScreen;