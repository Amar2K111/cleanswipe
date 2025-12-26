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

interface Album {
  id: string;
  title: string;
  count: number;
  color: string;
  emoji?: string;
}

export default function AlbumsScreen() {
  const router = useRouter();
  const [albums, setAlbums] = useState<Album[]>([]);

  useEffect(() => {
    loadAlbums();
  }, []);

  const loadAlbums = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') return;

      const albumList = await MediaLibrary.getAlbumsAsync();
      
      const colors = [
        '#FFB6C1', '#98FB98', '#FFE4B5', '#FFB88C',
        '#DDA0DD', '#87CEEB', '#F0E68C',
      ];

      const formattedAlbums: Album[] = albumList.map((album, index) => ({
        id: album.id,
        title: album.title.toLowerCase(),
        count: album.assetCount || 0,
        color: colors[index % colors.length],
        emoji: getEmojiForAlbum(album.title),
      }));

      // Ajouter des albums personnalisés comme dans l'image
      const customAlbums: Album[] = [
        { id: 'ny-xmas', title: 'ny xmas 25', count: 150, color: '#FFB6C1', emoji: '❤️' },
        { id: 'cabo-verde', title: 'cabo verde', count: 89, color: '#98FB98', emoji: '🇨🇻' },
        { id: 'family', title: 'family', count: 234, color: '#FFE4B5', emoji: '🫶' },
        { id: 'pets', title: 'pets', count: 67, color: '#FFB88C', emoji: '🐶' },
        { id: 'threads', title: 'threads', count: 45, color: '#DDA0DD', emoji: '' },
        { id: 'work', title: 'work', count: 12, color: '#87CEEB', emoji: '🍾' },
        { id: 'tennis', title: 'tennis', count: 34, color: '#F0E68C', emoji: '🎾' },
      ];

      setAlbums([...customAlbums, ...formattedAlbums]);
    } catch (error) {
      console.error('Erreur lors du chargement des albums:', error);
    }
  };

  const getEmojiForAlbum = (title: string): string => {
    const titleLower = title.toLowerCase();
    if (titleLower.includes('famille') || titleLower.includes('family')) return '🫶';
    if (titleLower.includes('chien') || titleLower.includes('chat') || titleLower.includes('pet')) return '🐶';
    if (titleLower.includes('travail') || titleLower.includes('work')) return '🍾';
    if (titleLower.includes('sport') || titleLower.includes('tennis')) return '🎾';
    return '';
  };

  const handleAlbumPress = (album: Album) => {
    router.push({
      pathname: '/swipe',
      params: { albumId: album.id, albumName: album.title },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Sort and Clean Your Albums</Text>
        <TouchableOpacity>
          <Text style={styles.menuIcon}>☰</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {albums.map((album) => (
          <TouchableOpacity
            key={album.id}
            style={[styles.albumItem, { backgroundColor: album.color }]}
            onPress={() => handleAlbumPress(album)}
            activeOpacity={0.8}
          >
            <Text style={styles.albumText}>
              {album.title} {album.emoji}
            </Text>
            <View style={styles.albumBadge}>
              <Text style={styles.albumBadgeText}>{album.count}</Text>
            </View>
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
  backIcon: {
    fontSize: 24,
    color: '#000',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    flex: 1,
    textAlign: 'center',
  },
  menuIcon: {
    fontSize: 24,
    color: '#000',
  },
  scrollView: {
    flex: 1,
  },
  albumItem: {
    marginHorizontal: 20,
    marginVertical: 8,
    padding: 20,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 60,
  },
  albumText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    textTransform: 'lowercase',
    flex: 1,
  },
  albumBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  albumBadgeText: {
    color: '#000',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

