import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useProductStore } from '../store';

const CartBadge = () => {
    const { cart } = useProductStore();
    const count = cart?.length ?? 0;

    if (count === 0) return null;

    return (
        <View style={styles.badge}>
            <Text style={styles.badgeText}>
                {count > 9 ? '9+' : count}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    badge: {
        position: 'absolute',
        top: -5,
        right: -5,
        backgroundColor: '#FF0000',
        borderRadius: 10,
        width: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontFamily: 'Inter_700Bold',
        lineHeight: 12,
    },
});

export default CartBadge;
