import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as MediaLibrary from 'expo-media-library';
import { SafeAreaView } from 'react-native-safe-area-context';

interface MonthData {
  month: string;
  year: string;
  color: string;
  icon?: string;
  count: number;
  completed: boolean;
  progress?: number;
}

export default function HomeScreen() {
  const router = useRouter();
  const [months, setMonths] = useState<MonthData[]>([]);
  const [onThisDayCount, setOnThisDayCount] = useState(33);
  const [recentsCount, setRecentsCount] = useState(33);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    requestPermissions();
    loadMonths();
  }, []);

  const requestPermissions = async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    setPermissionGranted(status === 'granted');
  };

  const loadMonths = () => {
    const currentDate = new Date();
    const monthsData: MonthData[] = [];
    
    // Générer les 6 derniers mois
    for (let i = 0; i < 6; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthNames = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOÛ', 'SEP', 'OCT', 'NOV', 'DÉC'];
      const monthName = monthNames[date.getMonth()];
      const year = date.getFullYear().toString().slice(-2);
      
      const colors = ['#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181', '#AA96DA', '#FCBAD3'];
      const icons = ['🔥', '📷', '🔀', '🌙', '⬆️', ''];
      
      monthsData.push({
        month: monthName,
        year: `'${year}`,
        color: colors[i % colors.length],
        icon: icons[i] || undefined,
        count: Math.floor(Math.random() * 100) + 50,
        completed: false,
        progress: i === 0 ? 45 : undefined,
      });
    }
    
    setMonths(monthsData);
  };

  const handleMonthPress = (month: MonthData) => {
    router.push({
      pathname: '/swipe',
      params: { month: month.month, year: month.year },
    });
  };

  const handleOnThisDayPress = () => {
    router.push({
      pathname: '/swipe',
      params: { mode: 'onThisDay' },
    });
  };

  const handleRecentsPress = () => {
    router.push({
      pathname: '/swipe',
      params: { mode: 'recents' },
    });
  };

  const handleRandomPress = () => {
    router.push({
      pathname: '/swipe',
      params: { mode: 'random' },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.appName}>swipewipe</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => router.push('/stats')}
            style={styles.statsButton}
          >
            <Text style={styles.statsIcon}>📊</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/albums')}
            style={styles.menuButton}
          >
            <Text style={styles.menuIcon}>☰</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* On This Day Section */}
        <TouchableOpacity
          style={[styles.section, styles.onThisDaySection]}
          onPress={handleOnThisDayPress}
          activeOpacity={0.8}
        >
          <View style={styles.sectionContent}>
            <Text style={styles.sectionText}>on this day</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{onThisDayCount}</Text>
            </View>
          </View>
          <Text style={styles.icon}>🔥</Text>
        </TouchableOpacity>

        {/* Recents Section */}
        <TouchableOpacity
          style={[styles.section, styles.recentsSection]}
          onPress={handleRecentsPress}
          activeOpacity={0.8}
        >
          <View style={styles.sectionContent}>
            <Text style={styles.sectionText}>recents</Text>
            <View style={[styles.badge, styles.redBadge]}>
              <Text style={styles.badgeText}>{recentsCount}</Text>
            </View>
          </View>
          <Text style={styles.icon}>📷</Text>
        </TouchableOpacity>

        {/* Random Section */}
        <TouchableOpacity
          style={[styles.section, styles.randomSection]}
          onPress={handleRandomPress}
          activeOpacity={0.8}
        >
          <View style={styles.sectionContent}>
            <Text style={styles.sectionText}>random</Text>
          </View>
          <Text style={styles.icon}>🔀</Text>
        </TouchableOpacity>

        {/* Months Sections */}
        {months.map((month, index) => (
          <TouchableOpacity
            key={`${month.month}-${month.year}`}
            style={[styles.section, { backgroundColor: month.color }]}
            onPress={() => handleMonthPress(month)}
            activeOpacity={0.8}
          >
            <View style={styles.sectionContent}>
              <Text style={styles.sectionText}>
                {month.month} {month.year}
              </Text>
              {month.completed && <Text style={styles.completedIcon}>✓</Text>}
              {month.progress !== undefined && !month.completed && (
                <View style={styles.progressContainer}>
                  <View style={[styles.progressBar, { width: `${month.progress}%` }]} />
                </View>
              )}
            </View>
            {month.icon && <Text style={styles.icon}>{month.icon}</Text>}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFF',
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    fontStyle: 'italic',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  statsButton: {
    padding: 5,
  },
  statsIcon: {
    fontSize: 24,
  },
  menuButton: {
    padding: 5,
  },
  menuIcon: {
    fontSize: 24,
    color: '#000',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginHorizontal: 20,
    marginVertical: 8,
    padding: 20,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 70,
  },
  onThisDaySection: {
    backgroundColor: '#FFB88C',
  },
  recentsSection: {
    backgroundColor: '#4ECDC4',
  },
  randomSection: {
    backgroundColor: '#AA96DA',
  },
  sectionContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    textTransform: 'lowercase',
  },
  badge: {
    backgroundColor: '#FF6B6B',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 10,
  },
  redBadge: {
    backgroundColor: '#FF4444',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  icon: {
    fontSize: 24,
    marginLeft: 10,
  },
  completedIcon: {
    fontSize: 20,
    color: '#FFF',
    marginLeft: 10,
    fontWeight: 'bold',
  },
  progressContainer: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    marginLeft: 10,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFF',
    borderRadius: 2,
  },
});

