import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { useFavorites } from '../../hooks/useFavorites';
import { AuthenticatedFetch } from '../../context/AuthenticatedFetch';
import { useAuth } from '../../context/AuthContext';
import MenuScreen from '../../components/MenuScreen';
import { FavoritesScreenStyles } from '../../styles/FavoritesScreenStyles';
import {Stack } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';

// Displays a list of the user's favorited restaurants. Allows tapping a restaurant to view its full menu.
export default function FavoritesScreen() {
    const { colors } = useTheme();
    const styles = FavoritesScreenStyles(colors);
    const { user, token } = useAuth();
    const { favorites, toggleFavorite } = useFavorites();
    const [allRestaurants, setAllRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRestaurant, setSelectedRestaurant] = useState(null);

    // Fetches the master list of all restaurants from the API when the screen loads.
    useEffect(() => {
        const fetchRestaurants = async () => {
            try {
                const response = await AuthenticatedFetch('/api/restaurants', token);
                if (response.ok) {
                    const data = await response.json();
                    setAllRestaurants(data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchRestaurants();
    }, [token]);

    // Filters the complete restaurant list to only include those saved in the user's favorites array.
    const favoriteRestaurants = allRestaurants.filter(r => favorites.includes(r.id));

    // Fallback image configurations to prevent crashes if a restaurant is missing a valid image.
    const imageMapping = {
    '/images/defaultRestaurant.png': require('../../assets/images/defaultRestaurant.png'),
    };

    const fallbackImage = require('../../assets/images/defaultRestaurant.png');
    if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#00C2E8" /></View>;

    return (
        <View style={styles.container}>
            {/* Configures the navigation header for the Favorites screen */}
            <Stack.Screen options={{  title: 'My Favorites',  headerBackTitle: 'Back', }} />
            <Text style={styles.title}>Favorite Restaurants ⭐</Text>
            {/* Renders an empty state message if no favorites exist, otherwise renders the list */}
            {favorites.length === 0 ? (
                <Text style={styles.emptyText}>You haven't added any favorite restaurants yet.</Text>
            ) : (
                <FlatList
                    data={favoriteRestaurants}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity 
                            style={styles.card} 
                            onPress={() => setSelectedRestaurant(item)}
                        >
                            <Image
                                source={
                            !item.image
                            ? fallbackImage
                            : /^(data:|https?:)/.test(item.image)
                                ? { uri: item.image }
                                : imageMapping[item.image] || fallbackImage
                        }  
                 style={styles.image} />
                            <View style={styles.info}>
                                <Text style={styles.name}>{item.name}</Text>
                                <Text style={styles.address}>📍 {item.address}</Text>
                            </View>
                            <Text style={styles.star}>⭐</Text>
                        </TouchableOpacity>
                    )}
                />
            )}
            {/* Renders the restaurant menu modal when a specific restaurant card is pressed */}
            <MenuScreen 
                visible={!!selectedRestaurant}
                restaurantId={selectedRestaurant ? selectedRestaurant.id : null} 
                isFavorite={selectedRestaurant ? favorites.includes(selectedRestaurant.id) : false}
                onToggleFavorite={() => {
                    if (selectedRestaurant) toggleFavorite(selectedRestaurant.id);
                }}
                onClose={() => setSelectedRestaurant(null)} 
            />
        </View>
    );
}