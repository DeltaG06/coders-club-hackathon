import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../theme/colors';

export default function SettingsScreen() {
    const [notifications, setNotifications] = useState(true);
    const [smsAlerts, setSmsAlerts] = useState(false);
    const [locationAccess, setLocationAccess] = useState(true);

    const ToggleRow = ({ icon, label, description, value, onToggle }) => (
        <View style={styles.settingRow}>
            <Icon name={icon} size={24} color={colors.primary} style={styles.settingIcon} />
            <View style={styles.settingContent}>
                <Text style={styles.settingLabel}>{label}</Text>
                {description && <Text style={styles.settingDesc}>{description}</Text>}
            </View>
            <Switch
                value={value}
                onValueChange={onToggle}
                trackColor={{ false: colors.surfaceLight, true: colors.primary + '60' }}
                thumbColor={value ? colors.primary : colors.silver}
            />
        </View>
    );

    const ActionRow = ({ icon, label, onPress, danger }) => (
        <TouchableOpacity style={styles.settingRow} onPress={onPress}>
            <Icon name={icon} size={24} color={danger ? colors.danger : colors.primary} style={styles.settingIcon} />
            <View style={styles.settingContent}>
                <Text style={[styles.settingLabel, danger && { color: colors.danger }]}>{label}</Text>
            </View>
            <Icon name="chevron-right" size={24} color={colors.textMuted} />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Notifications Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Notifications</Text>
                    <ToggleRow
                        icon="notifications"
                        label="Push Notifications"
                        description="Get updates on your complaints"
                        value={notifications}
                        onToggle={setNotifications}
                    />
                    <ToggleRow
                        icon="sms"
                        label="SMS Alerts"
                        description="Receive SMS for status changes"
                        value={smsAlerts}
                        onToggle={setSmsAlerts}
                    />
                </View>

                {/* Privacy Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Privacy & Permissions</Text>
                    <ToggleRow
                        icon="location-on"
                        label="Location Access"
                        description="Auto-detect complaint location"
                        value={locationAccess}
                        onToggle={setLocationAccess}
                    />
                </View>

                {/* General Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>General</Text>
                    <ActionRow icon="language" label="Language" />
                    <ActionRow icon="info" label="About ApnaShehar" />
                    <ActionRow icon="description" label="Terms & Privacy" />
                    <ActionRow icon="help" label="Help & Support" />
                </View>

                {/* Danger Zone */}
                <View style={styles.section}>
                    <ActionRow icon="logout" label="Log Out" danger />
                </View>

                <Text style={styles.versionText}>ApnaShehar v1.0.0</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollContent: {
        padding: 16,
    },
    section: {
        backgroundColor: colors.surface,
        borderRadius: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: 'bold',
        color: colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 8,
    },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    settingIcon: {
        marginRight: 14,
    },
    settingContent: {
        flex: 1,
    },
    settingLabel: {
        fontSize: 15,
        color: colors.text,
        fontWeight: '500',
    },
    settingDesc: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: 2,
    },
    versionText: {
        textAlign: 'center',
        color: colors.textMuted,
        fontSize: 12,
        marginTop: 8,
        marginBottom: 24,
    },
});
