import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, StyleSheet,
    ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { signIn, signUp } from '../services/authService';
import { colors } from '../theme/colors';

export default function LoginScreen({ onAuthSuccess }) {
    const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async () => {
        if (!email.trim() || !password) {
            Alert.alert('Missing fields', 'Please enter your email and password.');
            return;
        }
        setLoading(true);
        try {
            if (mode === 'signup') {
                await signUp(email.trim(), password);
            } else {
                await signIn(email.trim(), password);
            }
            onAuthSuccess();
        } catch (err) {
            const msg = err.message
                .replace(/_/g, ' ')
                .replace('EMAIL ALREADY IN USE', 'Email already registered. Please sign in.')
                .replace('INVALID LOGIN CREDENTIALS', 'Invalid email or password.')
                .replace('WEAK PASSWORD', 'Password must be at least 6 characters.');
            Alert.alert('Authentication Failed', msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.logoContainer}>
                            <Icon name="location-city" size={48} color={colors.primary} />
                        </View>
                        <Text style={styles.title}>ApnaShehar</Text>
                        <Text style={styles.subtitle}>Your city, your voice</Text>
                    </View>

                    {/* Mode toggle */}
                    <View style={styles.toggleRow}>
                        <TouchableOpacity
                            style={[styles.toggleBtn, mode === 'signin' && styles.toggleBtnActive]}
                            onPress={() => setMode('signin')}
                        >
                            <Text style={[styles.toggleText, mode === 'signin' && styles.toggleTextActive]}>
                                Sign In
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleBtn, mode === 'signup' && styles.toggleBtnActive]}
                            onPress={() => setMode('signup')}
                        >
                            <Text style={[styles.toggleText, mode === 'signup' && styles.toggleTextActive]}>
                                Sign Up
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Email */}
                    <View style={styles.fieldGroup}>
                        <View style={styles.inputRow}>
                            <Icon name="email" size={20} color={colors.textMuted} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Email address"
                                placeholderTextColor={colors.textMuted}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                returnKeyType="next"
                            />
                        </View>
                    </View>

                    {/* Password */}
                    <View style={styles.fieldGroup}>
                        <View style={styles.inputRow}>
                            <Icon name="lock" size={20} color={colors.textMuted} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Password"
                                placeholderTextColor={colors.textMuted}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                returnKeyType="done"
                                onSubmitEditing={handleSubmit}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                <Icon
                                    name={showPassword ? 'visibility-off' : 'visibility'}
                                    size={20}
                                    color={colors.textMuted}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Submit */}
                    <TouchableOpacity
                        style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
                        onPress={handleSubmit}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        {loading ? (
                            <ActivityIndicator color={colors.white} />
                        ) : (
                            <Text style={styles.submitText}>
                                {mode === 'signin' ? 'Sign In' : 'Create Account'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    <Text style={styles.footerText}>
                        {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
                        <Text
                            style={styles.footerLink}
                            onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
                        >
                            {mode === 'signin' ? 'Sign Up' : 'Sign In'}
                        </Text>
                    </Text>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    flex: { flex: 1 },
    content: { padding: 28, flexGrow: 1, justifyContent: 'center' },
    header: { alignItems: 'center', marginBottom: 40 },
    logoContainer: {
        width: 90, height: 90, borderRadius: 45,
        backgroundColor: colors.primaryLight,
        justifyContent: 'center', alignItems: 'center',
        marginBottom: 16,
    },
    title: { fontSize: 28, fontWeight: 'bold', color: colors.text },
    subtitle: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
    toggleRow: {
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: 28,
        overflow: 'hidden',
    },
    toggleBtn: { flex: 1, paddingVertical: 12, alignItems: 'center' },
    toggleBtnActive: { backgroundColor: colors.primary },
    toggleText: { fontSize: 15, fontWeight: '600', color: colors.textMuted },
    toggleTextActive: { color: colors.white },
    fieldGroup: { marginBottom: 16 },
    inputRow: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.surface,
        borderWidth: 1, borderColor: colors.border,
        borderRadius: 12, paddingHorizontal: 14,
    },
    inputIcon: { marginRight: 10 },
    input: { flex: 1, height: 50, fontSize: 15, color: colors.text },
    submitBtn: {
        backgroundColor: colors.primary,
        borderRadius: 12, height: 52,
        justifyContent: 'center', alignItems: 'center',
        marginTop: 8,
        elevation: 4,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3, shadowRadius: 6,
    },
    submitBtnDisabled: { backgroundColor: colors.textMuted, elevation: 0, shadowOpacity: 0 },
    submitText: { color: colors.white, fontSize: 17, fontWeight: 'bold' },
    footerText: { textAlign: 'center', marginTop: 20, color: colors.textMuted, fontSize: 14 },
    footerLink: { color: colors.primary, fontWeight: '600' },
});
