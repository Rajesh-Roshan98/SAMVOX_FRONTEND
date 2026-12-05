import {
  Rocket,
  UserCheck,
  MessageSquare,
  Users,
  Paperclip,
  MonitorSmartphone,
  Shield,
  Wrench,
} from "lucide-react";

export const HELP_CATEGORIES = [
  { id: "gettingStarted", icon: Rocket },
  { id: "accountLogin", icon: UserCheck },
  { id: "messaging", icon: MessageSquare },
  { id: "groups", icon: Users },
  { id: "media", icon: Paperclip },
  { id: "devices", icon: MonitorSmartphone },
  { id: "privacySecurity", icon: Shield },
  { id: "troubleshooting", icon: Wrench },
];

export const HELP_ARTICLES = [
  // Getting Started
  { slug: "create-account", category: "gettingStarted", related: ["sign-in", "complete-profile", "start-conversation"] },
  { slug: "sign-in", category: "gettingStarted", related: ["create-account", "reset-password", "resolve-login"] },
  { slug: "complete-profile", category: "gettingStarted", related: ["create-account", "manage-privacy"] },
  { slug: "start-conversation", category: "gettingStarted", related: ["send-messages", "create-group"] },

  // Account and Login
  { slug: "reset-password", category: "accountLogin", related: ["sign-in", "resolve-login", "session-expiration"] },
  { slug: "resolve-login", category: "accountLogin", related: ["reset-password", "session-expiration"] },
  { slug: "session-expiration", category: "accountLogin", related: ["manage-sessions", "resolve-login"] },

  // Messaging
  { slug: "send-messages", category: "messaging", related: ["message-statuses", "manage-conversations"] },
  { slug: "message-statuses", category: "messaging", related: ["send-messages", "messages-not-appearing"] },
  { slug: "manage-conversations", category: "messaging", related: ["send-messages", "create-group"] },

  // Groups
  { slug: "create-group", category: "groups", related: ["manage-group-members", "group-settings"] },
  { slug: "manage-group-members", category: "groups", related: ["create-group", "group-settings"] },
  { slug: "group-settings", category: "groups", related: ["create-group", "manage-group-members"] },

  // Media and Attachments
  { slug: "share-media-files", category: "media", related: ["supported-formats", "upload-problems"] },
  { slug: "supported-formats", category: "media", related: ["share-media-files", "upload-problems"] },
  { slug: "upload-problems", category: "media", related: ["supported-formats", "connection-problems"] },

  // Devices and Sessions
  { slug: "manage-sessions", category: "devices", related: ["session-expiration", "account-protection"] },

  // Privacy and Security
  { slug: "manage-privacy", category: "privacySecurity", related: ["block-users", "account-protection"] },
  { slug: "block-users", category: "privacySecurity", related: ["manage-privacy", "account-protection"] },
  { slug: "account-protection", category: "privacySecurity", related: ["manage-sessions", "reset-password"] },

  // Troubleshooting
  { slug: "connection-problems", category: "troubleshooting", related: ["messages-not-appearing", "resolve-login"] },
  { slug: "messages-not-appearing", category: "troubleshooting", related: ["connection-problems", "message-statuses"] },
];
