import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  PanResponder,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function EnhanceScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [sliderPosition, setSliderPosition] = useState(0.5);
  const [panResponder] = useState(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (evt) => {
        const newPosition = Math.max(0, Math.min(1, evt.nativeEvent.locationX / SCREEN_WIDTH));
        setSliderPosition(newPosition);
      },
    })
  );

  const photoUri = params.uri as string;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerText}>1 min ago</Text>
        <Text style={styles.headerIcon}>ⓘ</Text>
        <Text style={styles.counter}>4/225</Text>
        <TouchableOpacity>
          <Text style={styles.headerIcon}>↻</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.imageContainer}>
        {/* Before (Pixelated) */}
        <View style={[styles.imageHalf, { left: 0, width: `${sliderPosition * 100}%` }]}>
          <Image
            source={{ uri: photoUri }}
            style={[styles.image, styles.pixelated]}
            resizeMode="cover"
          />
        </View>

        {/* After (Enhanced) */}
        <View style={[styles.imageHalf, { right: 0, width: `${(1 - sliderPosition) * 100}%` }]}>
          <Image
            source={{ uri: photoUri }}
            style={styles.image}
            resizeMode="cover"
          />
        </View>

        {/* Slider */}
        <View
          style={[styles.slider, { left: `${sliderPosition * 100}%` }]}
          {...panResponder.panHandlers}
        >
          <View style={styles.sliderHandle}>
            <Text style={styles.sliderIcon}>〈</Text>
            <Text style={styles.sliderIcon}>〉</Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionIcon}>❤️</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionIcon}>🔖</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, styles.enhanceButton]}>
          <Text style={styles.enhanceIcon}>✨</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionIcon}>↑</Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#000',
  },
  backIcon: {
    color: '#FFF',
    fontSize: 20,
  },
  headerText: {
    color: '#FFF',
    fontSize: 14,
  },
  headerIcon: {
    color: '#FFF',
    fontSize: 18,
  },
  counter: {
    color: '#FFF',
    fontSize: 14,
  },
  imageContainer: {
    flex: 1,
    position: 'relative',
  },
  imageHalf: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  image: {
    width: SCREEN_WIDTH,
    height: '100%',
  },
  pixelated: {
    opacity: 0.5,
  },
  slider: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -2,
  },
  sliderHandle: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 8,
    flexDirection: 'row',
  },
  sliderIcon: {
    color: '#000',
    fontSize: 12,
    marginHorizontal: 2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 15,
  },
  actionButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  enhanceButton: {
    backgroundColor: '#FFB88C',
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  actionIcon: {
    fontSize: 24,
  },
  enhanceIcon: {
    fontSize: 28,
  },
});

