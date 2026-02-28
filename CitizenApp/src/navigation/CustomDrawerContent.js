import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../theme/colors';
import { getCurrentUser } from '../services/authService';

export default function CustomDrawerContent(props) {
    const user = getCurrentUser();
    const email = user?.email || '';
    const displayName = email.split('@')[0] || 'Citizen';

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.avatarContainer}>
                    <Icon name="person" size={36} color={colors.white} />
                </View>
                <View style={styles.headerText}>
                    <Text style={styles.userName} numberOfLines={1}>
                        {displayName}
                    </Text>
                    <Text style={styles.userEmail} numberOfLines={1}>
                        {email}
                    </Text>
                </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Drawer Items */}
            <DrawerContentScrollView
                {...props}
                contentContainerStyle={styles.drawerItems}
            >
                <DrawerItemList {...props} />
            </DrawerContentScrollView>

            {/* Footer */}
            <View style={styles.divider} />
            <TouchableOpacity style={styles.footerItem} onPress={props.onSignOut}>
                <Icon name="logout" size={22} color={colors.danger} />
                <Text style={styles.footerText}>Log Out</Text>
            </TouchableOpacity>

            <Text style={styles.version}>ApnaShehar v1.0.0</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 20,
        backgroundColor: colors.primary,
    },
    avatarContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.accent,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: colors.silver,
    },
    headerText: {
        marginLeft: 14,
        flex: 1,
    },
    userName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.white,
    },
    userEmail: {
        fontSize: 12,
        color: colors.silver,
        marginTop: 2,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
    },
    drawerItems: {
        paddingTop: 8,
    },
    footerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    footerText: {
        marginLeft: 14,
        fontSize: 15,
        color: colors.danger,
        fontWeight: '500',
    },
    version: {
        textAlign: 'center',
        color: colors.textMuted,
        fontSize: 11,
        paddingBottom: 16,
    },
});
