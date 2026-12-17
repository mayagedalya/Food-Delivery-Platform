import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router'; 
import { API_URL } from '../apiConfig';
import { ownerRestaurantCardStyles } from '../styles/ownerRestaurantCardStyles';
import { useTheme } from '../context/ThemeContext';

// A card component to display restaurant details for the owner, with options to edit or delete.
export default function RestaurantCard({ restaurant, onDelete }) {
    const { colors } = useTheme();
    const styles = ownerRestaurantCardStyles(colors);
    const router = useRouter();

    // Navigates the owner to the restaurant management page for editing
    const handlePress = () => {
        router.push({
            pathname: '/ownerManagementPage',
            params: { id: restaurant.id }
        });
    };

    const imageMapping = {
    '/images/defaultRestaurant.png': require('../assets/images/defaultRestaurant.png'),
    };

    const fallbackImage = require('../assets/images/defaultRestaurant.png');
    

    return (
        <TouchableOpacity 
            style={styles.cardContainer} 
            onPress={handlePress}
            activeOpacity={0.8}
        >
            {/* Restaurant image with fallback for missing or local images */}
            <Image
                
                 source={
                    !restaurant.image
                    ? fallbackImage
                    : /^(data:|https?:)/.test(restaurant.image)
                        ? { uri: restaurant.image }
                        : imageMapping[restaurant.image] || fallbackImage
                }
                style={styles.cardImage}
                />

            <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>{restaurant.name}</Text>
                
                <Text style={styles.cardText}>
                    📍 {restaurant.address}
                </Text>
                {/* Badge list for restaurant categories */}
                {restaurant.categories && restaurant.categories.length > 0 && (
                    <View style={styles.categoriesContainer}>
                        {restaurant.categories.map((cat, idx) => (
                            <View key={idx} style={styles.badge}>
                                <Text style={styles.badgeText}>🏷️ {cat}</Text>
                            </View>
                        ))}
                    </View>
                )}

                <View style={styles.footer}>
                    {/* Delete button: uses stopPropagation to prevent triggering the card's press event */}
                    <TouchableOpacity
                        style={styles.deleteBtn}
                        onPress={(e) => {
                            e.stopPropagation(); 
                            onDelete(restaurant.id);
                        }}
                    >
                        <Text style={styles.deleteBtnText}>🗑️ Delete</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );
}