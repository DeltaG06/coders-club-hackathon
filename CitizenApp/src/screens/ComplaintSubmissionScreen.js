import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, StyleSheet,
    ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView,
    Platform, Image, ActionSheetIOS,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { submitComplaint } from '../services/complaintService';
import { colors } from '../theme/colors';

const IMAGE_OPTIONS = {
    mediaType: 'photo',
    quality: 0.8,
    maxWidth: 1024,
    maxHeight: 1024,
    includeBase64: false,
    saveToPhotos: false,
};

export default function ComplaintSubmissionScreen({ navigation }) {
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        description: '',
    });
    const [imageUri, setImageUri] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleImagePick = () => {
        // Show action sheet with Camera / Gallery / Cancel options
        Alert.alert(
            'Add Photo',
            'Choose how to add your photo',
            [
                {
                    text: 'Take Photo',
                    onPress: () => openCamera(),
                },
                {
                    text: 'Choose from Gallery',
                    onPress: () => openGallery(),
                },
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
            ],
            { cancelable: true }
        );
    };

    const openCamera = () => {
        launchCamera(IMAGE_OPTIONS, (response) => {
            if (response.didCancel) return;
            if (response.errorCode) {
                Alert.alert('Camera Error', response.errorMessage || 'Unable to open camera.');
                return;
            }
            if (response.assets && response.assets.length > 0) {
                setImageUri(response.assets[0].uri);
            }
        });
    };

    const openGallery = () => {
        launchImageLibrary(IMAGE_OPTIONS, (response) => {
            if (response.didCancel) return;
            if (response.errorCode) {
                Alert.alert('Gallery Error', response.errorMessage || 'Unable to open gallery.');
                return;
            }
            if (response.assets && response.assets.length > 0) {
                setImageUri(response.assets[0].uri);
            }
        });
    };

    const removeImage = () => {
        Alert.alert('Remove Photo', 'Are you sure you want to remove this photo?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Remove', style: 'destructive', onPress: () => setImageUri(null) },
        ]);
    };

    const handleSubmit = async () => {
        const name = formData.name?.trim();
        const location = formData.location?.trim();
        const description = formData.description?.trim();

        if (!name || !location || !description) {
            Alert.alert("Missing Fields", "Please fill all fields before submitting.");
            return;
        }

        if (description.length < 10) {
            Alert.alert("Description Too Short", "Please enter at least 10 characters in the description.");
            return;
        }

        setLoading(true);
        try {
            const response = await submitComplaint({ ...formData, name, location, description, imageUri });
            Alert.alert(
                "Complaint Submitted",
                `ID: ${response.id}\nCategory: ${response.category}\nUrgency: ${response.urgency}\nEstimated: ${response.estimatedResolution}`,
                [{ text: "OK", onPress: () => navigation.goBack() }]
            );
        } catch (error) {
            console.error('[ComplaintSubmission] submit failed:', error);

            let message = "Failed to submit complaint. Please try again.";
            if (error?.message) {
                if (error.message.includes('description must be at least 10 characters')) {
                    message = "Please enter a more detailed description (at least 10 characters).";
                } else if (
                    error.message.includes('Missing or invalid Authorization header') ||
                    error.message.includes('Invalid or expired token')
                ) {
                    message = "Your session has expired or you are not logged in. Please log in again.";
                } else if (error.message.includes('Failed to process complaint')) {
                    message = "Our AI service is temporarily unavailable. Please try again in a moment.";
                } else {
                    message = error.message;
                }
            }

            Alert.alert("Error", message);
        } finally {
            setLoading(false);
        }
    };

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
                    {/* Name */}
                    <View style={styles.fieldGroup}>
                        <View style={styles.labelRow}>
                            <Icon name="person" size={18} color={colors.primary} />
                            <Text style={styles.label}>Full Name</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your name"
                            placeholderTextColor={colors.textMuted}
                            value={formData.name}
                            onChangeText={(text) => setFormData({ ...formData, name: text })}
                            returnKeyType="next"
                        />
                    </View>

                    {/* Location */}
                    <View style={styles.fieldGroup}>
                        <View style={styles.labelRow}>
                            <Icon name="location-on" size={18} color={colors.primary} />
                            <Text style={styles.label}>Location</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. Main Street, Near Park"
                            placeholderTextColor={colors.textMuted}
                            value={formData.location}
                            onChangeText={(text) => setFormData({ ...formData, location: text })}
                            returnKeyType="next"
                        />
                    </View>

                    {/* Description */}
                    <View style={styles.fieldGroup}>
                        <View style={styles.labelRow}>
                            <Icon name="description" size={18} color={colors.primary} />
                            <Text style={styles.label}>Describe the Issue</Text>
                        </View>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Please provide detailed information..."
                            placeholderTextColor={colors.textMuted}
                            multiline
                            numberOfLines={5}
                            value={formData.description}
                            onChangeText={(text) => setFormData({ ...formData, description: text })}
                        />
                    </View>

                    {/* Photo Section */}
                    <View style={styles.fieldGroup}>
                        <View style={styles.labelRow}>
                            <Icon name="photo-camera" size={18} color={colors.primary} />
                            <Text style={styles.label}>Photo Evidence</Text>
                            <Text style={styles.optionalTag}>Optional</Text>
                        </View>

                        {imageUri ? (
                            // Image Preview
                            <View style={styles.imagePreviewContainer}>
                                <Image source={{ uri: imageUri }} style={styles.imagePreview} resizeMode="cover" />
                                <View style={styles.imageActions}>
                                    <TouchableOpacity style={styles.changePhotoBtn} onPress={handleImagePick}>
                                        <Icon name="edit" size={16} color={colors.white} />
                                        <Text style={styles.changePhotoBtnText}>Change</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.removePhotoBtn} onPress={removeImage}>
                                        <Icon name="delete" size={16} color={colors.danger} />
                                        <Text style={styles.removePhotoBtnText}>Remove</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ) : (
                            // Upload Button
                            <TouchableOpacity style={styles.imageButton} onPress={handleImagePick} activeOpacity={0.7}>
                                <View style={styles.imageButtonInner}>
                                    <Icon name="add-a-photo" size={32} color={colors.primary} />
                                    <Text style={styles.imageButtonText}>Add Photo / Evidence</Text>
                                    <Text style={styles.imageButtonHint}>Camera or Gallery</Text>
                                </View>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Submit */}
                    <TouchableOpacity
                        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                        onPress={handleSubmit}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        {loading ? (
                            <ActivityIndicator color={colors.white} />
                        ) : (
                            <View style={styles.submitContent}>
                                <Icon name="send" size={20} color={colors.white} />
                                <Text style={styles.submitButtonText}>Submit Complaint</Text>
                            </View>
                        )}
                    </TouchableOpacity>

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
    fieldGroup: {
        marginBottom: 20,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    label: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text,
    },
    optionalTag: {
        fontSize: 11,
        color: colors.textMuted,
        backgroundColor: colors.surface,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        overflow: 'hidden',
        marginLeft: 4,
    },
    input: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        padding: 14,
        fontSize: 15,
        color: colors.text,
    },
    textArea: {
        height: 120,
        textAlignVertical: 'top',
    },
    imageButton: {
        backgroundColor: colors.primaryLight,
        borderWidth: 1.5,
        borderColor: colors.primary,
        borderStyle: 'dashed',
        borderRadius: 12,
        overflow: 'hidden',
    },
    imageButtonInner: {
        padding: 28,
        alignItems: 'center',
    },
    imageButtonText: {
        color: colors.primary,
        fontSize: 15,
        fontWeight: '600',
        marginTop: 10,
    },
    imageButtonHint: {
        color: colors.textMuted,
        fontSize: 12,
        marginTop: 4,
    },
    imagePreviewContainer: {
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.border,
    },
    imagePreview: {
        width: '100%',
        height: 200,
    },
    imageActions: {
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    changePhotoBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: colors.primary,
        padding: 12,
    },
    changePhotoBtnText: {
        color: colors.white,
        fontWeight: '600',
        fontSize: 14,
    },
    removePhotoBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: colors.surface,
        padding: 12,
    },
    removePhotoBtnText: {
        color: colors.danger,
        fontWeight: '600',
        fontSize: 14,
    },
    submitButton: {
        backgroundColor: colors.primary,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        elevation: 4,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
    },
    submitButtonDisabled: {
        backgroundColor: colors.textMuted,
        elevation: 0,
        shadowOpacity: 0,
    },
    submitContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    submitButtonText: {
        color: colors.white,
        fontSize: 17,
        fontWeight: 'bold',
    },
});
