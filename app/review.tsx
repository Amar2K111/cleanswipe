import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as MediaLibrary from 'expo-media-library';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PHOTO_SIZE = (SCREEN_WIDTH - 60) / 4;

export default function ReviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [keptPhotos, setKeptPhotos] = useState<string[]>([]);
  const [deletedPhotos, setDeletedPhotos] = useState<string[]>([]);
  const [keptAssets, setKeptAssets] = useState<MediaLibrary.Asset[]>([]);
  const [deletedAssets, setDeletedAssets] = useState<MediaLibrary.Asset[]>([]);

  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    try {
      const keptIds = JSON.parse((params.kept as string) || '[]');
      const deletedIds = JSON.parse((params.deleted as string) || '[]');
      
      setKeptPhotos(keptIds);
      setDeletedPhotos(deletedIds);

      // Charger les assets
      const keptAssetsData = await Promise.all(
        keptIds.map((id: string) => MediaLibrary.getAssetInfoAsync(id))
      );
      const deletedAssetsData = await Promise.all(
        deletedIds.map((id: string) => MediaLibrary.getAssetInfoAsync(id))
      );

      setKeptAssets(keptAssetsData.filter(Boolean) as MediaLibrary.Asset[]);
      setDeletedAssets(deletedAssetsData.filter(Boolean) as MediaLibrary.Asset[]);
    } catch (error) {
      console.error('Erreur lors du chargement des photos:', error);
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      'Confirmer la suppression',
      `Êtes-vous sûr de vouloir supprimer ${deletedPhotos.length} photo(s) ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              // Note: La suppression réelle nécessite des permissions supplémentaires
              // et peut ne pas être possible sur toutes les plateformes
              Alert.alert('Succès', 'Photos supprimées (simulation)');
              router.back();
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer les photos');
            }
          },
        },
      ]
    );
  };

  const togglePhoto = (photoId: string, isKept: boolean) => {
    if (isKept) {
      setKeptPhotos(keptPhotos.filter((id) => id !== photoId));
      setDeletedPhotos([...deletedPhotos, photoId]);
    } else {
      setDeletedPhotos(deletedPhotos.filter((id) => id !== photoId));
      setKeptPhotos([...keptPhotos, photoId]);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Final Photo Summary</Text>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Kept Photos Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Photos gardées ({keptPhotos.length})
          </Text>
          <View style={styles.photoGrid}>
            {keptAssets.map((asset) => (
              <TouchableOpacity
                key={asset.id}
                onPress={() => togglePhoto(asset.id, true)}
                style={styles.photoContainer}
              >
                <Image
                  source={{ uri: asset.uri }}
                  style={styles.photo}
                  resizeMode="cover"
                />
                <View style={styles.keepBadge}>
                  <Text style={styles.badgeText}>✓</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Deleted Photos Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Photos à supprimer ({deletedPhotos.length})
          </Text>
          <View style={styles.photoGrid}>
            {deletedAssets.map((asset) => (
              <TouchableOpacity
                key={asset.id}
                onPress={() => togglePhoto(asset.id, false)}
                style={styles.photoContainer}
              >
                <Image
                  source={{ uri: asset.uri }}
                  style={[styles.photo, styles.deletedPhoto]}
                  resizeMode="cover"
                />
                <View style={styles.deleteBadge}>
                  <Text style={styles.badgeText}>0</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => router.back()}
        >
          <Text style={styles.cancelButtonText}>Annuler</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.button, styles.deleteButton]}
          onPress={handleDelete}
        >
          <Text style={styles.deleteButtonText}>
            Supprimer {deletedPhotos.length} photo(s)
          </Text>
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
  section: {
    padding: 15,
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  photoContainer: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    margin: 5,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  deletedPhoto: {
    opacity: 0.5,
  },
  keepBadge: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: '#4CD964',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBadge: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: '#AA96DA',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#1C1C1E',
    borderTopWidth: 1,
    borderTopColor: '#2C2C2E',
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#2C2C2E',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  cancelButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

