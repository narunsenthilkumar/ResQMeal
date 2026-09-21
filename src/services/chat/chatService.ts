import {
  doc,
  collection,
  setDoc,
  getDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  updateDoc,
  writeBatch,
  getDocs,
} from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { ChatMessageItem, ChatRoom } from '../../types';

export const chatService = {
  /**
   * Get or create a deterministic Chat Room for an active mission.
   * chatId is equal to missionId (or allocationId).
   */
  getOrCreateChatRoom: async (
    chatId: string,
    meta: {
      missionId: string;
      donorId: string;
      donorName: string;
      volunteerId: string;
      volunteerName: string;
      ngoId?: string;
    }
  ): Promise<ChatRoom> => {
    if (!chatId) throw new Error('Chat ID is required.');
    const chatRef = doc(db, 'chats', chatId);
    const docSnap = await getDoc(chatRef);

    if (docSnap.exists()) {
      return docSnap.data() as ChatRoom;
    }

    const newRoom: ChatRoom = {
      chatId,
      missionId: meta.missionId,
      donorId: meta.donorId,
      donorName: meta.donorName,
      volunteerId: meta.volunteerId,
      volunteerName: meta.volunteerName,
      ngoId: meta.ngoId || '',
      createdAt: new Date().toISOString(),
      lastMessage: 'Chat initialized for active mission.',
      lastMessageAt: new Date().toISOString(),
      unreadCountDonor: 0,
      unreadCountVolunteer: 0,
      isClosed: false,
    };

    try {
      await setDoc(chatRef, newRoom, { merge: true });
    } catch (err) {
      console.warn('[ChatService] Error creating chat room doc in Firestore:', err);
    }

    return newRoom;
  },

  /**
   * Real-time listener for messages in a chat room.
   * Handles pending/null server timestamps gracefully.
   */
  subscribeToChatMessages: (
    chatId: string,
    callback: (messages: ChatMessageItem[]) => void
  ) => {
    if (!chatId) {
      callback([]);
      return () => {};
    }

    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: ChatMessageItem[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          // Handle pending serverTimestamp gracefully without crashing
          let createdTimeIso = new Date().toISOString();
          let timeMs = Date.now();

          if (data.createdAt) {
            if (typeof data.createdAt.toDate === 'function') {
              const d = data.createdAt.toDate();
              createdTimeIso = d.toISOString();
              timeMs = d.getTime();
            } else if (typeof data.createdAt === 'string') {
              createdTimeIso = data.createdAt;
              timeMs = new Date(data.createdAt).getTime();
            } else if (typeof data.createdAt === 'number') {
              createdTimeIso = new Date(data.createdAt).toISOString();
              timeMs = data.createdAt;
            }
          }

          list.push({
            messageId: docSnap.id,
            chatId,
            senderId: data.senderId || '',
            senderName: data.senderName || '',
            senderRole: data.senderRole || 'donor',
            text: data.text || '',
            imageUrl: data.imageUrl || null,
            messageType: data.messageType || (data.imageUrl && data.text ? 'mixed' : (data.imageUrl ? 'image' : 'text')),
            createdAt: createdTimeIso,
            timestampMs: timeMs,
            read: !!data.read,
          });
        });

        callback(list);
      },
      (err) => {
        console.warn('[ChatService] subscribeToChatMessages onSnapshot error:', err);
        callback([]);
      }
    );

    return unsubscribe;
  },

  /**
   * Send a real-time message in the chat room.
   * Generates a unique messageId using doc(collection(...)) and supports text, image, and mixed messages.
   */
  sendMessage: async (
    chatId: string,
    senderId: string,
    senderName: string,
    senderRole: 'donor' | 'volunteer',
    text: string = '',
    imageUrl?: string | null
  ): Promise<ChatMessageItem | null> => {
    const trimmed = text ? text.trim() : '';
    if (!chatId || (!trimmed && !imageUrl) || !senderId) return null;

    // Use Firestore doc(collection(...)) to generate deterministic unique ID
    const messagesCollectionRef = collection(db, 'chats', chatId, 'messages');
    const msgRef = doc(messagesCollectionRef);
    const messageId = msgRef.id;

    const chatRef = doc(db, 'chats', chatId);

    let messageType: 'text' | 'image' | 'mixed' = 'text';
    if (imageUrl && trimmed) {
      messageType = 'mixed';
    } else if (imageUrl) {
      messageType = 'image';
    }

    const newMsgData = {
      messageId,
      chatId,
      senderId,
      senderName,
      senderRole,
      text: trimmed,
      imageUrl: imageUrl || null,
      messageType,
      createdAt: serverTimestamp(),
      read: false,
    };

    try {
      await setDoc(msgRef, newMsgData);

      const isDonor = senderRole === 'donor';
      const lastMessageDisplay = messageType === 'image' ? '📷 Image attachment' : (messageType === 'mixed' ? `📷 ${trimmed}` : trimmed);

      await setDoc(
        chatRef,
        {
          lastMessage: lastMessageDisplay,
          lastMessageAt: new Date().toISOString(),
          chatId,
        },
        { merge: true }
      );

      return {
        messageId,
        chatId,
        senderId,
        senderName,
        senderRole,
        text: trimmed,
        imageUrl: imageUrl || null,
        messageType,
        createdAt: new Date().toISOString(),
        timestampMs: Date.now(),
        read: false,
      };
    } catch (err) {
      console.warn('[ChatService] sendMessage error:', err);
      return null;
    }
  },

  /**
   * Mark messages as read when chat screen is opened by user
   */
  markMessagesAsRead: async (chatId: string, currentUserId: string): Promise<void> => {
    if (!chatId || !currentUserId) return;
    try {
      const chatRef = doc(db, 'chats', chatId);
      const messagesRef = collection(db, 'chats', chatId, 'messages');
      const snap = await getDocs(messagesRef);

      const batch = writeBatch(db);
      let hasUpdates = false;

      snap.forEach((docSnap) => {
        const d = docSnap.data();
        if (d.senderId !== currentUserId && !d.read) {
          batch.update(docSnap.ref, { read: true });
          hasUpdates = true;
        }
      });

      if (hasUpdates) {
        await batch.commit();
      }
    } catch (err) {
      console.warn('[ChatService] markMessagesAsRead error:', err);
    }
  },

  /**
   * Subscribe to unread messages count for an active mission chat
   */
  subscribeToUnreadCount: (
    chatId: string,
    currentUserId: string,
    callback: (count: number) => void
  ) => {
    if (!chatId || !currentUserId) {
      callback(0);
      return () => {};
    }

    const messagesRef = collection(db, 'chats', chatId, 'messages');
    return onSnapshot(
      messagesRef,
      (snapshot) => {
        let unread = 0;
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          if (d.senderId !== currentUserId && !d.read) {
            unread++;
          }
        });
        callback(unread);
      },
      () => callback(0)
    );
  },
};
