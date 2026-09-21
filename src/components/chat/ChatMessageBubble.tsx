import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { CheckCheck } from 'lucide-react-native';
import { ChatMessageItem } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

interface ChatMessageBubbleProps {
  item: ChatMessageItem;
  currentUserId: string;
  partnerName: string;
  onPressImage?: (url: string) => void;
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  item,
  currentUserId,
  partnerName,
  onPressImage,
}) => {
  const { isDarkMode } = useTheme();
  const { user } = useAuth();

  // Dynamic Alignment based on current logged-in user ID
  const isOwnMessage =
    (item.senderId && currentUserId && item.senderId === currentUserId) ||
    item.senderId === 'me' ||
    (user?.id && item.senderId === user.id) ||
    (user?.name && item.senderName && item.senderName.trim().toLowerCase() === user.name.trim().toLowerCase());
  const isDonorRole = item.senderRole === 'donor';

  const formattedTime = new Date(item.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Color logic for Own (Right) vs Received (Left) & Donor vs Driver
  let bubbleBg: string;
  let textColor: string;
  let roleTagColor: string;
  let roleTagLabel: string;
  let accentBorderColor: string;

  if (isOwnMessage) {
    // SENDER (MESSAGES SENT BY YOU -> RIGHT SIDE)
    if (isDonorRole) {
      bubbleBg = isDarkMode ? '#005C4B' : '#DCF8C6';
      textColor = isDarkMode ? '#FFFFFF' : '#111B21';
      roleTagColor = isDarkMode ? '#25D366' : '#075E54';
      roleTagLabel = '🟢 DONOR (YOU)';
      accentBorderColor = isDarkMode ? '#25D366' : '#128C7E';
    } else {
      bubbleBg = isDarkMode ? '#1E3A8A' : '#E0F2FE';
      textColor = isDarkMode ? '#FFFFFF' : '#0F172A';
      roleTagColor = isDarkMode ? '#38BDF8' : '#0288D1';
      roleTagLabel = '🚚 RECEIVER DRIVER (YOU)';
      accentBorderColor = isDarkMode ? '#38BDF8' : '#0288D1';
    }
  } else {
    // RECEIVER / PARTNER (MESSAGES RECEIVED FROM PARTNER -> LEFT SIDE)
    if (isDonorRole) {
      bubbleBg = isDarkMode ? '#064E3B' : '#E8F5E9';
      textColor = isDarkMode ? '#ECFDF5' : '#14532D';
      roleTagColor = isDarkMode ? '#34D399' : '#16A34A';
      roleTagLabel = `🟢 DONOR (${item.senderName || partnerName})`;
      accentBorderColor = isDarkMode ? '#34D399' : '#16A34A';
    } else {
      bubbleBg = isDarkMode ? '#202C33' : '#FFFFFF';
      textColor = isDarkMode ? '#E9EDEF' : '#111B21';
      roleTagColor = isDarkMode ? '#38BDF8' : '#0288D1';
      roleTagLabel = `🚚 RECEIVER DRIVER (${item.senderName || partnerName})`;
      accentBorderColor = isDarkMode ? '#38BDF8' : '#0288D1';
    }
  }

  const hasImage = !!item.imageUrl;
  const hasText = !!(item.text && item.text.trim());

  return (
    <View
      style={[
        styles.rowWrapper,
        isOwnMessage ? styles.rowRight : styles.rowLeft,
      ]}
    >
      <View
        style={[
          styles.msgBubble,
          { backgroundColor: bubbleBg, borderColor: accentBorderColor },
          isOwnMessage ? styles.bubbleRight : styles.bubbleLeft,
        ]}
      >
        {/* Sender Role Header */}
        <View style={styles.senderHeaderRow}>
          <Text style={[styles.roleTagText, { color: roleTagColor }]}>
            {roleTagLabel}
          </Text>
        </View>

        {/* Image Display (if messageType === 'image' or 'mixed') */}
        {hasImage && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onPressImage && item.imageUrl && onPressImage(item.imageUrl)}
            style={styles.imageContainer}
          >
            <Image
              source={{ uri: item.imageUrl! }}
              style={styles.bubbleImage}
              resizeMode="cover"
            />
          </TouchableOpacity>
        )}

        {/* Text Display */}
        {hasText && (
          <Text style={[styles.msgText, { color: textColor }]}>
            {item.text}
          </Text>
        )}

        {/* Timestamp & Read Receipts */}
        <View style={styles.metaRow}>
          <Text
            style={[
              styles.timeText,
              { color: isDarkMode ? '#94A3B8' : '#64748B' },
            ]}
          >
            {formattedTime}
          </Text>
          {isOwnMessage && (
            <CheckCheck
              size={15}
              color={item.read ? '#34B7F1' : '#94A3B8'}
              style={styles.checkIcon}
            />
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  rowWrapper: {
    marginVertical: 4,
    width: '100%',
    flexDirection: 'row',
  },
  rowRight: {
    justifyContent: 'flex-end',
    paddingLeft: '20%',
  },
  rowLeft: {
    justifyContent: 'flex-start',
    paddingRight: '20%',
  },
  msgBubble: {
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 6,
    borderRadius: 14,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
  },
  bubbleRight: {
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 2,
  },
  bubbleLeft: {
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 14,
  },
  senderHeaderRow: {
    marginBottom: 4,
  },
  roleTagText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  imageContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 6,
    marginTop: 2,
  },
  bubbleImage: {
    width: 220,
    maxWidth: '100%',
    height: 160,
    borderRadius: 10,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
    gap: 4,
  },
  timeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  checkIcon: {
    marginLeft: 2,
  },
});
