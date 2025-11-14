import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useMealStore } from '../../stores/mealStore';
import { analyzeMeal, getRecipe } from '../../utils/api';

export default function CameraScreen() {
  const { addMeal, addRecipe } = useMealStore();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [recipeResult, setRecipeResult] = useState<any>(null);
  const [showResults, setShowResults] = useState(false);
  const [activeTab, setActiveTab] = useState<'nutrition' | 'recipe'>('nutrition');

  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return cameraStatus === 'granted' && libraryStatus === 'granted';
  };

  const takePhoto = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      Alert.alert('Izin Gerekli', 'Kamera ve galeri erişimi gereklidir.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setSelectedImage(result.assets[0].base64);
      setAnalysisResult(null);
      setRecipeResult(null);
      setShowResults(false);
    }
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      Alert.alert('Izin Gerekli', 'Galeri erişimi gereklidir.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setSelectedImage(result.assets[0].base64);
      setAnalysisResult(null);
      setRecipeResult(null);
      setShowResults(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setAnalyzing(true);
    try {
      const analysis = await analyzeMeal(selectedImage);
      setAnalysisResult(analysis);
      addMeal(analysis);
      setActiveTab('nutrition');
      setShowResults(true);
    } catch (error: any) {
      Alert.alert('Hata', error.message || 'Analiz başarısız oldu');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGetRecipe = async () => {
    if (!selectedImage) return;

    setAnalyzing(true);
    try {
      const recipe = await getRecipe(selectedImage, analysisResult?.meal_name);
      setRecipeResult(recipe);
      addRecipe(recipe);
      setActiveTab('recipe');
    } catch (error: any) {
      Alert.alert('Hata', error.message || 'Tarif alınamadı');
    } finally {
      setAnalyzing(false);
    }
  };

  const reset = () => {
    setSelectedImage(null);
    setAnalysisResult(null);
    setRecipeResult(null);
    setShowResults(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Yemek Tara</Text>
        {selectedImage && (
          <TouchableOpacity onPress={reset}>
            <Ionicons name="close-circle" size={28} color="#888" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content}>
        {!selectedImage ? (
          <View style={styles.emptyState}>
            <View style={styles.iconContainer}>
              <Ionicons name="camera-outline" size={80} color="#4CAF50" />
            </View>
            <Text style={styles.emptyTitle}>Yemek Fotoğrafı Ekle</Text>
            <Text style={styles.emptySubtitle}>
              Yemeğinizin fotoğrafını çekin veya galeriden seçin
            </Text>

            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.primaryButton} onPress={takePhoto}>
                <Ionicons name="camera" size={24} color="#fff" />
                <Text style={styles.primaryButtonText}>Fotoğraf Çek</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.secondaryButton} onPress={pickImage}>
                <Ionicons name="images" size={24} color="#4CAF50" />
                <Text style={styles.secondaryButtonText}>Galeriden Seç</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: `data:image/jpeg;base64,${selectedImage}` }}
              style={styles.image}
              resizeMode="cover"
            />

            {!showResults && (
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.analyzeButton, analyzing && styles.disabledButton]}
                  onPress={handleAnalyze}
                  disabled={analyzing}
                >
                  {analyzing ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <Ionicons name="analytics" size={24} color="#fff" />
                      <Text style={styles.analyzeButtonText}>Analiz Et</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {showResults && analysisResult && (
              <View style={styles.resultsContainer}>
                {/* Tabs */}
                <View style={styles.tabs}>
                  <TouchableOpacity
                    style={[
                      styles.tab,
                      activeTab === 'nutrition' && styles.activeTab,
                    ]}
                    onPress={() => setActiveTab('nutrition')}
                  >
                    <Ionicons
                      name="nutrition"
                      size={20}
                      color={activeTab === 'nutrition' ? '#4CAF50' : '#888'}
                    />
                    <Text
                      style={[
                        styles.tabText,
                        activeTab === 'nutrition' && styles.activeTabText,
                      ]}
                    >
                      Besin Değerleri
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.tab, activeTab === 'recipe' && styles.activeTab]}
                    onPress={() => {
                      if (!recipeResult) {
                        handleGetRecipe();
                      } else {
                        setActiveTab('recipe');
                      }
                    }}
                  >
                    <Ionicons
                      name="book"
                      size={20}
                      color={activeTab === 'recipe' ? '#4CAF50' : '#888'}
                    />
                    <Text
                      style={[
                        styles.tabText,
                        activeTab === 'recipe' && styles.activeTabText,
                      ]}
                    >
                      Tarif
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Content */}
                {activeTab === 'nutrition' && (
                  <View style={styles.nutritionContent}>
                    <Text style={styles.mealName}>{analysisResult.meal_name}</Text>
                    <Text style={styles.description}>
                      {analysisResult.description}
                    </Text>

                    <View style={styles.nutritionGrid}>
                      <View style={styles.nutritionCard}>
                        <Ionicons name="flame" size={24} color="#FF6B6B" />
                        <Text style={styles.nutritionValue}>
                          {analysisResult.calories.toFixed(0)}
                        </Text>
                        <Text style={styles.nutritionLabel}>Kalori</Text>
                      </View>
                      <View style={styles.nutritionCard}>
                        <Ionicons name="fitness" size={24} color="#4CAF50" />
                        <Text style={styles.nutritionValue}>
                          {analysisResult.protein.toFixed(1)}g
                        </Text>
                        <Text style={styles.nutritionLabel}>Protein</Text>
                      </View>
                      <View style={styles.nutritionCard}>
                        <Ionicons name="pizza" size={24} color="#4ECDC4" />
                        <Text style={styles.nutritionValue}>
                          {analysisResult.carbs.toFixed(1)}g
                        </Text>
                        <Text style={styles.nutritionLabel}>Karbonhidrat</Text>
                      </View>
                      <View style={styles.nutritionCard}>
                        <Ionicons name="water" size={24} color="#FFE66D" />
                        <Text style={styles.nutritionValue}>
                          {analysisResult.fat.toFixed(1)}g
                        </Text>
                        <Text style={styles.nutritionLabel}>Yağ</Text>
                      </View>
                    </View>
                  </View>
                )}

                {activeTab === 'recipe' && recipeResult && (
                  <ScrollView style={styles.recipeContent}>
                    <Text style={styles.recipeName}>{recipeResult.meal_name}</Text>

                    <View style={styles.recipeInfo}>
                      <View style={styles.recipeInfoItem}>
                        <Ionicons name="time" size={16} color="#888" />
                        <Text style={styles.recipeInfoText}>
                          {recipeResult.prep_time}
                        </Text>
                      </View>
                      <View style={styles.recipeInfoItem}>
                        <Ionicons name="flame" size={16} color="#888" />
                        <Text style={styles.recipeInfoText}>
                          {recipeResult.cooking_time}
                        </Text>
                      </View>
                      <View style={styles.recipeInfoItem}>
                        <Ionicons name="people" size={16} color="#888" />
                        <Text style={styles.recipeInfoText}>
                          {recipeResult.servings}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.recipeSection}>
                      <Text style={styles.recipeSectionTitle}>Malzemeler</Text>
                      {recipeResult.ingredients.map((item: string, index: number) => (
                        <View key={index} style={styles.listItem}>
                          <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                          <Text style={styles.listItemText}>{item}</Text>
                        </View>
                      ))}
                    </View>

                    <View style={styles.recipeSection}>
                      <Text style={styles.recipeSectionTitle}>Yapılış</Text>
                      {recipeResult.instructions.map((item: string, index: number) => (
                        <View key={index} style={styles.listItem}>
                          <View style={styles.stepNumber}>
                            <Text style={styles.stepNumberText}>{index + 1}</Text>
                          </View>
                          <Text style={styles.listItemText}>{item}</Text>
                        </View>
                      ))}
                    </View>
                  </ScrollView>
                )}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    marginTop: 60,
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#333',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 32,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#4CAF50',
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  imageContainer: {
    padding: 20,
  },
  image: {
    width: '100%',
    height: 300,
    borderRadius: 16,
    marginBottom: 16,
  },
  actionButtons: {
    gap: 12,
  },
  analyzeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  analyzeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  disabledButton: {
    opacity: 0.6,
  },
  resultsContainer: {
    marginTop: 8,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#0a0a0a',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
  },
  activeTabText: {
    color: '#4CAF50',
  },
  nutritionContent: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 20,
  },
  mealName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#888',
    marginBottom: 20,
    lineHeight: 24,
  },
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  nutritionCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#0a0a0a',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  nutritionValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  recipeContent: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 20,
    maxHeight: 400,
  },
  recipeName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  recipeInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 20,
  },
  recipeInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recipeInfoText: {
    fontSize: 14,
    color: '#888',
  },
  recipeSection: {
    marginBottom: 20,
  },
  recipeSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  listItemText: {
    flex: 1,
    fontSize: 16,
    color: '#ccc',
    lineHeight: 24,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
  },
});