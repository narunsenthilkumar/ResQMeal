import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
  View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { chatService } from '../../services/chat/chatService';
import { locationService } from '../../services/location/locationService';
import { ChatMessageItem, ActiveMissionLocation } from '../../types';
import { WhatsAppChatView } from '../chat/WhatsAppChatView';

interface VolunteerChatModalProps {
  visible: boolean;
  onClose: () => void;
  missionId?: string;
  donationId?: string;
  volunteerId?: string;
  volunteerName?: string;
  volunteerPhone?: string;
  donorId?: string;
  donorName?: string;
  currentRole?: 'donor' | 'volunteer';
  isMissionClosed?: boolean;
}

export const VolunteerChatModal: React.FC<VolunteerChatModalProps> = ({
  visible,
  onClose,
  missionId = 'batch-8491',
  donationId,
  volunteerId = 'vol-101',
  volunteerName = 'Alex Mercer',
  volunteerPhone = '+1 (555) 492-1029',
  donorId = 'donor-1',
  donorName = 'Metro Fresh Market',
  currentRole = 'donor',
  isMissionClosed = false,
}) => {
  const { user } = useAuth();

  const activeChatId = missionId || donationId || 'batch-8491';
  const effectiveCurrentRole = currentRole || (user?.role === 'volunteer' ? 'volunteer' : 'donor');
  const partnerRole = effectiveCurrentRole === 'donor' ? 'volunteer' : 'donor';
  const currentUserId = user?.id || (effectiveCurrentRole === 'donor' ? donorId : volunteerId);
  const currentUserName = user?.name || (effectiveCurrentRole === 'donor' ? donorName : volunteerName);
  const partnerName = effectiveCurrentRole === 'donor' ? volunteerName : donorName;

  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [liveLocation, setLiveLocation] = useState<ActiveMissionLocation | null>(null);

  useEffect(() => {
    if (!visible || !activeChatId) return;

    // 1. Initialize or get Chat Room
    chatService.getOrCreateChatRoom(activeChatId, {
      missionId: activeChatId,
      donorId,
      donorName,
      volunteerId,
      volunteerName,
    });

    // 2. Real-time Subscription to Messages (onSnapshot)
    const unsubscribeMsgs = chatService.subscribeToChatMessages(activeChatId, (incomingMsgs) => {
      setMessages(incomingMsgs);
      if (incomingMsgs.length > 0 && currentUserId) {
        chatService.markMessagesAsRead(activeChatId, currentUserId);
      }
    });

    // 3. Real-time Subscription to Live Volunteer GPS Location for Active Mission
    const unsubscribeLoc = locationService.subscribeToActiveMissionLocation(activeChatId, (data) => {
      setLiveLocation(data);
    });

    return () => {
      unsubscribeMsgs();
      unsubscribeLoc();
    };
  }, [visible, activeChatId, currentUserId]);

  const handleSendMessage = async (text: string, imageUrl?: string | null) => {
    if ((!text && !imageUrl) || isSending || isMissionClosed) return;

    setIsSending(true);
    try {
      await chatService.sendMessage(
        activeChatId,
        currentUserId,
        currentUserName,
        effectiveCurrentRole,
        text,
        imageUrl
      );
    } catch (err) {
      console.warn('Failed to send real-time chat message:', err);
    } finally {
      setIsSending(false);
    }
  };

  const distanceStr = liveLocation?.volunteerLocation
    ? locationService.calculateFormattedDistance(
        liveLocation.volunteerLocation.latitude,
        liveLocation.volunteerLocation.longitude,
        37.7749,
        -122.4194
      )
    : '1.2 km';

  const etaStr = liveLocation?.volunteerLocation
    ? locationService.calculateETA(
        locationService.calculateDistance(
          liveLocation.volunteerLocation.latitude,
          liveLocation.volunteerLocation.longitude,
          37.7749,
          -122.4194
        ),
        liveLocation.volunteerLocation.speed
      )
    : 'Approx. 8 min';

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.container}>
          <WhatsAppChatView
            messages={messages}
            currentUserId={currentUserId}
            currentRole={effectiveCurrentRole}
            partnerName={partnerName}
            partnerPhone={volunteerPhone}
            partnerRole={partnerRole}
            missionId={activeChatId}
            isMissionClosed={isMissionClosed}
            onSendMessage={handleSendMessage}
            isSending={isSending}
            onBackOrClose={onClose}
            isModal={true}
            liveDistance={distanceStr}
            liveETA={etaStr}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  container: {
    height: '85%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
});

