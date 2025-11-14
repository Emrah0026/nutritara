import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMealStore } from '../../stores/mealStore';
import { getDailyStats } from '../../utils/api';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const { dailyStats, setDailyStats, setLoading, isLoading } = useMealStore();
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    try {
      setLoading(true);
      const stats = await getDailyStats();
      setDailyStats(stats);
    } catch (error) {
      console.error('Stats yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const StatCard = ({
    title,
    value,
    unit,
    icon,
    color,
  }: {
    title: string;
    value: number;
    unit: string;
    icon: any;
    color: string;
  }) => (
    <View style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
      <View style={styles.statHeader}>
        <Ionicons name={icon} size={24} color={color} />
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <Text style={styles.statValue}>
        {value.toFixed(1)}
        <Text style={styles.statUnit}> {unit}</Text>
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Merhaba! 👋</Text>
            <Text style={styles.subtitle}>Bugün nasıl beslendim?</Text>
          </View>
          <View style={styles.logoContainer}>
            <Ionicons name="nutrition" size={40} color="#4CAF50" />
          </View>
        </View>

        {/* Today's Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Ionicons name="today" size={24} color="#4CAF50" />
            <Text style={styles.summaryTitle}>Bugünün Özeti</Text>
          </View>

          <View style={styles.summaryContent}>
            <View style={styles.mainStat}>
              <Text style={styles.mainStatLabel}>Toplam Kalori</Text>
              <Text style={styles.mainStatValue}>
                {dailyStats?.total_calories.toFixed(0) || '0'}
              </Text>
              <Text style={styles.mainStatUnit}>kcal</Text>
            </View>

            <View style={styles.mealCount}>
              <Ionicons name="restaurant" size={20} color="#888" />
              <Text style={styles.mealCountText}>
                {dailyStats?.meal_count || 0} Öğün
              </Text>
            </View>
          </View>
        </View>

        {/* Macros Grid */}
        <View style={styles.macrosContainer}>
          <Text style={styles.sectionTitle}>Besin Değerleri</Text>
          <View style={styles.macrosGrid}>
            <StatCard
              title="Protein"
              value={dailyStats?.total_protein || 0}
              unit="g"
              icon="fitness"
              color="#FF6B6B"
            />
            <StatCard
              title="Karbonhidrat"
              value={dailyStats?.total_carbs || 0}
              unit="g"
              icon="pizza"
              color="#4ECDC4"
            />
            <StatCard
              title="Yağ"
              value={dailyStats?.total_fat || 0}
              unit="g"
              icon="water"
              color="#FFE66D"
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="camera" size={24} color="#4CAF50" />
            <Text style={styles.actionButtonText}>Yemek Tara</Text>
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="book" size={24} color="#4CAF50" />
            <Text style={styles.actionButtonText}>Tarif Bul</Text>
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    marginTop: 4,
  },
  logoContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryCard: {
    margin: 20,
    marginTop: 10,
    padding: 20,
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  summaryContent: {
    alignItems: 'center',
  },
  mainStat: {
    alignItems: 'center',
    marginBottom: 16,
  },
  mainStatLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 8,
  },
  mainStatValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  mainStatUnit: {
    fontSize: 16,
    color: '#888',
    marginTop: 4,
  },
  mealCount: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
  },
  mealCountText: {
    fontSize: 16,
    color: '#888',
    marginLeft: 8,
    fontWeight: '600',
  },
  macrosContainer: {
    padding: 20,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  macrosGrid: {
    gap: 12,
  },
  statCard: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statTitle: {
    fontSize: 14,
    color: '#888',
    marginLeft: 8,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  statUnit: {
    fontSize: 16,
    color: '#888',
    fontWeight: 'normal',
  },
  actionsContainer: {
    padding: 20,
    paddingTop: 0,
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  actionButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 12,
  },
});