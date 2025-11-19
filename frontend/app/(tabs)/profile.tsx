import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useMealStore } from '../../stores/mealStore';
import { getDailyStats } from '../../utils/api';
import LanguageSelector from '../../components/LanguageSelector';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const { meals, dailyStats, setDailyStats } = useMealStore();
  const [weeklyCalories, setWeeklyCalories] = useState(0);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const stats = await getDailyStats();
      setDailyStats(stats);

      // Calculate weekly average
      const last7Days = meals.slice(0, 7);
      const totalCal = last7Days.reduce((sum, meal) => sum + meal.calories, 0);
      setWeeklyCalories(totalCal);
    } catch (error) {
      console.error('Stats yüklenemedi:', error);
    }
  };

  const StatCard = ({
    icon,
    title,
    value,
    color,
  }: {
    icon: any;
    title: string;
    value: string;
    color: string;
  }) => (
    <View style={styles.statCard}>
      <View style={[styles.iconCircle, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  const MenuItem = ({
    icon,
    title,
    onPress,
  }: {
    icon: any;
    title: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuItemLeft}>
        <Ionicons name={icon} size={24} color="#4CAF50" />
        <Text style={styles.menuItemText}>{title}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#888" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.profileAvatar}>
            <Ionicons name="person" size={40} color="#4CAF50" />
          </View>
          <Text style={styles.profileName}>{t('profile.user')}</Text>
          <Text style={styles.profileSubtitle}>{t('profile.subtitle')}</Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsContainer}>
          <StatCard
            icon="restaurant"
            title={t('profile.totalMeals')}
            value={meals.length.toString()}
            color="#4CAF50"
          />
          <StatCard
            icon="flame"
            title={t('profile.today')}
            value={`${dailyStats?.total_calories.toFixed(0) || 0} ${t('home.kcal')}`}
            color="#FF6B6B"
          />
          <StatCard
            icon="trending-up"
            title={t('profile.weekly')}
            value={`${weeklyCalories.toFixed(0)} ${t('home.kcal')}`}
            color="#4ECDC4"
          />
          <StatCard
            icon="heart"
            title={t('profile.favorites')}
            value={meals.filter((m) => m.is_favorite).length.toString()}
            color="#FFE66D"
          />
        </View>

        {/* Menu */}
        <View style={styles.menuContainer}>
          <Text style={styles.sectionTitle}>{t('profile.settings')}</Text>

          <View style={styles.menuGroup}>
            <MenuItem
              icon="language"
              title={t('profile.language')}
              onPress={() => setShowLanguageSelector(true)}
            />
            <MenuItem
              icon="notifications-outline"
              title={t('profile.notifications')}
              onPress={() => {}}
            />
            <MenuItem
              icon="shield-checkmark-outline"
              title={t('profile.privacy')}
              onPress={() => {}}
            />
            <MenuItem
              icon="help-circle-outline"
              title={t('profile.helpSupport')}
              onPress={() => {}}
            />
            <MenuItem
              icon="information-circle-outline"
              title={t('profile.about')}
              onPress={() => {}}
            />
          </View>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>{t('common.appName')}</Text>
          <Text style={styles.appVersion}>{t('profile.version')} 1.0.0</Text>
          <Text style={styles.appDescription}>
            {t('profile.description')}
          </Text>
        </View>
      </ScrollView>

      {/* Language Selector Modal */}
      <LanguageSelector
        visible={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
      />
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
    alignItems: 'center',
    padding: 32,
    paddingTop: 20,
  },
  profileAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#4CAF50',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  profileSubtitle: {
    fontSize: 16,
    color: '#888',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#1a1a1a',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
  },
  menuContainer: {
    padding: 20,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  menuGroup: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuItemText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  appInfo: {
    alignItems: 'center',
    padding: 32,
    paddingTop: 16,
  },
  appName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 14,
    color: '#888',
    marginBottom: 8,
  },
  appDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});