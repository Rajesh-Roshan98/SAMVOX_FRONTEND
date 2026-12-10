import { describe, it, expect } from 'vitest';
import { ROUTES, ROUTE_BUILDERS } from '../../constants/routes';
import { APP_CONFIG } from '../../constants/appConstants';
import { STORAGE_KEYS } from '../../services/storage/localStorage';

describe('Route & Configuration Architecture', () => {
  it('defines valid public storefront and auth routes', () => {
    expect(ROUTES.HOME).toBe('/');
    expect(ROUTES.LANDING).toBe('/');
    expect(ROUTES.AUTH.LOGIN).toBe('/login');
    expect(ROUTES.AUTH.REGISTER).toBe('/register');
    expect(ROUTES.AUTH.FORGOT_PASSWORD).toBe('/forgot-password');
    expect(ROUTES.AUTH.CHANGE_PASSWORD).toBe('/change-password');
  });

  it('defines valid protected application routes', () => {
    expect(ROUTES.CHAT.BASE).toBe('/chat');
    expect(ROUTES.CHAT.ROOM).toBe('/chat/:chatId');
    expect(ROUTES.PROFILE.BASE).toBe('/profile');
    expect(ROUTES.SETTINGS.BASE).toBe('/settings');
    expect(ROUTES.SETTINGS.TAB).toBe('/settings/:tab');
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

  it('uses the correct single source of truth storage key for theme persistence', () => {
    expect(STORAGE_KEYS.THEME).toBe('samvox_theme');
  });
});


