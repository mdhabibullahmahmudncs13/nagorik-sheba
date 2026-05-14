import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Modal,
  Alert,
  useWindowDimensions,
  Image,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../contexts/AuthContext';
import { uploadPhoto } from '../../lib/storage';
import { LazyImage } from '../../components/LazyImage';
import { Button } from '../../components/Button';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Colors, withOpacity } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

type TabType = 'map' | 'photos' | 'videos';

// Default union coordinates (can be configured per deployment)
const UNION_COORDINATES = {
  latitude: 23.8103,
  longitude: 90.4125,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

const UNION_MARKERS = [
  { id: '1', title: 'Union Parishad Office', description: 'Main administrative office', latitude: 23.8103, longitude: 90.4125 },
  { id: '2', title: 'Health Center', description: 'Community health clinic', latitude: 23.8120, longitude: 90.4150 },
  { id: '3', title: 'Primary School', description: 'Government primary school', latitude: 23.8090, longitude: 90.4100 },
  { id: '4', title: 'Market', description: 'Weekly bazaar', latitude: 23.8080, longitude: 90.4160 },
];

// Sample photos for local mode
const SAMPLE_PHOTOS = [
  { id: '1', uri: 'https://picsum.photos/seed/union1/400/300', caption: 'Union Office' },
  { id: '2', uri: 'https://picsum.photos/seed/union2/400/300', caption: 'Community Center' },
  { id: '3', uri: 'https://picsum.photos/seed/union3/400/300', caption: 'Local Market' },
  { id: '4', uri: 'https://picsum.photos/seed/union4/400/300', caption: 'School Building' },
  { id: '5', uri: 'https://picsum.photos/seed/union5/400/300', caption: 'Health Clinic' },
  { id: '6', uri: 'https://picsum.photos/seed/union6/400/300', caption: 'Mosque' },
];

const SAMPLE_VIDEOS = [
  { id: '1', thumbnail: 'https://picsum.photos/seed/vid1/400/225', title: 'Union Overview', duration: '2:34' },
  { id: '2', thumbnail: 'https://picsum.photos/seed/vid2/400/225', title: 'Development Projects', duration: '5:12' },
  { id: '3', thumbnail: 'https://picsum.photos/seed/vid3/400/225', title: 'Community Events', duration: '3:45' },
];

export default function AreaIntroductionScreen() {
  const { user } = useAuth();
  const { width: screenWidth } = useWindowDimensions();
  const isAdmin = user?.role === 'admin';
  const [activeTab, setActiveTab] = useState<TabType>('map');
  const [photos, setPhotos] = useState(SAMPLE_PHOTOS);
  const [selectedPhoto, setSelectedPhoto] = useState<typeof SAMPLE_PHOTOS[0] | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const photoSize = (screenWidth - Spacing.md * 2 - Spacing.sm * 2) / 3;

  const handleUploadPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Required', 'Please allow access to your photo library');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: false,
      quality: 0.8,
    });

    if (result.canceled) return;

    try {
      setIsUploading(true);
      const asset = result.assets[0];
      // In local mode: keep the selected file URI on the device
      // const fileId = await uploadPhoto({ uri: asset.uri, name: `photo_${Date.now()}.jpg`, type: 'image/jpeg' });
      const newPhoto = {
        id: String(Date.now()),
        uri: asset.uri,
        caption: 'New Photo',
      };
      setPhotos((prev) => [newPhoto, ...prev]);
      Alert.alert('Success', 'Photo uploaded successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to upload photo');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeletePhoto = (photoId: string) => {
    Alert.alert('Delete Photo', 'Are you sure you want to delete this photo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setPhotos((prev) => prev.filter((p) => p.id !== photoId)),
      },
    ]);
  };

  const renderMapTab = () => (
    <View style={styles.mapContainer}>
      <View style={[styles.map, styles.mapPlaceholder]}>
        <Text style={styles.mapPlaceholderText}>🗺️</Text>
        <Text style={styles.mapPlaceholderLabel}>Map View</Text>
        <Text style={styles.mapPlaceholderSub}>
          {UNION_COORDINATES.latitude.toFixed(4)}, {UNION_COORDINATES.longitude.toFixed(4)}
        </Text>
        <Text style={styles.mapPlaceholderNote}>
          Map available on Android/iOS devices
        </Text>
      </View>

      <View style={styles.legendContainer}>
        <Text style={styles.legendTitle}>Key Locations</Text>
        {UNION_MARKERS.map((marker) => (
          <View key={marker.id} style={styles.legendItem}>
            <Text style={styles.legendDot}>📍</Text>
            <View>
              <Text style={styles.legendName}>{marker.title}</Text>
              <Text style={styles.legendDesc}>{marker.description}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const renderPhotosTab = () => (
    <View style={styles.tabContent}>
      {isAdmin && (
        <View style={styles.adminActions}>
          
<Button
            title={isUploading ? 'Uploading...' : 'Upload Photo'}
            variant="primary"
            size="small"
            onPress={handleUploadPhoto}
            disabled={isUploading}
            loading={isUploading}
          />
        </View>
      )}

      <View style={styles.photoGrid}>
        {photos.map((photo) => (
          <TouchableOpacity
            key={photo.id}
            style={styles.photoItem}
            onPress={() => setSelectedPhoto(photo)}
          >
            <LazyImage uri={photo.uri} style={{ width: photoSize, height: photoSize, borderRadius: 8 }} />
            {isAdmin && (
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDeletePhoto(photo.id)}
              >
                <Text style={styles.deleteBtnText}>✕</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Fullscreen Photo Modal */}
      <Modal
        visible={!!selectedPhoto}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedPhoto(null)}
      >
        <View style={styles.photoModal}>
          <TouchableOpacity style={styles.photoModalClose} onPress={() => setSelectedPhoto(null)}>
            <Text style={styles.photoModalCloseText}>✕</Text>
          </TouchableOpacity>
          {selectedPhoto && (
            <>
              <Image
                source={{ uri: selectedPhoto.uri }}
                style={{ width: screenWidth, height: screenWidth * 0.75 }}
                resizeMode="contain"
              />
              <Text style={styles.photoModalCaption}>{selectedPhoto.caption}</Text>
            </>
          )}
        </View>
      </Modal>
    </View>
  );

  const renderVideosTab = () => (
    <View style={styles.tabContent}>
      {isAdmin && (
        <View style={styles.adminActions}>
          
<Button
            title="Upload Video"
            variant="primary"
            size="small"
            onPress={() => Alert.alert('Info', 'Video upload support can be added using local media persistence')}
          />
        </View>
      )}

      {SAMPLE_VIDEOS.map((video) => (
        <TouchableOpacity
          key={video.id}
          style={styles.videoCard}
          onPress={() => Alert.alert('Video Player', `Playing: ${video.title}\n\nVideo playback requires expo-av configuration.`)}
        >
          <View style={styles.videoThumbnailContainer}>
            <LazyImage
              uri={video.thumbnail}
              style={{ width: '100%', height: 180, borderRadius: 8 }}
            />
            <View style={styles.playButton}>
              <Text style={styles.playButtonText}>▶</Text>
            </View>
            <View style={styles.durationBadge}>
              <Text style={styles.durationText}>{video.duration}</Text>
            </View>
          </View>
          <Text style={styles.videoTitle}>{video.title}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Area Introduction</Text>
        <Text style={styles.headerSubtitle}>Explore our union/ward</Text>
      </View>

      <View style={styles.tabBar}>
        {(['map', 'photos', 'videos'] as TabType[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'map' ? '🗺️ Map' : tab === 'photos' ? '📷 Photos' : '🎥 Videos'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content} contentContainerStyle={activeTab === 'map' ? styles.mapScrollContent : styles.scrollContent}>
        {activeTab === 'map' && renderMapTab()}
        {activeTab === 'photos' && renderPhotosTab()}
        {activeTab === 'videos' && renderVideosTab()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.lg, backgroundColor: Colors.primary },
  headerTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.white, marginBottom: Spacing.xs },
  headerSubtitle: { fontSize: FontSize.md, color: withOpacity(Colors.white, 0.8) },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  tabTextActive: { color: Colors.primary, fontWeight: FontWeight.bold },
  content: { flex: 1 },
  scrollContent: { padding: Spacing.md },
  mapScrollContent: { flexGrow: 1 },
  mapContainer: { flex: 1 },
  map: { height: 300 },
  mapPlaceholder: {
    backgroundColor: Colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    margin: Spacing.md,
  },
  mapPlaceholderText: { fontSize: 48, marginBottom: Spacing.sm },
  mapPlaceholderLabel: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text },
  mapPlaceholderSub: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.xs },
  mapPlaceholderNote: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: Spacing.sm, textAlign: 'center', paddingHorizontal: Spacing.lg },
  legendContainer: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  legendTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: Spacing.sm, gap: Spacing.sm },
  legendDot: { fontSize: 16, marginTop: 2 },
  legendName: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.text },
  legendDesc: { fontSize: FontSize.sm, color: Colors.textSecondary },
  tabContent: { flex: 1 },
  adminActions: { marginBottom: Spacing.md },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  photoItem: { position: 'relative' },
  deleteBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: Colors.error,
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: { color: Colors.white, fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  photoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoModalClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  photoModalCloseText: { color: Colors.white, fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  photoModalCaption: { color: Colors.white, fontSize: FontSize.md, marginTop: Spacing.md, textAlign: 'center' },
  videoCard: { marginBottom: Spacing.lg },
  videoThumbnailContainer: { position: 'relative', marginBottom: Spacing.sm },
  playButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -24 }, { translateY: -24 }],
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonText: { color: Colors.white, fontSize: FontSize.xl },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: { color: Colors.white, fontSize: FontSize.xs },
  videoTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.text },
});
