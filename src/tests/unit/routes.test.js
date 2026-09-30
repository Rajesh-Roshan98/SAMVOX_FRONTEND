import { describe, it, expect } from 'vitest';
import { ROUTES } from '../../constants/routes';
import { APP_CONFIG } from '../../constants/appConstants';
import { THEME_STORAGE_KEY } from '../../app/providers/themeContext';

describe('Phase 1: Route & Configuration Foundation', () => {
  it('defines valid public and protected routes', () => {
    expect(ROUTES.LANDING).toBe('/');
    expect(ROUTES.LOGIN).toBe('/login');
    expect(ROUTES.REGISTER).toBe('/register');
    expect(ROUTES.FORGOT_PASSWORD).toBe('/forgot-password');
    expect(ROUTES.RESET_PASSWORD).toBe('/reset-password');
    expect(ROUTES.CHAT).toBe('/chat');
    expect(ROUTES.PROFILE).toBe('/profile');
    expect(ROUTES.SETTINGS).toBe('/settings');
    expect(ROUTES.UNAUTHORIZED).toBe('/unauthorized');
  });

  it('defines SAMVOX core brand identity constants', () => {
    expect(APP_CONFIG.NAME).toBe('SAMVOX');
    expect(APP_CONFIG.TAGLINE).toContain('Where Conversations Connect');
  });

  it('uses the correct local storage key for theme persistence', () => {
    expect(THEME_STORAGE_KEY).toBe('samvox_theme');
  });
});
