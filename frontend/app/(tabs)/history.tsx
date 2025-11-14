import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMealStore } from '../../stores/mealStore';
import { getMeals, toggleFavorite as toggleFavoriteAPI, deleteMeal } from '../../utils/api';
import { FlashList } from '@shopify/flash-list';

export default function HistoryScreen() {
  const { meals, setMeals, toggleFavorite } = useMealStore();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');

  const loadMeals = async () => {
    try {
      const data = await getMeals();
      setMeals(data);
    } catch (error) {
      console.error('Yemekler yüklenemedi:', error);
    }
  };

  useEffect(() => {
    loadMeals();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMeals();
    setRefreshing(false);
  };

  const handleToggleFavorite = async (mealId: string) => {
    try {
      await toggleFavoriteAPI(mealId);
      toggleFavorite(mealId);
    } catch (error) {
      Alert.alert('Hata', 'Favori durumu güncellenemedi');
    }
  };

  const handleDelete = async (mealId: string) => {
    Alert.alert('Sil', 'Bu yemek kaydını silmek istediğinizden emin misiniz?', [
      { text: 'Iptal', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteMeal(mealId);
            await loadMeals();
          } catch (error) {
            Alert.alert('Hata', 'Yemek silinemedi');
          }
        },
      },
    ]);
  };

  const filteredMeals =
    filter === 'favorites' ? meals.filter((m) => m.is_favorite) : meals;

  const renderMealItem = ({ item }: { item: any }) => (
    <View style={styles.mealCard}>
      <Image
        source={{ uri: `data:image/jpeg;base64,${item.image_base64}` }}
        style={styles.mealImage}
      />
      <View style={styles.mealInfo}>
        <View style={styles.mealHeader}>
          <Text style={styles.mealName} numberOfLines={1}>
            {item.meal_name}
          </Text>
          <View style={styles.actions}>
            <TouchableOpacity
              onPress={() => handleToggleFavorite(item.id)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name={item.is_favorite ? 'heart' : 'heart-outline'}
                size={24}
                color={item.is_favorite ? '#FF6B6B' : '#888'}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleDelete(item.id)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="trash-outline" size={22} color="#888" />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.mealDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.mealStats}>
          <View style={styles.statItem}>
            <Ionicons name="flame" size={16} color="#FF6B6B" />
            <Text style={styles.statText}>{item.calories.toFixed(0)} kcal</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="fitness" size={16} color="#4CAF50" />
            <Text style={styles.statText}>{item.protein.toFixed(1)}g protein</Text>
          </View>
        </View>

        <Text style={styles.timestamp}>
          {new Date(item.timestamp).toLocaleString('tr-TR', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Geçmiş</Text>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.activeFilter]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.activeFilterText]}>
            Tümü ({meals.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'favorites' && styles.activeFilter]}
          onPress={() => setFilter('favorites')}
        >
          <Ionicons
            name="heart"
            size={16}
            color={filter === 'favorites' ? '#FF6B6B' : '#888'}
          />
          <Text
            style={[
              styles.filterText,
              filter === 'favorites' && styles.activeFilterText,
            ]}
          >
            Favoriler ({meals.filter((m) => m.is_favorite).length})
          </Text>
        </TouchableOpacity>
      </View>

      {filteredMeals.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="restaurant-outline" size={80} color="#333" />
          <Text style={styles.emptyTitle}>
            {filter === 'favorites' ? 'Favori yok' : 'Henüz yemek yok'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {filter === 'favorites'
              ? 'Henüz favori eklemediniz'
              : 'Yemek tarayın ve buradan takip edin'}
          </Text>
        </View>
      ) : (
        <FlashList
          data={filteredMeals}
          renderItem={renderMealItem}
          keyExtractor={(item) => item.id}
          estimatedItemSize={200}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    padding: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 16,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#1a1a1a',
    gap: 6,
  },
  activeFilter: {
    backgroundColor: '#4CAF50',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
  },
  activeFilterText: {
    color: '#fff',
  },
  listContent: {
    padding: 20,
    paddingTop: 0,
  },
  mealCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333',
  },
  mealImage: {
    width: '100%',
    height: 200,
  },
  mealInfo: {
    padding: 16,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  mealName: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginRight: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
  },
  mealDescription: {
    fontSize: 14,
    color: '#888',
    marginBottom: 12,
    lineHeight: 20,
  },
  mealStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 14,
    color: '#ccc',
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 12,
    color: '#666',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginTop: 8,
  },
});