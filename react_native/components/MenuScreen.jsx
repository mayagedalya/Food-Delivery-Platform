import React, { useState, useEffect, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { View, Modal, Text, TouchableOpacity, Image, ImageBackground, ActivityIndicator, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthenticatedFetch } from '../context/AuthenticatedFetch'; 
import { ProductDetailsModal, AddToCartModal, groupMenuByCategory, CATEGORIES_ORDER } from './MenuModals';
import { API_URL } from '../apiConfig';
import { RestaurantStatusBadge } from './RestaurantCard';
import { useAuth } from '../context/AuthContext';
import { useCartContext } from '../context/CartContext';
import { Ionicons } from '@expo/vector-icons';
import { menuScreenStyles } from '../styles/menuScreenStyles';
import { useTheme } from '../context/ThemeContext';

export default function MenuScreen({ visible, onClose, restaurantId, isFavorite, onToggleFavorite }) {
    const { colors } = useTheme();
    const styles = menuScreenStyles(colors);
    const [menu, setMenu] = useState([]);
    const navigation = useNavigation();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [restaurant, setRestaurant] = useState(null);
    
    const scrollViewRef = useRef(null); 
    const sectionPositions = useRef({});

    const { user, token } = useAuth(); 
    const { cart, addToCart, restaurantId: cartRestaurantId } = useCartContext();

    const [selectedProduct, setSelectedProduct] = useState(null);
    const [addingProduct, setAddingProduct] = useState(null);

    const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    useEffect(() => {
        if (!visible || !restaurantId) return;
        
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [menuRes, restRes] = await Promise.all([
                    AuthenticatedFetch(`/api/restaurants/${restaurantId}/products`),
                    AuthenticatedFetch(`/api/restaurants/${restaurantId}`)
                ]);
                if (menuRes.ok) setMenu(await menuRes.json());
                if (restRes.ok) setRestaurant(await restRes.json());
            } catch (error) { 
                console.error(error); 
            } finally { 
                setIsLoading(false); 
            }
        };
        fetchData();
    }, [restaurantId, visible]);

    const grouped = groupMenuByCategory(menu);
    const sections = CATEGORIES_ORDER
      .map(cat => ({
        key: cat,
        title: cat,
        data: grouped[cat] || []
      }))
      .filter(s => s.data.length > 0);

    const scrollToCategory = (key) => {
        const position = sectionPositions.current[key];
        if (position !== undefined) {
            scrollViewRef.current?.scrollTo({
                y: position,
                animated: true
            });
        }
    };

    const imageMapping = {
        '/images/defaultRestaurant.png': require('../assets/images/defaultRestaurant.png'),
    };

    const restaurantFallback = require('../assets/images/defaultRestaurant.png');
    const productFallback = require('../assets/images/defaultProduct.png');

    const handleAction = async (product, action) => {
    if (!user) {
        onClose();
        setTimeout(() => {
            router.push('/login'); 
        }, 100);
        return;
    }

    if (action === 'details') {
        try {
            const res = await AuthenticatedFetch(`/api/restaurants/${restaurantId}/products/${product.id}`, token);
            if (!res.ok) return;
            const detailed = await res.json();
            setSelectedProduct(detailed);
        } catch (err) {
            console.error("Failed to fetch product details", err);
        }
    } else if (action === 'add') {
        setAddingProduct(product);
    }
};

    const renderHeader = () => {
        if (!restaurant) return null;
        
        return (
            <View style={styles.headerContainer}>
                <ImageBackground 
                    source={
                        !restaurant.image
                        ? restaurantFallback
                        : /^(data:|https?:)/.test(restaurant.image)
                            ? { uri: restaurant.image }
                            : imageMapping[restaurant.image] || restaurantFallback
                    }
                    style={styles.restImageBackground}
                >
                    <View style={styles.headerOverlay}>
                        <View style={styles.titleRow}>
                            <Text style={styles.restName}>{restaurant.name}</Text>
                            {user && (
                                <Pressable onPress={onToggleFavorite} style={styles.favoriteButton}>
                                    <Ionicons 
                                        name={isFavorite ? "star" : "star-outline"} 
                                        size={28} 
                                        color={isFavorite ? "#FFC107" : "#fff"} 
                                    />
                                </Pressable>
                            )}
                        </View>
                        <View style={styles.categoryTagsRow}>
                            {restaurant.categories?.map((cat, index) => (
                                <View key={index} style={styles.categoryTag}>
                                    <Text style={styles.categoryTagText}>{cat}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </ImageBackground>

                <View style={styles.restDetailsBox}>
                    <View style={styles.infoRow}>
                        <Text style={styles.restAddress}>📍{restaurant.address}</Text>
                        <Text style={styles.dot}> • </Text>
                        <RestaurantStatusBadge 
                            isOpen={!!restaurant.isOpen} 
                            closingSoon={!!restaurant.closingSoon} 
                        />
                        {restaurant.openingHours?.close && !restaurant.closingSoon && (
                            <>
                                <Text style={styles.dot}> • </Text>
                                <Text style={styles.closingTime}>
                                    Closes at {restaurant.openingHours.close}
                                </Text>
                            </>
                        )}
                    </View>
                </View>

                <View style={styles.categoryBarWrapper}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryBar}>
                        {sections.map((s) => (
                            <TouchableOpacity
                                key={s.key}
                                onPress={() => scrollToCategory(s.key)}
                                style={styles.catBtn}
                            >
                                <Text style={styles.catText}>{s.title}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </View>
        );
    };

    return (
        <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                        <Text style={styles.closeButtonText}>✕</Text>
                    </TouchableOpacity>

                    {isLoading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#FF3254" />
                        </View>
                    ) : (
                        <ScrollView
                            ref={scrollViewRef}
                            contentContainerStyle={{ paddingBottom: 120 }}
                            keyboardShouldPersistTaps="handled"
                        >
                            {renderHeader()}
                            
                            {sections.map((section) => (
                                <View 
                                    key={section.key}
                                    onLayout={(e) => {
                                        sectionPositions.current[section.key] = e.nativeEvent.layout.y;
                                    }}
                                >
                                    <Text style={styles.sectionHeader}>{section.title}</Text>
                                    
                                    {section.data.map((item) => (
                                        <View key={item.id} style={styles.productCard}>
                                            <TouchableOpacity 
                                                style={{ flexDirection: 'row', flex: 1 }} 
                                                onPress={() => handleAction(item, 'details')}
                                            >
                                                <Image 
                                                    source={
                                                        !item.image
                                                        ? productFallback
                                                        : /^(data:|https?:)/.test(item.image)
                                                            ? { uri: item.image }
                                                            : imageMapping[item.image] || productFallback
                                                    }  
                                                    style={styles.productImage} 
                                                />
                                                <View style={styles.productInfo}>
                                                    <Text style={styles.productName}>{item.name}</Text>
                                                    <Text style={styles.productDescription} numberOfLines={2}>{item.description}</Text>
                                                    <Text style={styles.productPrice}>₪{item.price}</Text>
                                                </View>
                                            </TouchableOpacity>
                                            <TouchableOpacity style={styles.addButton} onPress={() => handleAction(item, 'add')}>
                                                <Text style={styles.addButtonText}>+ Add</Text>
                                            </TouchableOpacity>
                                        </View>
                                    ))}
                                </View>
                            ))}
                        </ScrollView>
                    )}
                </View>

                {cart.length > 0 && cartRestaurantId === restaurantId && (
                    <TouchableOpacity 
                        style={styles.floatingCartButton} 
                        onPress={() => {
                            onClose();
                            router.push('/CartScreen');
                        }}
                    >
                        <View style={styles.cartBadge}>
                            <Text style={styles.cartBadgeText}>{cartItemsCount}</Text>
                        </View>
                        <Text style={styles.floatingCartText}>View Order</Text>
                        <Text style={styles.floatingCartTotal}>₪{cartTotal}</Text>
                    </TouchableOpacity>
                )}

                <ProductDetailsModal visible={!!selectedProduct} product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={() => {setAddingProduct(selectedProduct); setSelectedProduct(null);}} />
                <AddToCartModal visible={!!addingProduct} product={addingProduct} onClose={() => setAddingProduct(null)} onConfirm={(note) => { addToCart(addingProduct, restaurantId, note); setAddingProduct(null); }} />
            </View>
        </Modal>
    );
}