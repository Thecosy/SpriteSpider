import { test, expect } from '@playwright/test';

/**
 * End-to-end tests for /login page.
 *
 * NOTE:
 * - Update BASE_URL, VALID_USER, and selectors below to match your app.
 * - You can set BASE_URL via environment variable BASE_URL or PLAYWRIGHT_BASE_URL.
 * - Default target is https://the-internet.herokuapp.com which provides a demo login page.
 */

const DEFAULT_BASE_URL = 'https://the-internet.herokuapp.com';
const BASE_URL = process.env.BASE_URL || process.env.PLAYWRIGHT_BASE_URL || DEFAULT_BASE_URL;
const LOGIN_PATH = process.env.LOGIN_PATH || '/login';
const successUrlPattern = process.env.LOGIN_SUCCESS_REGEX
  ? new RegExp(process.env.LOGIN_SUCCESS_REGEX, 'i')
  : /(dashboard|home|profile|secure)/i;

// Replace these with real test credentials or inject via environment variables in CI
const VALID_USER = {
  username: process.env.TEST_USERNAME || 'tomsmith',
  password: process.env.TEST_PASSWORD || 'SuperSecretPassword!',
};

const INVALID_PASSWORD = process.env.TEST_INVALID_PASSWORD || 'wrong-password';

test.describe('/login page', () => {
  test('successful login should redirect to dashboard (or show authenticated page)', async ({ page }) => {
    const normalizedBase = BASE_URL.replace(/\/$/, '');
    await page.goto(`${normalizedBase}${LOGIN_PATH}`);

    // Fill username/email – adjust selectors to match your form
    const usernameLocator = page.locator('input[name="username"], input[name="email"], #username');
    await usernameLocator.first().waitFor({ state: 'visible', timeout: 10000 });
    await usernameLocator.first().fill(VALID_USER.username);
    await page.fill('input[name="password"], #password', VALID_USER.password);

    // Click submit – try a couple of common alternatives
    await Promise.race([
      page.click('button[type="submit"]'),
      page.click('button:has-text("Login")'),
      page.click('button:has-text("登录")'),
    ]).catch(() => {
      // If none of the above matched, try pressing Enter in password field
      // (keeps test resilient; remove if your app requires explicit click)
      return page.press('input[name="password"], #password', 'Enter');
    });

    // Wait for a redirect or visible authenticated UI.
    // Adjust the expected URL or assertion to match your app (e.g., /dashboard, /home)
    await page.waitForTimeout(500); // small pause to allow navigation to start
    await expect(page).toHaveURL(successUrlPattern, { timeout: 10000 });

    // Also assert a common authenticated indicator (Logout, Profile, Dashboard)
    const authIndicator = page.getByText(/Logout|Sign out|Dashboard|Profile|Secure Area/i).first();
    await expect(authIndicator).toBeVisible({ timeout: 10000 });
  });
});
