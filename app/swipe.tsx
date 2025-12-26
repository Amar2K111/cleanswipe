import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import * as MediaLibrary from 'expo-media-library';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 100;

interface Photo {
  id: string;
  uri: string;
  width: number;
  height: number;
  creationTime: number;
}

export default function SwipeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [keptPhotos, setKeptPhotos] = useState<string[]>([]);
  const [deletedPhotos, setDeletedPhotos] = useState<string[]>([]);
  const [showMetadata, setShowMetadata] = useState(false);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const nextPhotoTranslateX = useSharedValue(0);

  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission requise', 'Veuillez autoriser l\'accès à vos photos.');
        return;
      }

      let assets;
      if (params.mode === 'onThisDay') {
        assets = await loadOnThisDayPhotos();
      } else if (params.mode === 'recents') {
        assets = await MediaLibrary.getAssetsAsync({
          mediaType: ['photo', 'video'],
          sortBy: ['creationTime'],
          first: 225,
        });
      } else if (params.mode === 'random') {
        const allAssets = await MediaLibrary.getAssetsAsync({
          mediaType: ['photo', 'video'],
          first: 1000,
        });
        assets = {
          ...allAssets,
          assets: allAssets.assets.sort(() => Math.random() - 0.5).slice(0, 225),
        };
      } else {
        // Filtrer par mois
        const allAssets = await MediaLibrary.getAssetsAsync({
          mediaType: ['photo', 'video'],
          first: 5000,
        });
        assets = filterByMonth(allAssets.assets, params.month as string, params.year as string);
      }

      const formattedPhotos: Photo[] = assets.assets.map((asset) => ({
        id: asset.id,
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        creationTime: asset.creationTime || 0,
      }));

      setPhotos(formattedPhotos);
    } catch (error) {
      console.error('Erreur lors du chargement des photos:', error);
    }
  };

  const loadOnThisDayPhotos = async () => {
    const today = new Date();
    const allAssets = await MediaLibrary.getAssetsAsync({
      mediaType: ['photo', 'video'],
      first: 5000,
    });

    const filtered = allAssets.assets.filter((asset) => {
      if (!asset.creationTime) return false;
      const photoDate = new Date(asset.creationTime * 1000);
      return (
        photoDate.getMonth() === today.getMonth() &&
        photoDate.getDate() === today.getDate()
      );
    });

    return { assets: filtered };
  };

  const filterByMonth = (assets: MediaLibrary.Asset[], month: string, year: string) => {
    const monthMap: { [key: string]: number } = {
      'JAN': 0, 'FÉV': 1, 'MAR': 2, 'AVR': 3, 'MAI': 4, 'JUN': 5,
      'JUL': 6, 'AOÛ': 7, 'SEP': 8, 'OCT': 9, 'NOV': 10, 'DÉC': 11,
    };
    const targetMonth = monthMap[month] ?? -1;
    const targetYear = parseInt(`20${year.replace("'", '')}`);

    const filtered = assets.filter((asset) => {
      if (!asset.creationTime) return false;
      const photoDate = new Date(asset.creationTime * 1000);
      return (
        photoDate.getMonth() === targetMonth &&
        photoDate.getFullYear() === targetYear
      );
    });

    return { assets: filtered };
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY * 0.3;
      
      const rotation = event.translationX / 20;
      scale.value = 1 - Math.abs(event.translationX) / 1000;
      
      // Animation de la photo suivante
      if (event.translationX > 0 && currentIndex < photos.length - 1) {
        nextPhotoTranslateX.value = (SCREEN_WIDTH - Math.abs(event.translationX)) * 0.1;
      } else if (event.translationX < 0 && currentIndex < photos.length - 1) {
        nextPhotoTranslateX.value = (-SCREEN_WIDTH + Math.abs(event.translationX)) * 0.1;
      }
    })
    .onEnd((event) => {
      const shouldKeep = event.translationX > SWIPE_THRESHOLD;
      const shouldDelete = event.translationX < -SWIPE_THRESHOLD;

      if (shouldKeep) {
        handleKeep();
      } else if (shouldDelete) {
        handleDelete();
      } else {
        // Retour à la position initiale
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        scale.value = withSpring(1);
        nextPhotoTranslateX.value = withSpring(0);
      }
    });

  const handleKeep = () => {
    if (currentIndex >= photos.length) return;
    
    const photoId = photos[currentIndex].id;
    setKeptPhotos([...keptPhotos, photoId]);
    
    translateX.value = withTiming(SCREEN_WIDTH * 2, { duration: 300 }, () => {
      runOnJS(moveToNext)();
    });
  };

  const handleDelete = () => {
    if (currentIndex >= photos.length) return;
    
    const photoId = photos[currentIndex].id;
    setDeletedPhotos([...deletedPhotos, photoId]);
    
    translateX.value = withTiming(-SCREEN_WIDTH * 2, { duration: 300 }, () => {
      runOnJS(moveToNext)();
    });
  };

  const moveToNext = () => {
    if (currentIndex < photos.length - 1) {
      setCurrentIndex(currentIndex + 1);
      translateX.value = 0;
      translateY.value = 0;
      scale.value = 1;
      nextPhotoTranslateX.value = 0;
      opacity.value = 1;
    } else {
      // Toutes les photos ont été traitées
      router.push({
        pathname: '/review',
        params: {
          kept: JSON.stringify(keptPhotos),
          deleted: JSON.stringify(deletedPhotos),
        },
      });
    }
  };

  const handleUndo = () => {
    if (currentIndex > 0) {
      const previousIndex = currentIndex - 1;
      setCurrentIndex(previousIndex);
      
      // Retirer de kept ou deleted
      const previousPhotoId = photos[previousIndex].id;
      setKeptPhotos(keptPhotos.filter((id) => id !== previousPhotoId));
      setDeletedPhotos(deletedPhotos.filter((id) => id !== previousPhotoId));
      
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      scale.value = withSpring(1);
      opacity.value = withSpring(1);
      nextPhotoTranslateX.value = withSpring(0);
    }
  };

  const currentPhoto = photos[currentIndex];
  const nextPhoto = photos[currentIndex + 1];

  const currentPhotoStyle = useAnimatedStyle(() => {
    const rotation = (translateX.value / 20) * (Math.PI / 180);
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotation}deg` },
        { scale: scale.value },
      ],
      opacity: opacity.value,
    };
  });

  const nextPhotoStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: nextPhotoTranslateX.value }],
    };
  });

  const keepOverlayStyle = useAnimatedStyle(() => {
    const opacity = translateX.value > 50 ? Math.min(translateX.value / 200, 1) : 0;
    return { opacity };
  });

  const deleteOverlayStyle = useAnimatedStyle(() => {
    const deleteOpacity = translateX.value < -50 ? Math.min(Math.abs(translateX.value) / 200, 1) : 0;
    return { opacity: deleteOpacity };
  });

  if (!currentPhoto) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loadingText}>Chargement...</Text>
      </SafeAreaView>
    );
  }

  const getTimeAgo = (timestamp: number) => {
    if (!timestamp) return '';
    const seconds = Math.floor((Date.now() / 1000 - timestamp));
    if (seconds < 60) return `${seconds} sec ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    return `${Math.floor(seconds / 3600)} h ago`;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleUndo} style={styles.headerButton}>
          <Text style={styles.headerIcon}>←</Text>
          <Text style={styles.headerText}>
            {currentIndex > 0 ? getTimeAgo(photos[currentIndex - 1].creationTime) : ''}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => setShowMetadata(!showMetadata)}>
          <Text style={styles.headerIcon}>ⓘ</Text>
        </TouchableOpacity>
        
        <View style={styles.counter}>
          <Text style={styles.counterText}>
            {currentIndex + 1}/{photos.length}
          </Text>
          <TouchableOpacity>
            <Text style={styles.headerIcon}>↻</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Photos Container */}
      <View style={styles.photoContainer}>
        {/* Next Photo (Background) */}
        {nextPhoto && (
          <Animated.View style={[styles.nextPhoto, nextPhotoStyle]}>
            <Image
              source={{ uri: nextPhoto.uri }}
              style={styles.photo}
              resizeMode="cover"
            />
          </Animated.View>
        )}

        {/* Current Photo */}
        <GestureDetector gesture={panGesture}>
          <Animated.View style={[styles.currentPhoto, currentPhotoStyle]}>
            <Image
              source={{ uri: currentPhoto.uri }}
              style={styles.photo}
              resizeMode="cover"
            />
            
            {/* Keep Overlay */}
            <Animated.View style={[styles.overlay, styles.keepOverlay, keepOverlayStyle]}>
              <Text style={styles.overlayText}>KEEP</Text>
            </Animated.View>

            {/* Delete Overlay */}
            <Animated.View style={[styles.overlay, styles.deleteOverlay, deleteOverlayStyle]}>
              <Text style={styles.overlayText}>DELETE</Text>
            </Animated.View>

            {/* Metadata */}
            {showMetadata && (
              <View style={styles.metadata}>
                <Text style={styles.metadataText}>
                  {new Date(currentPhoto.creationTime * 1000).toLocaleDateString()}
                </Text>
                <Text style={styles.metadataText}>
                  {currentPhoto.width} × {currentPhoto.height}
                </Text>
              </View>
            )}
          </Animated.View>
        </GestureDetector>
      </View>

      {/* Bottom Actions */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={handleDelete}
        >
          <Text style={styles.actionButtonText}>DELETE</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.iconButton}>
          <Text style={styles.iconButtonText}>↑</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.iconButton}>
          <Text style={styles.iconButtonText}>□</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.keepButton]}
          onPress={handleKeep}
        >
          <Text style={styles.actionButtonText}>KEEP</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#FFF',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#000',
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    color: '#FFF',
    fontSize: 20,
    marginRight: 8,
  },
  headerText: {
    color: '#FFF',
    fontSize: 14,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  counterText: {
    color: '#FFF',
    fontSize: 14,
    marginRight: 10,
  },
  photoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentPhoto: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.7,
    position: 'absolute',
  },
  nextPhoto: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.7,
    position: 'absolute',
    opacity: 0.5,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keepOverlay: {
    backgroundColor: 'rgba(76, 217, 100, 0.3)',
  },
  deleteOverlay: {
    backgroundColor: 'rgba(255, 59, 48, 0.3)',
  },
  overlayText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#4CD964',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  metadata: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 8,
  },
  metadataText: {
    color: '#FFF',
    fontSize: 12,
    marginVertical: 2,
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    backgroundColor: '#4CD964',
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  deleteButton: {
    // Style pour DELETE
  },
  keepButton: {
    // Style pour KEEP
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  iconButton: {
    padding: 10,
  },
  iconButtonText: {
    color: '#FFF',
    fontSize: 20,
  },
});

