
import { Inter_400Regular, Inter_700Bold, Inter_900Black, useFonts } from "@expo-google-fonts/inter";
import { Image, SectionList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthContext } from "../../../AuthContext";
import { Images } from "../../../Images";
import { SectionData } from "../../../types";

export const ProfileTab = () => {
    const { logout } = useAuthContext();
    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_700Bold,
        Inter_900Black,
    })
    if (!fontsLoaded) {
        return null;
    }
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }} edges={['top']}>
            {/*Header*/}
            <View style={{ height: 54, alignItems: 'center', marginHorizontal: 20, flexDirection: 'row', justifyContent: 'center' }}>
                <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 16, color: '#333', alignSelf: 'center', justifyContent: 'center' }}>PROFILE</Text>
            </View>

            {/*Profile Info*/}
            <View style={{ height: 72, flexDirection: 'row', alignItems: 'center' }} >
                <View style={{ marginLeft: 48 }}>
                    <Image source={Images.avatar} style={{ width: 39, height: 39, borderRadius: 19.5, backgroundColor: '#7D7B7B', resizeMode: 'center' }} />
                </View>
                <View style={{ marginLeft: 26, paddingVertical: 15, flex: 1 }}>
                    <Text style={{ fontFamily: 'Inter_700Bold', fontSize: 16, color: '#333', justifyContent: 'center' }}>Sagnik Chakraborty</Text>
                    <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 16, color: '#333', justifyContent: 'center' }}>sagnikchakr@gmail.com</Text>
                </View>
            </View>
            <View style={{ flex: 1, marginHorizontal: 24 }}>
                <ProfileSection onLogout={logout} />
            </View>
        </SafeAreaView>
    )
};

export const ProfileSection = ({ onLogout }: { onLogout: () => void }) => {
    const sections: SectionData[] = [
        {
            title: "General",
            type: "general",
            data: [],
        },
        {
            title: 'Security',
            type: 'security',
            data: [],
        }
    ];
    return (
        <SectionList
            sections={sections}
            renderSectionHeader={({ section }) => {
                switch (section.type) {
                    case 'general':
                        return <GeneralSection />;
                    case 'security':
                        return <SecuritySection onLogout={onLogout} />;
                    default:
                        return null;
                }
            }}
            renderItem={() => null}
        />
    )
}

export const GeneralSection = () => {
    return (
        <View style={{ paddingHorizontal: 24, marginTop: 15 }}>
            <Text style={styles.headerText}>General</Text>
            <TouchableOpacity onPress={() => console.log("Q&A pressed")}>
                <Text style={styles.subHeaderText}>Q & A</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => console.log("My Orders pressed")}>
                <Text style={styles.subHeaderText}>My Orders</Text>
            </TouchableOpacity>
        </View>
    )
}

export const SecuritySection = ({ onLogout }: { onLogout: () => void }) => {
    return (
        <View style={{ paddingHorizontal: 24, marginTop: 30 }}>
            <Text style={styles.headerText}>Security</Text>
            <TouchableOpacity onPress={onLogout}>
                <Text style={[styles.subHeaderText, { color: '#FF0000' }]}>Logout</Text>
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    headerText: {
        fontFamily: 'Inter_400Regular', fontSize: 16, color: '#7D7B7B', justifyContent: 'center', borderBottomColor: '#7D7B7B', borderBottomWidth: 1, paddingBottom: 4
    },
    subHeaderText: {
        fontFamily: 'Inter_400Regular', fontSize: 16, color: '#000000ff', justifyContent: 'center', marginTop: 10
    }
})
