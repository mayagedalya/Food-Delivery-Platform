import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform
} from 'react-native';

import { API_URL } from '../apiConfig';
import { useAuth } from '../context/AuthContext';
import { AuthenticatedFetch } from '../context/AuthenticatedFetch';
import { useRouter , Stack} from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { profileStyles } from '../styles/profileStyles';
import { useTheme } from '../context/ThemeContext';
// Displays the user profile, including personal details, navigation menu to settings, and logout functionality.
export default function ProfileScreen() {
  const { user, setUser, token, logout } = useAuth();
  const { colors } = useTheme();
  const styles = profileStyles(colors);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const router = useRouter();
// Fetches updated user profile data from the server and updates the auth context.
const fetchInitialData = useCallback(async () => {
  if (!user?.id || !token) return;

  try {
    setLoading(true);
    const userRes = await AuthenticatedFetch(`/api/users/${user.id}`, token);

    if (userRes.status === 401) {
      await logout();
      return;
    }

    if (!userRes.ok) {
      const text = await userRes.text().catch(() => 'Unknown error');
      throw new Error(`Failed to load profile data (${userRes.status})`);
    }

    const userDetails = await userRes.json();
    setUserData(userDetails);
    setUser(prevUser => ({ ...prevUser, ...userDetails }));

  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}, [user?.id, token, setUser, logout]);

useEffect(() => {
  if (!user?.id || !token) return;

  fetchInitialData();
}, [user?.id, token]);

// Handles the logout process, showing a confirmation alert before clearing the auth state.
const handleLogout = async () => {
     const doLogout = async () => {
         if (logout) await logout();
         else setUser(null);
         router.replace('/'); 
     };

     if (Platform.OS === 'web') {
         if (window.confirm("Are you sure you want to log out?")) {
             await doLogout();
         }
     } else {
         Alert.alert(
             "Log Out",
             "Are you sure you want to log out?",
             [
                 { text: "Cancel", style: "cancel" },
                 { text: "Log Out", style: "destructive", onPress: doLogout }
             ]
         );
     }
 };
// Reusable component for menu navigation buttons in the profile settings.
  const MenuButton = ({ icon, title, onPress, isDestructive }) => (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={styles.menuButton}
    >
      <View style={styles.menuLeft}>
        <Ionicons
          name={icon}
          size={24}
          color={isDestructive ? '#FF3254' : '#00C2E8'}
        />

        <Text
          style={[
            styles.menuTitle,
            isDestructive && { color: '#FF3254' },
          ]}
        >
          {title}
        </Text>
      </View>

      <Ionicons name="chevron-forward" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  const imageMapping = {
    '/images/defaultUser.png': require('../assets/images/defaultUser.png'),
    };

    const fallbackImage = require('../assets/images/defaultUser.png');
  // Error handling state: Shows error message and a retry button if data fetch fails.
  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity onPress={fetchInitialData}>
          <Text style={{ color: '#00C2E8', marginTop: 10 }}>
            Try Again
          </Text>
        </TouchableOpacity>
      </View>
    );
  }
 // Not logged in state: Displays a prompt to navigate to the login screen.
  if (!user) {
    return (
      <View style={styles.centerContainer}>
        <Text>You are not logged in</Text>

        <TouchableOpacity onPress={() => router.push('/login')}>
          <Text style={{ color: '#00C2E8', marginTop: 10 }}>
            Go to Login
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#00C2E8" />
      </View>
    );
  }


  return (
    <>
    <Stack.Screen options={{  title: 'Profile',  headerBackTitle: 'Back', }} />
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Profile Header: Displays avatar, display name, and username */}
      <View style={styles.profileHeader}>
        <Image
            source={!userData.image
                            ? fallbackImage
                            : /^(data:|https?:)/.test(userData.image)
                                ? { uri: userData.image }
                                : imageMapping[userData.image] || fallbackImage}
              style={styles.avatar} />

        <Text style={styles.displayName}>
          {userData?.displayName}
        </Text>

        <Text style={styles.username}>
          @{userData?.name}
        </Text>
      </View>
      {/* Profile Menu: Navigation buttons for various settings */}
      <View style={styles.menuContainer}>
        <MenuButton
          icon="person-outline"
          title="Personal Info"
          onPress={() => router.push('/profile/personalInfo')}
        />

        <MenuButton
          icon="location-outline"
          title="My Addresses"
          onPress={() => router.push('/profile/addresses')}
        />

        <MenuButton
          icon="receipt-outline"
          title="Order History"
          onPress={() => router.push('/profile/orderHistory')}
        />

        <MenuButton
          icon="shield-checkmark-outline"
          title="Security"
          onPress={() => router.push('/profile/security')}
        />

        <MenuButton
          icon="heart-outline"
          title="Favorites"
          onPress={() => router.push('/profile/favorites')}
        />

        <MenuButton
          icon="log-out-outline"
          title="Log Out"
          isDestructive
          onPress={handleLogout}
        />
      </View>
    </ScrollView>
    </>
  );
}