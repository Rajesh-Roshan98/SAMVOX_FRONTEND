/**
 * Throttled Typing Indicator Emitter & Real-Time Listener
 * Aligns with backend typingHandler.js ({ targetId } payload and 5s Redis throttle).
 */

import { useRef, useCallback, useEffect } from "react";
import { useSocket, useSocketEvent } from "@/hooks/useSocket";
import { chatStore } from "../store/chatStore";
import { authStore } from "@/features/auth/store/authStore";
import { SOCKET_EVENTS } from "@/constants/socketEvents";

const EMIT_THROTTLE_MS = 3500; // Matches backend 5s Redis throttle window
const IDLE_STOP_TIMEOUT_MS = 3000;
const REMOTE_EXPIRY_MS = 6000;

export function useTyping(targetId) {
  const { emit } = useSocket();
  const currentUserId = authStore((state) => state.user?.id || state.user?._id);
  const setChatTypingUsers = chatStore((state) => state.setChatTypingUsers);

  const lastEmitTimeRef = useRef(0);
  const idleTimerRef = useRef(null);
  const remoteTimersRef = useRef(new Map());

  // 1. OUTGOING: Stop typing emitter
  const stopTyping = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (targetId && lastEmitTimeRef.current > 0) {
      emit(SOCKET_EVENTS.TYPING_STOP, { targetId });
      lastEmitTimeRef.current = 0;
    }
  }, [targetId, emit]);

  // 2. OUTGOING: Throttled typing start emitter
  const notifyTyping = useCallback(() => {
    if (!targetId) return;

    const now = Date.now();
    if (now - lastEmitTimeRef.current >= EMIT_THROTTLE_MS) {
      emit(SOCKET_EVENTS.TYPING_START, { targetId });
      lastEmitTimeRef.current = now;
    }

    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = setTimeout(() => {
      stopTyping();
    }, IDLE_STOP_TIMEOUT_MS);
  }, [targetId, emit, stopTyping]);

  // Cleanup on conversation change or unmount
  useEffect(() => {
    const remoteTimers = remoteTimersRef.current;
    return () => {
      stopTyping();
      remoteTimers.forEach((timer) => clearTimeout(timer));
      remoteTimers.clear();
    };
  }, [targetId, stopTyping]);

  // Helper to remove a remote user from typing state
  const removeTypingUser = useCallback(
    (chatId, userId) => {
      const currentList = chatStore.getState().typingByChat[chatId] || [];
      setChatTypingUsers(
        chatId,
        currentList.filter((u) => u.userId !== userId)
      );
      const timer = remoteTimersRef.current.get(userId);
      if (timer) {
        clearTimeout(timer);
        remoteTimersRef.current.delete(userId);
      }
    },
    [setChatTypingUsers]
  );

  // 3. INCOMING: Handle peer typing:start
  const handleRemoteTypingStart = useCallback(
    (payload) => {
      if (!payload?.targetId || !payload?.userId) return;
      if (payload.userId.toString() === currentUserId?.toString()) return;

      const chatId = payload.targetId.toString();
      const uid = payload.userId.toString();
      const currentList = chatStore.getState().typingByChat[chatId] || [];

      if (!currentList.some((u) => u.userId === uid)) {
        setChatTypingUsers(chatId, [
          ...currentList,
          { userId: uid, name: payload.name || "Someone" },
        ]);
      }

      // Auto-clear safety timer in case peer disconnects without emitting typing:stop
      if (remoteTimersRef.current.has(uid)) {
        clearTimeout(remoteTimersRef.current.get(uid));
      }
      const expiryTimer = setTimeout(() => {
        removeTypingUser(chatId, uid);
      }, REMOTE_EXPIRY_MS);
      remoteTimersRef.current.set(uid, expiryTimer);
    },
    [currentUserId, setChatTypingUsers, removeTypingUser]
  );

  // 4. INCOMING: Handle peer typing:stop
  const handleRemoteTypingStop = useCallback(
    (payload) => {
      if (!payload?.targetId || !payload?.userId) return;
      removeTypingUser(payload.targetId.toString(), payload.userId.toString());
    },
    [removeTypingUser]
  );

  useSocketEvent(SOCKET_EVENTS.TYPING_START, handleRemoteTypingStart);
  useSocketEvent(SOCKET_EVENTS.TYPING_STOP, handleRemoteTypingStop);

  return {
    notifyTyping,
    stopTyping,
  };
}

export default useTyping;