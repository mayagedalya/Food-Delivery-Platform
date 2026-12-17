import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    ScrollView,
    Alert,
    Modal
} from 'react-native';
import { ProductManagerStyles } from '../styles/ProductManagerStyles';
import { useTheme } from '../context/ThemeContext';
// A reusable custom dropdown component using a Modal for mobile-friendly selection
const CustomDropdown = ({ selectedValue, onValueChange, options, placeholder }) => {
    const { colors } = useTheme();
    const styles = ProductManagerStyles(colors);
    const [modalVisible, setModalVisible] = useState(false);
    const selectedLabel = options.find(opt => opt.value === selectedValue)?.label;

    return (
        <>
            <TouchableOpacity 
                style={styles.dropdownButton} 
                onPress={() => setModalVisible(true)}
            >
                <Text
    style={[
        styles.dropdownText,
        !selectedLabel && styles.placeholderText
    ]}
>
                    {selectedLabel || placeholder}
                </Text>
            </TouchableOpacity>
            {/* Modal displays all available options in a scrollable list */}
            <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
                <TouchableOpacity style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
                    <View style={styles.modalContent}>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {options.map(opt => (
                                <TouchableOpacity 
                                    key={opt.value} 
                                    style={styles.modalOption}
                                    onPress={() => {
                                        onValueChange(opt.value);
                                        setModalVisible(false);
                                    }}
                                >
                                    <Text style={[styles.modalOptionText, selectedValue === opt.value && { color: '#00C2E8', fontWeight: 'bold' }]}>
                                        {opt.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>
        </>
    );
};
// Manages the menu items, allowing owners to view, update, delete, or add products
export default function ProductManager({
    products,
    categoryOrder,
    editingProduct,
    setEditingProduct,
    newProduct,
    setNewProduct,
    handleProductImageChange,
    handleSaveProduct,
    handleDeleteProduct
}) {
    const { colors } = useTheme();
    const styles = ProductManagerStyles(colors);
    const [productError, setProductError] = useState('');
    // Validates that required product fields are filled
    const validateProduct = (product) => {
        if (!product.name?.trim()) return "Name is required";
        if (!product.price) return "Price is required";
        if (!product.description?.trim()) return "description is required";
        if (!product.category?.trim()) return "Category is required";
        return null;
    };
    // Handles the addition of a new product after validation
    const onAdd = () => {
        const error = validateProduct(newProduct);
        if (error) {
            setProductError(error);
            return;
        }
        setProductError('');
        handleSaveProduct(false); 
    };
    // Handles the update of an existing product after validation
    const onUpdate = () => {
        const error = validateProduct(editingProduct);
        if (error) {
            setProductError(error);
            return;
        }
        setProductError('');
        handleSaveProduct(true);
    };
    const categoryOptions = categoryOrder.map(c => ({ label: c, value: c }));

    const imageMapping = {
    '/images/defaultProduct.png': require('../assets/images/defaultProduct.png'),
    };

    const fallbackImage = require('../assets/images/defaultProduct.png');

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Menu Management</Text>
            {/* Groups products by category for organized editing */}
            {categoryOrder.map(cat => (
                <View key={cat} style={styles.categoryBlock}>
                    <Text style={styles.categoryTitle}>{cat}</Text>
                    {products
                        .filter(p => p.category === cat)
                        .map(prod => (
                            <View key={prod.id} style={styles.card}>
                                <TouchableOpacity style={styles.row} onPress={() => setEditingProduct(editingProduct?.id === prod.id ? null : prod)}>
                                    <Image source={
                                        !prod.image
                                        ? fallbackImage
                                        : /^(data:|https?:)/.test(prod.image)
                                            ? { uri: prod.image }
                                            : imageMapping[prod.image] || fallbackImage
                                    } style={styles.image} />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.name}>{prod.name}</Text>
                                        <Text style={styles.price}>₪{prod.price}</Text>
                                        <Text style={styles.desc}>{prod.description}</Text>
                                    </View>
                                    <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteProduct(prod.id)}>
                                        <Text style={styles.deleteText}>Delete</Text>
                                    </TouchableOpacity>
                                </TouchableOpacity>
                                {/* Inline Edit Form: visible only when this specific product is selected for editing */}
                                {editingProduct?.id === prod.id && (
                                    <View style={styles.editBox}>
                                        <TextInput style={styles.input} placeholder="Name" value={editingProduct.name} onChangeText={(t) => setEditingProduct({ ...editingProduct, name: t })} />
                                        <TextInput style={styles.input} placeholder="Price" keyboardType="numeric" value={String(editingProduct.price)} onChangeText={(t) => setEditingProduct({ ...editingProduct, price: t.replace(/[^0-9]/g, '') })} />
                                        <TextInput style={[styles.input, { height: 80 }]} placeholder="Description" multiline={true} numberOfLines={3} textAlignVertical="top" value={editingProduct.description} onChangeText={(t) => setEditingProduct({ ...editingProduct, description: t })} />
                                        
                                        <View style={styles.pickerBox}>
                                            <CustomDropdown 
                                                selectedValue={editingProduct.category}
                                                onValueChange={(val) => setEditingProduct({ ...editingProduct, category: val })}
                                                options={categoryOptions}
                                                placeholder="Select Category"
                                            />
                                        </View>

                                        <TouchableOpacity style={styles.imageBtn} onPress={() => handleProductImageChange(true)}>
                                            <Text style={{color: colors.text}} >📷 Change Image</Text>
                                        </TouchableOpacity>
                                        {/* Image preview during edit */}
                                        {editingProduct.image && (
                                            <View style={styles.previewWrapper}>
                                                <Image source={
                                                    !editingProduct.image
                                                    ? fallbackImage
                                                    : /^(data:|https?:)/.test(editingProduct.image)
                                                        ? { uri: editingProduct.image }
                                                        : imageMapping[editingProduct.image] || fallbackImage
                                                } style={styles.previewImage} />
                                            </View>
                                        )}
                                        {productError ? <Text style={{ color: 'red', marginBottom: 10, textAlign: 'center' }}>{productError}</Text> : null}
                                        <TouchableOpacity style={styles.updateBtn} onPress={() => onUpdate(null, editingProduct)}>
                                            <Text style={styles.updateText}>Update</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </View>
                        ))}
                </View>
            ))}
            {/* Form to create a brand new product */}
            <View style={styles.addBox}>
                <Text style={styles.subtitle}>Add New Product</Text>
                <TextInput style={styles.input} placeholder="Name" placeholderTextColor="#888" value={newProduct.name} onChangeText={(t) => setNewProduct({ ...newProduct, name: t })} />
                <TextInput style={styles.input} placeholder="Price" placeholderTextColor="#888" keyboardType="numeric" value={String(newProduct.price)} onChangeText={(t) => setNewProduct({ ...newProduct, price: t.replace(/[^0-9]/g, '') })} />
                <TextInput style={[styles.input, { height: 80 }]} placeholder="Description" placeholderTextColor="#888" multiline={true} numberOfLines={3} textAlignVertical="top" value={newProduct.description} onChangeText={(t) => setNewProduct({ ...newProduct, description: t })} />

                <View style={styles.pickerBox}>
                    <CustomDropdown 
                        selectedValue={newProduct.category}
                        onValueChange={(val) => setNewProduct({ ...newProduct, category: val })}
                        options={categoryOptions}
                        placeholder="Select Category"
                        style={styles.pickerText}
                    />
                </View>

                <TouchableOpacity style={styles.imageBtn} onPress={() => handleProductImageChange(false)}>
                    <Text style={{color: colors.text}} >📷 Upload Image</Text>
                </TouchableOpacity>
                {newProduct.image && (
                    <View style={styles.previewWrapper}>
                        <Image source={{ uri: newProduct.image }} style={styles.previewImage} />
                    </View>
                )}
                {productError ? <Text style={{ color: 'red', marginBottom: 10, textAlign: 'center' }}>{productError}</Text> : null}
                <TouchableOpacity style={styles.addBtn} onPress={onAdd}>
                    <Text style={styles.addText}>+ Add Product</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}