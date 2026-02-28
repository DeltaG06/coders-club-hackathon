import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getComplaints } from '../services/complaintService';
import { colors } from '../theme/colors';
const x = 10;
export default function MyComplaintsScreen({ navigation }) {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchComplaints = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getComplaints();
            setComplaints(data);
        } catch (err) {
            console.error('[MyComplaints] fetch failed:', err.message);
            setError(err.message || 'Could not load complaints.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            fetchComplaints();
        });
        return unsubscribe;
    }, [navigation]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Submitted': return colors.info;
            case 'In Progress': return colors.warning;
            case 'Resolved': return colors.success;
            default: return colors.primary;
        }
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity style={styles.card} activeOpacity={0.7} onPress={() => { }}>
            <View style={styles.cardHeader}>
                <View style={styles.idContainer}>
                    <Icon name="confirmation-number" size={16} color={colors.primary} />
                    <Text style={styles.idText}>{item.id}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: getStatusColor(item.status) + '20', borderColor: getStatusColor(item.status) }]}>
                    <View style={[styles.badgeDot, { backgroundColor: getStatusColor(item.status) }]} />
                    <Text style={[styles.badgeText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
                </View>
            </View>

            <Text style={styles.titleText} numberOfLines={2}>{item.description}</Text>

            <View style={styles.detailsRow}>
                <View style={styles.categoryContainer}>
                    <Icon name="label" size={14} color={colors.textMuted} />
                    <Text style={styles.categoryText}>{item.category}</Text>
                </View>
                <View style={styles.dateContainer}>
                    <Icon name="schedule" size={14} color={colors.textMuted} />
                    <Text style={styles.dateText}>{new Date(item.date).toLocaleDateString()}</Text>
                </View>
            </View>

            {item.department && (
                <View style={styles.deptContainer}>
                    <Icon name="business" size={14} color={colors.accent} />
                    <Text style={styles.deptText}>{item.department}</Text>
                </View>
            )}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
            {loading && complaints.length === 0 ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={styles.loadingText}>Loading complaints...</Text>
                </View>
            ) : error ? (
                <View style={styles.center}>
                    <Icon name="wifi-off" size={64} color={colors.textMuted} />
                    <Text style={styles.emptyTitle}>Could not load complaints</Text>
                    <Text style={styles.emptySubtitle}>{error}</Text>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={fetchComplaints}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.retryText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={complaints}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    refreshControl={
                        <RefreshControl
                            refreshing={loading}
                            onRefresh={fetchComplaints}
                            tintColor={colors.primary}
                            colors={[colors.primary]}
                        />
                    }
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <Icon name="inbox" size={64} color={colors.textMuted} />
                            <Text style={styles.emptyTitle}>No Complaints</Text>
                            <Text style={styles.emptySubtitle}>Tap + to submit your first complaint</Text>
                        </View>
                    }
                />
            )}

            {/* FABs */}
            <View style={styles.fabContainer}>
                <TouchableOpacity
                    style={styles.chatFab}
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('AIChatbot')}
                >
                    <Icon name="smart-toy" size={24} color={colors.white} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.fab}
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('SubmitComplaint')}
                >
                    <Icon name="add" size={30} color={colors.white} />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 80,
    },
    loadingText: {
        color: colors.textSecondary,
        marginTop: 12,
        fontSize: 14,
    },
    emptyTitle: {
        color: colors.text,
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 16,
    },
    emptySubtitle: {
        color: colors.textMuted,
        fontSize: 14,
        marginTop: 4,
    },
    listContent: {
        padding: 16,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: 14,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: colors.border,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    idContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    idText: {
        fontWeight: 'bold',
        color: colors.primary,
        fontSize: 14,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        gap: 5,
    },
    badgeDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: 'bold',
    },
    titleText: {
        fontSize: 15,
        color: colors.text,
        marginBottom: 10,
        lineHeight: 21,
    },
    detailsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    categoryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    categoryText: {
        color: colors.textSecondary,
        fontWeight: '500',
        fontSize: 13,
    },
    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    dateText: {
        color: colors.textMuted,
        fontSize: 13,
    },
    deptContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: 6,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    deptText: {
        color: colors.accent,
        fontSize: 12,
        fontWeight: '600',
    },
    retryButton: {
        marginTop: 16,
        backgroundColor: colors.primary,
        paddingHorizontal: 28,
        paddingVertical: 10,
        borderRadius: 20,
    },
    retryText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    fabContainer: {
        position: 'absolute',
        bottom: 24,
        right: 20,
        alignItems: 'center',
    },
    fab: {
        backgroundColor: colors.primary,
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
    },
    chatFab: {
        backgroundColor: colors.accent,
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        marginBottom: 14,
    },
});
