import React, { useState, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { chatService } from '../../services/chat/chatService';
import { locationService } from '../../services/location/locationService';
import { ChatMessageItem, ActiveMissionLocation } from '../../types';
import { WhatsAppChatView } from '../../components/chat/WhatsAppChatView';

export const DonorVolunteerChatScreen = ({ route, navigation }: any) => {
  const { user } = useAuth();

  const missionId = route?.params?.missionId || route?.params?.donationId || 'batch-8491';
  const partnerName = route?.params?.partnerName || (user?.role === 'volunteer' ? 'Metro Fresh Market' : 'Alex Mercer');
  const partnerPhone = route?.params?.partnerPhone || '+1 (555) 492-1029';
  const currentRole = user?.role === 'volunteer' ? 'volunteer' : 'donor';
  const partnerRole = currentRole === 'donor' ? 'volunteer' : 'donor';
  const currentUserId = user?.id || (currentRole === 'donor' ? 'donor-1' : 'vol-101');
  const currentUserName = user?.name || (currentRole === 'donor' ? 'Metro Fresh Market' : 'Alex Mercer');
  const isMissionClosed = route?.params?.isClosed || false;

  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [liveLocation, setLiveLocation] = useState<ActiveMissionLocation | null>(null);

  useEffect(() => {
    if (!missionId) return;

    // 1. Initialize or fetch Chat Room
    chatService.getOrCreateChatRoom(missionId, {
      missionId,
      donorId: currentRole === 'donor' ? currentUserId : 'donor-1',
      donorName: currentRole === 'donor' ? currentUserName : partnerName,
      volunteerId: currentRole === 'volunteer' ? currentUserId : 'vol-101',
      volunteerName: currentRole === 'volunteer' ? currentUserName : partnerName,
    });

    // 2. Real-time Subscription to Messages via Firestore onSnapshot
    const unsubscribeMsgs = chatService.subscribeToChatMessages(missionId, (incomingMsgs) => {
      setMessages(incomingMsgs);
      if (incomingMsgs.length > 0 && currentUserId) {
        chatService.markMessagesAsRead(missionId, currentUserId);
      }
    });

    // 3. Real-time Subscription to Live Volunteer GPS Location for Active Mission
    const unsubscribeLoc = locationService.subscribeToActiveMissionLocation(missionId, (data) => {
      setLiveLocation(data);
    });

    return () => {
      unsubscribeMsgs();
      unsubscribeLoc();
    };
  }, [missionId, currentUserId, currentRole]);

  const handleSendMessage = async (text: string, imageUrl?: string | null) => {
    if ((!text && !imageUrl) || isSending || isMissionClosed) return;

    setIsSending(true);
    try {
      await chatService.sendMessage(
        missionId,
        currentUserId,
        currentUserName,
        currentRole,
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
    <WhatsAppChatView
      messages={messages}
      currentUserId={currentUserId}
      currentRole={currentRole}
      partnerName={partnerName}
      partnerPhone={partnerPhone}
      partnerRole={partnerRole}
      missionId={missionId}
      isMissionClosed={isMissionClosed}
      onSendMessage={handleSendMessage}
      isSending={isSending}
      onBackOrClose={() => navigation.goBack()}
      isModal={false}
      liveDistance={distanceStr}
      liveETA={etaStr}
    />
  );
};

