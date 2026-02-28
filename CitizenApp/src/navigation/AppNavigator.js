import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Screens
import ComplaintSubmissionScreen from '../screens/ComplaintSubmissionScreen';
import MyComplaintsScreen from '../screens/MyComplaintsScreen';
import AIChatbotScreen from '../screens/AIChatbotScreen';
import ProfileScreen from '../screens/ProfileScreen';
import HistoryScreen from '../screens/HistoryScreen';
import SettingsScreen from '../screens/SettingsScreen';
import LoginScreen from '../screens/LoginScreen';

// Custom Drawer
import CustomDrawerContent from './CustomDrawerContent';

import { colors } from '../theme/colors';
import { getCurrentUser, signOut } from '../services/authService';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

const headerTheme = {
    headerStyle: { backgroundColor: colors.primary },
    headerTintColor: '#FFFFFF',
    headerTitleStyle: { fontWeight: 'bold', color: '#FFFFFF', fontSize: 18 },
    headerShadowVisible: false,
    headerBackTitleVisible: false,
    headerBackButtonMenuEnabled: false,
};

// Stack navigator for the main complaint flow
function HomeStack() {
    return (
        <Stack.Navigator screenOptions={headerTheme}>
            <Stack.Screen
                name="MyComplaints"
                component={MyComplaintsScreen}
                options={({ navigation }) => ({
                    title: 'ApnaShehar',
                    headerLeft: () => (
                        <TouchableOpacity
                            onPress={() => navigation.getParent()?.openDrawer()}
                            style={{ paddingRight: 16, paddingVertical: 4 }}
                        >
                            <Icon name="menu" size={26} color="#FFFFFF" />
                        </TouchableOpacity>
                    ),
                })}
            />
            <Stack.Screen
                name="SubmitComplaint"
                component={ComplaintSubmissionScreen}
                options={({ navigation }) => ({
                    title: 'Submit a Complaint',
                    headerLeft: () => (
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            style={{ paddingRight: 16, paddingVertical: 4 }}
                        >
                            <Icon name="arrow-back" size={26} color="#FFFFFF" />
                        </TouchableOpacity>
                    ),
                })}
            />
        </Stack.Navigator>
    );
}

const drawerScreenOptions = {
    ...headerTheme,
    drawerActiveTintColor: colors.primary,
    drawerInactiveTintColor: colors.textSecondary,
    drawerActiveBackgroundColor: colors.primaryLight,
    drawerLabelStyle: { fontSize: 15, fontWeight: '500', marginLeft: -8 },
    drawerStyle: { backgroundColor: colors.background, width: 280 },
    sceneContainerStyle: { backgroundColor: colors.background },
};

function MainDrawer({ onSignOut }) {
    return (
        <Drawer.Navigator
            initialRouteName="Home"
            drawerContent={(props) => (
                <CustomDrawerContent {...props} onSignOut={onSignOut} />
            )}
            screenOptions={drawerScreenOptions}
        >
            <Drawer.Screen
                name="Home"
                component={HomeStack}
                options={{
                    headerShown: false,
                    drawerIcon: ({ color, size }) => <Icon name="home" color={color} size={size} />,
                }}
            />
            <Drawer.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    drawerIcon: ({ color, size }) => <Icon name="person" color={color} size={size} />,
                }}
            />
            <Drawer.Screen
                name="History"
                component={HistoryScreen}
                options={{
                    title: 'Complaint History',
                    drawerIcon: ({ color, size }) => <Icon name="history" color={color} size={size} />,
                }}
            />
            <Drawer.Screen
                name="AIChatbot"
                component={AIChatbotScreen}
                options={{
                    title: 'AI Assistant',
                    drawerIcon: ({ color, size }) => <Icon name="smart-toy" color={color} size={size} />,
                }}
            />
            <Drawer.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                    drawerIcon: ({ color, size }) => <Icon name="settings" color={color} size={size} />,
                }}
            />
        </Drawer.Navigator>
    );
}

export default function AppNavigator() {
    const [isAuthenticated, setIsAuthenticated] = useState(!!getCurrentUser());

    const handleAuthSuccess = () => setIsAuthenticated(true);

    const handleSignOut = () => {
        signOut();
        setIsAuthenticated(false);
    };

    return (
        <NavigationContainer>
            {isAuthenticated ? (
                <MainDrawer onSignOut={handleSignOut} />
            ) : (
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="Login">
                        {() => <LoginScreen onAuthSuccess={handleAuthSuccess} />}
                    </Stack.Screen>
                </Stack.Navigator>
            )}
        </NavigationContainer>
    );
}
