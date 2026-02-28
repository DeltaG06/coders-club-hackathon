import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getComplaints } from '../services/complaintService';
import { colors } from '../theme/colors';

export default function HistoryScreen() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            const data = await getComplaints();
            setHistory(data);
            setLoading(false);
        };
        fetchHistory();
    }, []);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Resolved': return colors.success;
            case 'In Progress': return colors.warning;
            case 'Submitted': return colors.info;
            default: return colors.primary;
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Resolved': return 'check-circle';
            case 'In Progress': return 'autorenew';
            case 'Submitted': return 'schedule';
            default: return 'info';
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.cardLeft}>
                <View style={[styles.iconContainer, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Icon name={getStatusIcon(item.status)} size={24} color={getStatusColor(item.status)} />
                </View>
            </View>
            <View style={styles.cardContent}>
                <Text style={styles.descText} numberOfLines={2}>{item.description}</Text>
                <View style={styles.metaRow}>
                    <Text style={styles.categoryBadge}>{item.category}</Text>
                    <Text style={styles.dateText}>{new Date(item.date).toLocaleDateString()}</Text>
                </View>
                <View style={styles.statusRow}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
                    {item.department && (
                        <Text style={styles.deptText}>• {item.department}</Text>
                    )}
                </View>
            </View>
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container} edges={['bottom']}>
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <FlatList
                data={history}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.center}>
                        <Icon name="history" size={64} color={colors.textMuted} />
                        <Text style={styles.emptyText}>No complaint history</Text>
                    </View>
                }
            />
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
    listContent: {
        padding: 16,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: colors.border,
    },
    cardLeft: {
        marginRight: 14,
        justifyContent: 'center',
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardContent: {
        flex: 1,
    },
    descText: {
        fontSize: 15,
        color: colors.text,
        fontWeight: '600',
        marginBottom: 6,
    },
    metaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    categoryBadge: {
        fontSize: 11,
        color: colors.primary,
        fontWeight: 'bold',
        backgroundColor: colors.primary + '20',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        overflow: 'hidden',
    },
    dateText: {
        fontSize: 12,
        color: colors.textMuted,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    deptText: {
        fontSize: 11,
        color: colors.textSecondary,
        marginLeft: 8,
    },
    emptyText: {
        color: colors.textMuted,
        fontSize: 16,
        marginTop: 12,
    },
});
