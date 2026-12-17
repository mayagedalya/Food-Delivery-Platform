import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, TextInput, Image } from 'react-native';
import { API_URL } from '../apiConfig';
import { menuModalsStyles } from '../styles/menuModalsStyles';
import { useTheme } from '../context/ThemeContext';

export const CATEGORIES_ORDER = ['Starters', 'Mains', 'Desserts', 'Drinks'];
// Helper function to categorize menu items into an object keyed by their category name
export const groupMenuByCategory = (menu = []) => {
    return menu.reduce((acc, product) => {
        const cat = product.category || 'Other';
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(product);
        return acc;
    }, {});
};

const imageMapping = {
    '/images/defaultProduct.png': require('../assets/images/defaultProduct.png'),
    };

    const fallbackImage = require('../assets/images/defaultProduct.png');

// Modal to show full product details, description, and an option to add it to the cart
export function ProductDetailsModal({ visible, product, onClose, onAdd }) {
    const { colors } = useTheme();
    const styles = menuModalsStyles(colors);
    if (!product) return null;
    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <Image source={
                    !product.image
                    ? fallbackImage
                    : /^(data:|https?:)/.test(product.image)
                        ? { uri: product.image }
                        : imageMapping[product.image] || fallbackImage
                }
                            style={styles.modalImage} />
                    <Text style={styles.modalTitle}>{product.name}</Text>
                    <Text style={styles.modalDesc}>{product.description}</Text>
                    <TouchableOpacity style={styles.btn} onPress={onAdd}>
                        <Text style={styles.btnText}>Add to Cart ₪{product.price}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={onClose} style={styles.closeBtn}><Text style={styles.closeBtnText}>Close</Text></TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}
// Modal to capture user-specific notes (special requests) before adding an item to the cart
export function AddToCartModal({ visible, product, onClose, onConfirm }) {
    const { colors } = useTheme();
    const styles = menuModalsStyles(colors);
    const [note, setNote] = useState('');
    if (!product) return null;
    return (
        <Modal visible={visible} transparent animationType="fade">
            {/* Use inner TouchableOpacity to handle outside-tap to close */}
             <TouchableOpacity 
                style={styles.modalOverlay} 
                activeOpacity={1} 
                onPress={onClose} 
            >
                {/* Nested TouchableOpacity stops the touch propagation so tapping the modal doesn't close it */}
                <TouchableOpacity 
                    style={styles.modalContent} 
                    activeOpacity={1} 
                    onPress={() => {}} 
                >
                    <Text style={styles.modalTitle}>Add to Cart</Text>
                    <Text style={styles.modalSubTitle}>Special Requests for {product.name}</Text>
                    <TextInput style={styles.input} placeholder="Notes..." placeholderTextColor="#555" value={note} onChangeText={setNote} />
                    <TouchableOpacity style={styles.btn} onPress={() => onConfirm(note)}><Text style={styles.btnText}>Confirm</Text></TouchableOpacity>
                    <TouchableOpacity onPress={onClose} style={styles.closeBtn}><Text style={styles.closeBtnText}>Cancel</Text></TouchableOpacity>
               </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
}
// Modal prompted when an unauthenticated user attempts to perform an action requiring a login
export function LoginRequiredModal({ visible, onClose, onLogin }) {
    const { colors } = useTheme();
    const styles = menuModalsStyles(colors);
    return (
        <Modal visible={visible} transparent animationType="fade">
            <TouchableOpacity 
                style={styles.modalOverlay} 
                activeOpacity={1} 
                onPress={onClose} 
            >
                <TouchableOpacity 
                    style={styles.modalContent} 
                    activeOpacity={1} 
                    onPress={() => {}} 
                >
                    <Text style={styles.modalTitle}>Login Required</Text>
                    <Text style={styles.modalSubtitle}>You need to log in first</Text>
                    
                    <TouchableOpacity style={styles.btn} onPress={onLogin}>
                        <Text style={styles.btnText}>Login</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.backBtn} onPress={onClose}>
                        <Text style={styles.backBtnText}>Back</Text>
                    </TouchableOpacity>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
}