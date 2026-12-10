/**
 * Zero-dependency Sound Manager using native HTMLAudioElement.
 * Respects user notification sound preferences and handles browser autoplay restrictions gracefully.
 */

import messageIncomingWav from "@/assets/sounds/message-incoming.wav";
import messageOutgoingWav from "@/assets/sounds/message-outgoing.wav";
import groupMessageWav from "@/assets/sounds/group-message.wav";
import notificationWav from "@/assets/sounds/notification.wav";
import errorAlertWav from "@/assets/sounds/error-alert.wav";

const SOUND_SOURCES = {
  incoming: messageIncomingWav,
  outgoing: messageOutgoingWav,
  group: groupMessageWav,
  notification: notificationWav,
  error: errorAlertWav,
};

const audioCache = new Map();

function getAudioInstance(key) {
  if (typeof window === "undefined" || typeof Audio === "undefined") return null;
  const src = SOUND_SOURCES[key];
  if (!src) return null;

  if (!audioCache.has(key)) {
    const audio = new Audio(src);
    audio.preload = "auto";
    audio.volume = key === "outgoing" ? 0.35 : 0.5;
    audioCache.set(key, audio);
  }
  return audioCache.get(key);
}

/**
 * Plays a UI sound effect if enabled in user notification settings.
 * @param {"incoming"|"outgoing"|"group"|"notification"} key
 * @param {boolean} [isEnabled=true]
 */
export function playSound(key, isEnabled = true) {
  if (!isEnabled) return;
  const audio = getAudioInstance(key);
  if (!audio) return;

  try {
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Ignore browser autoplay policy blocks when tab hasn't been interacted with
      });
    }
  } catch {
    // Ignore audio playback errors in unsupported/headless environments
  }
}

export default { playSound };
