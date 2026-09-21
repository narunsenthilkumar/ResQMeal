import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Linking,
  ScrollView,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft,
  X,
  Send,
  Phone,
  Paperclip,
  Camera,
  CheckCircle2,
  Building2,
  Truck,
  Sparkles,
  ChevronDown,
} from 'lucide-react-native';
import { ChatMessageItem } from '../../types';
import { uploadImageToImgBB } from '../../services/image/imgbbService';
import { ChatMessageBubble } from './ChatMessageBubble';
import { ChatImagePreview } from './ChatImagePreview';
import { FullScreenImageViewer } from './FullScreenImageViewer';

interface WhatsAppChatViewProps {
  messages: ChatMessageItem[];
  currentUserId: string;
  currentRole: 'donor' | 'volunteer';
  partnerName: string;
  partnerPhone?: string;
  partnerRole: 'donor' | 'volunteer';
  missionId: string;
  isMissionClosed?: boolean;
  onSendMessage: (text: string, imageUrl?: string | null) => Promise<void>;
  isSending: boolean;
  onBackOrClose: () => void;
  isModal?: boolean;
  liveDistance?: string;
  liveETA?: string;
}

export const WhatsAppChatView: React.FC<WhatsAppChatViewProps> = ({
  messages,
  currentUserId,
  currentRole,
  partnerName,
  partnerPhone = '+1 (555) 492-1029',
  partnerRole,
  missionId,
  isMissionClosed = false,
  onSendMessage,
  isSending,
  onBackOrClose,
  isModal = false,
  liveDistance = '1.2 km',
  liveETA = 'Approx. 8 min',
}) => {
  const { colors, isDarkMode } = useTheme();
  const { user } = useAuth();
  const flatListRef = useRef<FlatList>(null);
  const [inputText, setInputText] = useState('');

  // Image Preview & Upload States
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [isPreviewVisible, setIsPreviewVisible] = useState<boolean>(false);
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [uploadStatusText, setUploadStatusText] = useState<string>('');

  // Full-screen Image Viewer State
  const [fullScreenImageUrl, setFullScreenImageUrl] = useState<string | null>(null);

  // Scroll state & Unread indicator
  const [isUserScrolledUp, setIsUserScrolledUp] = useState<boolean>(false);
  const [hasNewMessages, setHasNewMessages] = useState<boolean>(false);
  const prevMsgLengthRef = useRef<number>(messages.length);

  // Auto-scroll to end on new messages (unless user scrolled up)
  useEffect(() => {
    if (messages.length > prevMsgLengthRef.current) {
      if (!isUserScrolledUp) {
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 150);
      } else {
        setHasNewMessages(true);
      }
    }
    prevMsgLengthRef.current = messages.length;
  }, [messages, isUserScrolledUp]);

  const handleScrollToBottom = () => {
    flatListRef.current?.scrollToEnd({ animated: true });
    setIsUserScrolledUp(false);
    setHasNewMessages(false);
  };

  const handleSendText = async (textToSend?: string) => {
    const message = textToSend || inputText;
    if (!message.trim() || isSending || isMissionClosed || isUploadingImage) return;
    setInputText('');
    await onSendMessage(message.trim(), null);
  };

  // Camera Handler
  const handleOpenCamera = async () => {
    if (isMissionClosed || isUploadingImage) return;
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      if (!permissionResult.granted) {
        // Request media library as fallback
        const mediaPerm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!mediaPerm.granted) {
          Alert.alert('Permission Required', 'Camera access is required to take a photo.');
          return;
        }
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: Platform.OS !== 'web',
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedImageUri(result.assets[0].uri);
        setIsPreviewVisible(true);
      }
    } catch (err: any) {
      console.warn('Camera Launch Error:', err);
      // Fallback: If camera launch fails (e.g. on web browser without webcam), fallback to gallery picker
      try {
        const fallbackResult = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
        });
        if (!fallbackResult.canceled && fallbackResult.assets && fallbackResult.assets.length > 0) {
          setSelectedImageUri(fallbackResult.assets[0].uri);
          setIsPreviewVisible(true);
        }
      } catch (fallbackErr) {
        Alert.alert('Camera Error', 'Unable to open camera. Please pick an image from gallery.');
      }
    }
  };

  // Gallery / Photo Picker Handler
  const handleOpenGallery = async () => {
    if (isMissionClosed || isUploadingImage) return;
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permission Denied', 'Photo access is required to select an image.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: Platform.OS !== 'web',
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedImageUri(result.assets[0].uri);
        setIsPreviewVisible(true);
      }
    } catch (err: any) {
      console.warn('Gallery Picker Error:', err);
      Alert.alert('Gallery Error', 'Unable to access photo gallery. Please try again.');
    }
  };

  // Send Image Message from Preview Modal (Part 7 & 8)
  const handleSendImageWithCaption = async (caption: string) => {
    if (!selectedImageUri || isUploadingImage) return;

    setIsUploadingImage(true);
    setUploadStatusText('Uploading image to ImgBB...');

    try {
      // 1. Upload to ImgBB
      const hostedUrl = await uploadImageToImgBB(selectedImageUri);

      setUploadStatusText('Sending message...');

      // 2. Send Firestore message with imageUrl and caption
      await onSendMessage(caption, hostedUrl);

      // 3. Reset states
      setIsPreviewVisible(false);
      setSelectedImageUri(null);
    } catch (err: any) {
      console.error('Image Upload & Send Error:', err);
      Alert.alert('Upload Failed', err?.message || 'Unable to upload image. Please check your internet connection and try again.');
    } finally {
      setIsUploadingImage(false);
      setUploadStatusText('');
    }
  };

  const handleCall = () => {
    if (partnerPhone) {
      Linking.openURL(`tel:${partnerPhone}`).catch((err) =>
        console.warn('Cannot open phone dialer:', err)
      );
    }
  };

  // WhatsApp Color Scheme
  const whatsappBg = isDarkMode ? '#0B141A' : '#EFEAE2';
  const headerBg = isDarkMode ? '#202C33' : '#075E54';
  const headerTextColor = '#FFFFFF';
  const headerSubColor = isDarkMode ? '#8696A0' : '#E0F2F1';

  // Preset quick reply suggestions based on role
  const quickReplies =
    currentRole === 'donor'
      ? [
          '📦 Food packed & ready for pickup!',
          '📍 Gate instructions: Enter via North side',
          '⏱️ Please confirm ETA when nearby',
          '📱 QR Code is ready to scan',
        ]
      : [
          '🚚 On my way to your location now!',
          '⏱️ Arriving in approx 5 minutes',
          '📍 At the pickup gate now',
          '✅ Food received & verified!',
        ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: whatsappBg }]}
    >
      {/* WhatsApp Header Bar */}
      <View style={[styles.headerContainer, { backgroundColor: headerBg }]}>
        <TouchableOpacity onPress={onBackOrClose} style={styles.headerBackBtn} activeOpacity={0.7}>
          {isModal ? <X size={22} color={headerTextColor} /> : <ArrowLeft size={22} color={headerTextColor} />}
        </TouchableOpacity>

        <View style={styles.avatarContainer}>
          <View style={[styles.avatar, { backgroundColor: partnerRole === 'donor' ? '#16A34A' : '#0288D1' }]}>
            {partnerRole === 'donor' ? (
              <Building2 size={18} color="#FFFFFF" />
            ) : (
              <Truck size={18} color="#FFFFFF" />
            )}
          </View>
          <View style={styles.onlineDot} />
        </View>

        <View style={styles.headerTitleArea}>
          <Text style={[styles.headerTitle, { color: headerTextColor }]} numberOfLines={1}>
            {partnerName}
          </Text>
          <Text style={[styles.headerSubtitle, { color: headerSubColor }]} numberOfLines={1}>
            {partnerRole === 'donor' ? '🟢 Food Donor' : '🟢 Rescue Driver'} • {liveDistance} ({liveETA})
          </Text>
        </View>

        {/* WhatsApp Call Icon */}
        <TouchableOpacity onPress={handleCall} style={styles.headerActionBtn} activeOpacity={0.7}>
          <Phone size={20} color={headerTextColor} />
        </TouchableOpacity>
      </View>

      {/* Mission Completed Read-Only Banner */}
      {isMissionClosed && (
        <View style={[styles.closedBanner, { backgroundColor: isDarkMode ? '#1F2C34' : '#FFF3CD' }]}>
          <CheckCircle2 size={16} color={isDarkMode ? '#25D366' : '#856404'} />
          <Text style={[styles.closedText, { color: isDarkMode ? '#E9EDEF' : '#856404' }]}>
            Mission completed — chat history is read-only.
          </Text>
        </View>
      )}

      {/* WhatsApp Chat Date Pill Banner */}
      <View style={styles.datePillContainer}>
        <View style={[styles.datePill, { backgroundColor: isDarkMode ? '#182229' : '#FFFFFF' }]}>
          <Text style={[styles.datePillText, { color: isDarkMode ? '#8696A0' : '#54656F' }]}>
            TODAY • MISSION #{missionId.slice(-4).toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.messageId}
        style={styles.chatList}
        contentContainerStyle={styles.chatListContent}
        onScroll={(e) => {
          const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
          const isNearBottom = contentSize.height - layoutMeasurement.height - contentOffset.y < 100;
          setIsUserScrolledUp(!isNearBottom);
          if (isNearBottom) setHasNewMessages(false);
        }}
        scrollEventThrottle={100}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyCard, { backgroundColor: isDarkMode ? '#182229' : '#FFFFFF' }]}>
              <Sparkles size={24} color="#25D366" style={{ alignSelf: 'center', marginBottom: 8 }} />
              <Text style={[styles.emptyTitle, { color: isDarkMode ? '#E9EDEF' : '#111B21' }]}>
                WhatsApp Mission Dispatch Chat
              </Text>
              <Text style={[styles.emptySubtitle, { color: isDarkMode ? '#8696A0' : '#667781' }]}>
                Messages are end-to-end coordinated between Donor & Rescue Driver. Use quick replies or camera below to send updates!
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <ChatMessageBubble
            item={item}
            currentUserId={currentUserId}
            partnerName={partnerName}
            onPressImage={(url) => setFullScreenImageUrl(url)}
          />
        )}
      />

      {/* Floating "New Messages" Pill */}
      {hasNewMessages && isUserScrolledUp && (
        <TouchableOpacity
          style={styles.newMessagesPill}
          onPress={handleScrollToBottom}
          activeOpacity={0.85}
        >
          <ChevronDown size={16} color="#FFFFFF" />
          <Text style={styles.newMessagesText}>New message</Text>
        </TouchableOpacity>
      )}

      {/* Quick Action Suggestion Chips */}
      {!isMissionClosed && (
        <View style={styles.quickRepliesContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickRepliesScroll}>
            {quickReplies.map((reply, idx) => (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.quickChip,
                  {
                    backgroundColor: isDarkMode ? '#182229' : '#FFFFFF',
                    borderColor: isDarkMode ? '#2A3942' : '#CBD5E1',
                  },
                ]}
                onPress={() => handleSendText(reply)}
                disabled={isSending || isUploadingImage}
                activeOpacity={0.7}
              >
                <Text style={[styles.quickChipText, { color: isDarkMode ? '#38BDF8' : '#0288D1' }]}>
                  {reply}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* WhatsApp Composer UI Layout: [ 📎 ] [ Type a message... ] [ 📷 ] [ Send ] */}
      {!isMissionClosed && (
        <View style={[styles.inputBar, { backgroundColor: isDarkMode ? '#202C33' : '#F0F2F5' }]}>
          {/* Paperclip Button -> Open Gallery Picker */}
          <TouchableOpacity
            style={styles.inputIconBtn}
            onPress={handleOpenGallery}
            disabled={isSending || isUploadingImage}
            activeOpacity={0.7}
          >
            <Paperclip size={20} color={isDarkMode ? '#8696A0' : '#54656F'} />
          </TouchableOpacity>

          <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#2A3942' : '#FFFFFF' }]}>
            <TextInput
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type a message..."
              placeholderTextColor={isDarkMode ? '#8696A0' : '#8696A0'}
              style={[styles.inputField, { color: isDarkMode ? '#E9EDEF' : '#111B21' }]}
              multiline
              maxLength={1000}
              editable={!isUploadingImage}
              onSubmitEditing={() => handleSendText()}
            />
            {/* Camera Button -> Open Camera */}
            <TouchableOpacity
              style={styles.cameraIconBtn}
              onPress={handleOpenCamera}
              disabled={isSending || isUploadingImage}
              activeOpacity={0.7}
            >
              <Camera size={20} color={isDarkMode ? '#8696A0' : '#54656F'} />
            </TouchableOpacity>
          </View>

          {/* WhatsApp Green Circular Send Button */}
          <TouchableOpacity
            style={[
              styles.sendCircle,
              {
                backgroundColor:
                  inputText.trim() && !isSending && !isUploadingImage
                    ? '#00A884'
                    : isDarkMode
                    ? '#2A3942'
                    : '#CCCCCC',
              },
            ]}
            onPress={() => handleSendText()}
            disabled={!inputText.trim() || isSending || isUploadingImage}
            activeOpacity={0.8}
          >
            {isSending ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Send size={18} color="#FFFFFF" style={{ marginLeft: 2 }} />
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Image Preview Modal before sending (Part 7) */}
      <ChatImagePreview
        visible={isPreviewVisible}
        imageUri={selectedImageUri}
        onClose={() => {
          setIsPreviewVisible(false);
          setSelectedImageUri(null);
        }}
        onSend={handleSendImageWithCaption}
        isUploading={isUploadingImage}
        uploadStatusText={uploadStatusText}
      />

      {/* Full-screen Image Viewer Modal (Part 9) */}
      <FullScreenImageViewer
        visible={!!fullScreenImageUrl}
        imageUrl={fullScreenImageUrl}
        onClose={() => setFullScreenImageUrl(null)}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  headerBackBtn: {
    padding: 6,
    marginRight: 4,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#25D366',
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
    borderColor: '#075E54',
  },
  headerTitleArea: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  headerActionBtn: {
    padding: 8,
    marginLeft: 6,
  },
  closedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  closedText: {
    fontSize: 12,
    fontWeight: '600',
  },
  datePillContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  datePill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 1,
  },
  datePillText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  chatList: {
    flex: 1,
  },
  chatListContent: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyCard: {
    width: '100%',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  newMessagesPill: {
    position: 'absolute',
    bottom: 75,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#00A884',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 20,
  },
  newMessagesText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  quickRepliesContainer: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  quickRepliesScroll: {
    gap: 8,
    paddingHorizontal: 4,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 8,
  },
  inputIconBtn: {
    padding: 8,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 8 : 4,
    minHeight: 42,
    maxHeight: 100,
  },
  inputField: {
    flex: 1,
    fontSize: 14,
    paddingTop: 0,
    paddingBottom: 0,
  },
  cameraIconBtn: {
    padding: 4,
    marginLeft: 6,
  },
  sendCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
});
