import React from 'react';
import { View, Text, Image, Pressable } from 'react-native';
import { API_URL } from '../apiConfig';
import { getIconForCategory } from '../utils/RestaurantUtils';
import { Ionicons } from '@expo/vector-icons';
import { restaurantCardStyles } from '../styles/restaurantCardStyles';
import { useTheme } from '../context/ThemeContext';

const imageMapping: { [key: string]: any } = {
    '/images/defaultRestaurant.png': require('../assets/images/defaultRestaurant.png'),
};

const fallbackImage = require('../assets/images/defaultRestaurant.png');

// Displays a small badge indicating the current operational status of the restaurant
export const RestaurantStatusBadge = ({ isOpen, closingSoon }: { isOpen: boolean; closingSoon?: boolean }) => {
    const statusText = isOpen ? (closingSoon ? 'Closing Soon' : 'Open') : 'Closed';
    const bgColor = isOpen ? (closingSoon ? '#FFF3E0' : '#E8F5E9') : '#FFEDEF';
    const textColor = isOpen ? (closingSoon ? '#FF9800' : '#4CAF50') : '#FF3254';

    return (
        <View style={{ 
            backgroundColor: bgColor, 
            paddingHorizontal: 10, 
            paddingVertical: 4, 
            borderRadius: 12, 
            alignSelf: 'flex-start', 
            flexDirection: 'row'    
        }}>
            <Text style={{ color: textColor, fontWeight: 'bold', fontSize: 12 }}>
                {statusText}
            </Text>
        </View>
    );
};
    // Props definition for the RestaurantCard component, including restaurant data, user info, and interaction handlers
interface RestaurantCardProps {
    rest: {
        id?: string;
        _id?: string;
        name: string;
        address: string;
        image?: string;
        categories?: string[];
        isOpen?: boolean;
        closingSoon?: boolean;
    };
    user: any;
    isFavorite?: boolean;
    toggleFavorite?: () => void;
    onDelete?: (id: string) => void;
    onPress: () => void;
}

// A reusable card component to display restaurant information, including status, categories, and interaction buttons
export default function RestaurantCard({ rest, user, isFavorite, toggleFavorite, onDelete, onPress }: RestaurantCardProps) {
    const restaurant = rest || {};
    const { colors } = useTheme();
    const styles = restaurantCardStyles(colors);
    
    return (
        <Pressable style={styles.card} onPress={onPress}>
            {/* Restaurant thumbnail image with conditional source handling */}
            <Image
                source={
                    !restaurant.image
                    ? fallbackImage
                    : /^(data:|https?:)/.test(restaurant.image)
                        ? { uri: restaurant.image }
                        : imageMapping[restaurant.image] || fallbackImage
                }
                style={{ width: '100%', height: 150, borderTopLeftRadius: 15, borderTopRightRadius: 15 }}
            />

            <View style={styles.body}>
                <View style={styles.headerRow}>
                    <Text style={styles.name} numberOfLines={1}>{restaurant.name || 'Unnamed Restaurant'}</Text>
                    {/* Favorite star toggle button */}
                    {user && toggleFavorite && (
                        <Pressable 
                            onPress={(e) => {
                                e.stopPropagation();
                                toggleFavorite();
                            }}
                            style={styles.favoriteButton}
                        >
                            <Ionicons 
                                name={isFavorite ? "star" : "star-outline"} 
                                size={24} 
                                color={isFavorite ? "#FFC107" : "#a0a0a0"} 
                            />
                        </Pressable>
                    )}
                </View>

                <Text style={styles.address}>📍 {restaurant.address}</Text>
                {/* Badge row displaying category icons */}
                <View style={styles.badgeRow}>
                    {restaurant.categories?.map((catValue, idx) => (
                        <View key={idx} style={styles.categoryBadge}>
                            <Text style={styles.categoryBadgeText}>{getIconForCategory(catValue)}</Text>
                        </View>
                    ))}
                </View>
                {/* Status indicator badge */}
                <RestaurantStatusBadge isOpen={!!restaurant.isOpen} closingSoon={!!restaurant.closingSoon} />
                {/* Optional delete button for admin or owner views */}
                {onDelete && (
                    <View style={styles.buttonContainer}>
                        <Pressable
                            style={styles.deleteButton}
                            onPress={(e) => {
                                e.stopPropagation();
                                if (restaurant.id || restaurant._id) {
                                    onDelete((restaurant.id || restaurant._id) as string);
                                }
                            }}
                        >
                            <Text style={styles.deleteButtonText}>🗑️ Delete</Text>
                        </Pressable>
                    </View>
                )}
            </View>
        </Pressable>
    );
}