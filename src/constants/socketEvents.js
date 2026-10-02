export const SOCKET_EVENTS = {
  CONNECT: "connect",
  DISCONNECT: "disconnect",
  CONNECT_ERROR: "connect_error",
  ERROR: "error",
  MESSAGE_RECEIVED: "message:receive",
  MESSAGE_SEND: "message:send",
};

/**
 * Dynamically synchronizes socket event names with the backend config payload
 * @param {Record<string, string>} serverSocketEvents
 */
export function syncSocketEventsWithBackend(serverSocketEvents) {
  if (!serverSocketEvents || typeof serverSocketEvents !== "object") return;
  Object.assign(SOCKET_EVENTS, serverSocketEvents);
}