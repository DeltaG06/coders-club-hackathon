import React, { useState } from 'react';
import {
    View, Text, StyleSheet, TextInput, TouchableOpacity,
    ScrollView, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../theme/colors';

export default function ProfileScreen() {
    const [isEditing, setIsEditing] = useState(false);
    const [user, setUser] = useState({
        name: 'Rahul Sharma',
        email: 'rahul.sharma@email.com',
        phone: '+91 98765 43210',
        address: 'Sector 15, Chandigarh',
        complaintsCount: 12,
        resolvedCount: 9,
    });
    const [editData, setEditData] = useState({ ...user });

    const handleEdit = () => {
        setEditData({ ...user });
        setIsEditing(true);
    };

    const handleSave = () => {
        setUser({ ...user, ...editData });
        setIsEditing(false);
        Alert.alert('Success', 'Profile updated successfully!');
    };

    const handleCancel = () => {
        setEditData({ ...user });
        setIsEditing(false);
    };

    const StatCard = ({ label, value, icon }) => (
        <View style={styles.statCard}>
            <Icon name={icon} size={28} color={colors.primary} />
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );

    const InfoRow = ({ icon, label, value, field }) => (
        <View style={styles.infoRow}>
            <Icon name={icon} size={22} color={colors.primary} style={styles.infoIcon} />
            <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{label}</Text>
                {isEditing && field ? (
                    <TextInput
                        style={styles.editInput}
                        value={editData[field]}
                        onChangeText={(text) => setEditData({ ...editData, [field]: text })}
                        placeholderTextColor={colors.textMuted}
                        returnKeyType="next"
                    />
                ) : (
                    <Text style={styles.infoValue}>{value}</Text>
                )}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 80}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Avatar Section */}
                    <View style={styles.avatarSection}>
                        <View style={styles.avatarContainer}>
                            <Icon name="person" size={60} color={colors.white} />
                        </View>
                        {isEditing ? (
                            <TextInput
                                style={styles.editNameInput}
                                value={editData.name}
                                onChangeText={(text) => setEditData({ ...editData, name: text })}
                                placeholderTextColor={colors.textMuted}
                            />
                        ) : (
                            <Text style={styles.userName}>{user.name}</Text>
                        )}
                        <Text style={styles.userEmail}>{user.email}</Text>
                    </View>

                    {/* Stats */}
                    <View style={styles.statsRow}>
                        <StatCard label="Total" value={user.complaintsCount} icon="assignment" />
                        <StatCard label="Resolved" value={user.resolvedCount} icon="check-circle" />
                        <StatCard label="Pending" value={user.complaintsCount - user.resolvedCount} icon="pending" />
                    </View>

                    {/* Info Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Personal Information</Text>
                        <InfoRow icon="phone" label="Phone" value={user.phone} field="phone" />
                        <InfoRow icon="email" label="Email" value={user.email} field="email" />
                        <InfoRow icon="location-on" label="Address" value={user.address} field="address" />
                    </View>

                    {/* Action Buttons */}
                    {isEditing ? (
                        <View style={styles.editActions}>
                            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                                <Icon name="check" size={20} color={colors.white} />
                                <Text style={styles.saveButtonText}>Save Changes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                                <Icon name="close" size={20} color={colors.primary} />
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
                            <Icon name="edit" size={20} color={colors.white} />
                            <Text style={styles.editButtonText}>Edit Profile</Text>
                        </TouchableOpacity>
                    )}

                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    flex: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
    },
    avatarSection: {
        alignItems: 'center',
        marginBottom: 24,
    },
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        borderWidth: 3,
        borderColor: colors.silver,
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text,
    },
    editNameInput: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.text,
        borderBottomWidth: 2,
        borderBottomColor: colors.primary,
        paddingVertical: 4,
        paddingHorizontal: 12,
        textAlign: 'center',
        minWidth: 200,
    },
    userEmail: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: 4,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    statCard: {
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginHorizontal: 4,
        borderWidth: 1,
        borderColor: colors.border,
    },
    statValue: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.text,
        marginTop: 8,
    },
    statLabel: {
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: 2,
    },
    section: {
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: colors.border,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: 16,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    infoIcon: {
        marginRight: 14,
    },
    infoContent: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 12,
        color: colors.textMuted,
    },
    infoValue: {
        fontSize: 15,
        color: colors.text,
        marginTop: 2,
    },
    editInput: {
        fontSize: 15,
        color: colors.text,
        borderBottomWidth: 1.5,
        borderBottomColor: colors.primary,
        paddingVertical: 4,
        marginTop: 2,
    },
    editActions: {
        gap: 10,
    },
    editButton: {
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 8,
    },
    editButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
    saveButton: {
        backgroundColor: colors.success,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 8,
    },
    saveButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
    cancelButton: {
        backgroundColor: colors.surface,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 8,
        borderWidth: 1,
        borderColor: colors.border,
    },
    cancelButtonText: {
        color: colors.primary,
        fontSize: 16,
        fontWeight: '600',
    },
});
