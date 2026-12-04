/**
 * Scroll-Anchored Timeline & Upward Pagination Coordinator
 * Prevents scroll jumping when older pages prepend and auto-scrolls on new messages
 * when the user is near the bottom of the viewport.
 */

import { useRef, useState, useEffect, useCallback } from "react";
import { useMessages } from "./useMessages";
import { isNearBottom, scrollToBottom } from "@/utils/scrollHelpers";

export function useInfiniteMessages(targetId) {
  const scrollContainerRef = useRef(null);
  const previousScrollHeightRef = useRef(0);
  const previousMessageCountRef = useRef(0);
  const isInitialLoadRef = useRef(true);

  const [prevTargetId, setPrevTargetId] = useState(targetId);
  const [showScrollButton, setShowScrollButton] = useState(false);

  if (prevTargetId !== targetId) {
    setPrevTargetId(targetId);
    setShowScrollButton(false);
  }

  const messageState = useMessages(targetId);
  const { messages, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = messageState;

  // Reset scroll refs whenever switching conversations
  useEffect(() => {
    isInitialLoadRef.current = true;
    previousScrollHeightRef.current = 0;
    previousMessageCountRef.current = 0;
  }, [targetId]);

  // Trigger upward pagination while preserving scroll anchor
  const loadOlderMessages = useCallback(async () => {
    if (!hasNextPage || isFetchingNextPage) return;

    const container = scrollContainerRef.current;
    if (container) {
      previousScrollHeightRef.current = container.scrollHeight;
    }

    await fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Adjust scroll position after messages array updates
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || isLoading) return;

    // 1. Initial load -> snap straight to latest message
    if (isInitialLoadRef.current && messages.length > 0) {
      scrollToBottom(container, "auto");
      isInitialLoadRef.current = false;
      previousMessageCountRef.current = messages.length;
      return;
    }

    // 2. Older messages prepended -> restore exact visual scroll offset
    if (previousScrollHeightRef.current > 0) {
      const heightDiff = container.scrollHeight - previousScrollHeightRef.current;
      if (heightDiff > 0) {
        container.scrollTop += heightDiff;
      }
      previousScrollHeightRef.current = 0;
      previousMessageCountRef.current = messages.length;
      return;
    }

    // 3. New message appended -> auto-scroll only if user was already near the bottom
    if (messages.length > previousMessageCountRef.current) {
      if (isNearBottom(container, 180)) {
        scrollToBottom(container, "smooth");
        setShowScrollButton(false);
      } else {
        setShowScrollButton(true);
      }
    }

    previousMessageCountRef.current = messages.length;
  }, [messages, isLoading]);

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    setShowScrollButton(!isNearBottom(container, 220));
  }, []);

  const jumpToBottom = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    scrollToBottom(container, "smooth");
    setShowScrollButton(false);
  }, []);

  return {
    ...messageState,
    scrollContainerRef,
    showScrollButton,
    loadOlderMessages,
    handleScroll,
    jumpToBottom,
  };
}

export default useInfiniteMessages;