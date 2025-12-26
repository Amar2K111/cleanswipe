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

export default function StatsScreen() {
  const router = useRouter();
  const [stats, setStats] = useState({
    photosKept: 1799,
    photosDeleted: 10799,
    spaceSaved: 19,
    totalPhotos: 14799,
    totalVideos: 3787,
    totalScreenshots: 3905,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') return;

      const assets = await MediaLibrary.getAssetsAsync({
        mediaType: ['photo', 'video'],
        first: 10000,
      });

      // Calculer les statistiques réelles
      const photos = assets.assets.filter((a: MediaLibrary.Asset) => a.mediaType === 'photo');
      const videos = assets.assets.filter((a: MediaLibrary.Asset) => a.mediaType === 'video');
      
      // Estimation de l'espace (approximatif)
      const totalSize = assets.assets.reduce((sum: number, asset: MediaLibrary.Asset) => sum + (asset.width * asset.height || 0), 0);
      const spaceSavedMB = Math.round(totalSize / 1000000);

      setStats({
        photosKept: photos.length,
        photosDeleted: 0, // À calculer depuis l'historique
        spaceSaved: spaceSavedMB,
        totalPhotos: photos.length,
        totalVideos: videos.length,
        totalScreenshots: 0, // Nécessite une détection spécifique
      });
    } catch (error) {
      console.error('Erreur lors du chargement des stats:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Statistiques</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Main Stats */}
        <View style={styles.mainStatsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.photosKept.toLocaleString()}</Text>
            <Text style={styles.statLabel}>PHOTOS GARDÉES</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.photosDeleted.toLocaleString()}</Text>
            <Text style={styles.statLabel}>PHOTOS SUPPRIMÉES</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.spaceSaved}GB</Text>
            <Text style={styles.statLabel}>ESPACE LIBÉRÉ</Text>
          </View>
        </View>

        {/* Camera Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MY CAMERA STATS</Text>
          <View style={styles.statsRow}>
            <Text style={styles.largeNumber}>{stats.totalPhotos.toLocaleString()}</Text>
            <Text style={styles.statsLabel}>PHOTOS</Text>
          </View>
          <View style={styles.statsRow}>
            <Text style={styles.largeNumber}>{stats.totalVideos.toLocaleString()}</Text>
            <Text style={styles.statsLabel}>VIDÉOS</Text>
          </View>
          <View style={styles.statsRow}>
            <Text style={styles.largeNumber}>{stats.totalScreenshots.toLocaleString()}</Text>
            <Text style={styles.statsLabel}>CAPTURES D'ÉCRAN</Text>
          </View>
        </View>

        {/* Year Wrapped Section */}
        <View style={styles.wrappedSection}>
          <Text style={styles.wrappedTitle}>+2025 WRAPPED+</Text>
          <View style={styles.wrappedContent}>
            <View style={styles.wrappedStat}>
              <Text style={styles.wrappedNumber}>{stats.photosKept}</Text>
              <Text style={styles.wrappedLabel}>PHOTOS KEPT</Text>
            </View>
            <View style={styles.wrappedStat}>
              <Text style={styles.wrappedNumber}>{stats.photosDeleted}</Text>
              <Text style={styles.wrappedLabel}>PHOTOS DELETED</Text>
            </View>
            <View style={styles.wrappedStat}>
              <Text style={styles.wrappedNumber}>{stats.spaceSaved}GB</Text>
              <Text style={styles.wrappedLabel}>SAVED</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#000',
  },
  backIcon: {
    color: '#FFF',
    fontSize: 24,
    marginRight: 15,
  },
  title: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  mainStatsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 30,
  },
  statCard: {
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    padding: 20,
    borderRadius: 16,
    minWidth: 100,
  },
  statNumber: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  statLabel: {
    color: '#8E8E93',
    fontSize: 12,
    textAlign: 'center',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 20,
    textTransform: 'uppercase',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 15,
  },
  largeNumber: {
    color: '#FFF',
    fontSize: 48,
    fontWeight: 'bold',
    marginRight: 15,
  },
  statsLabel: {
    color: '#8E8E93',
    fontSize: 18,
  },
  wrappedSection: {
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    padding: 25,
    marginTop: 20,
  },
  wrappedTitle: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  wrappedContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  wrappedStat: {
    alignItems: 'center',
  },
  wrappedNumber: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  wrappedLabel: {
    color: '#8E8E93',
    fontSize: 12,
    textAlign: 'center',
  },
});
