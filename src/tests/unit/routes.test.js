import { describe, it, expect } from 'vitest';
import { ROUTES, ROUTE_BUILDERS } from '../../constants/routes';
import { APP_CONFIG } from '../../constants/appConstants';
import { THEME_STORAGE_KEY } from '../../app/providers/themeContext';

describe('Phase 1: Route & Configuration Foundation', () => {
  it('defines valid public storefront and auth routes', () => {
    expect(ROUTES.LANDING).toBe('/');
    expect(ROUTES.LOGIN).toBe('/login');
    expect(ROUTES.REGISTER).toBe('/register');
    expect(ROUTES.FORGOT_PASSWORD).toBe('/forgot-password');
    expect(ROUTES.RESET_PASSWORD).toBe('/reset-password');
  });

  it('defines valid protected application routes', () => {
    expect(ROUTES.CHAT).toBe('/chat');
    expect(ROUTES.CHAT_ROOM).toBe('/chat/:chatId');
    expect(ROUTES.PROFILE).toBe('/profile');
    expect(ROUTES.SETTINGS).toBe('/settings');
    expect(ROUTES.SETTINGS_TAB).toBe('/settings/:tab');
  });

  it('defines valid error fallback and wildcard routes', () => {
    expect(ROUTES.UNAUTHORIZED).toBe('/unauthorized');
    expect(ROUTES.NOT_FOUND).toBe('/404');
    expect(ROUTES.WILDCARD).toBe('*');
  });

  it('generates dynamic paths via ROUTE_BUILDERS', () => {
    expect(ROUTE_BUILDERS.chatRoom('general-123')).toBe('/chat/general-123');
    expect(ROUTE_BUILDERS.settingsTab('sessions')).toBe('/settings/sessions');
  });

  it('defines SAMVOX core brand identity constants', () => {
    expect(APP_CONFIG.NAME).toBe('SAMVOX');
    expect(APP_CONFIG.TAGLINE).toContain('Where Conversations Connect');
  });

  it('uses the correct local storage key for theme persistence', () => {
    expect(THEME_STORAGE_KEY).toBe('samvox_theme');
  });
});

