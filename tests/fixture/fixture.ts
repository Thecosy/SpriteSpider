import { test as base } from '@playwright/test';
import type { PlayWrightAiFixtureType } from '@midscene/web/playwright';
import { PlaywrightAiFixture } from '@midscene/web/playwright';
import path from 'path';
import { promises as fs } from 'fs';

const aiFixtures = PlaywrightAiFixture();

type StepScreenshotFixtures = {
  captureStepScreenshot: (label?: string) => Promise<string>;
};

const sanitizeLabel = (label?: string) => {
  if (!label) return 'step';
  return label
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'step';
};

const makeLabel = (prefix: string, raw?: string) =>
  `${prefix}-${sanitizeLabel(raw)}`;

export const test = base
  .extend<PlayWrightAiFixtureType>(aiFixtures)
  .extend<PlayWrightAiFixtureType & StepScreenshotFixtures>({
    captureStepScreenshot: async ({ page }, use, testInfo) => {
      const screenshotDir = path.join(testInfo.outputDir, 'step-screenshots');
      await fs.mkdir(screenshotDir, { recursive: true });
      let stepIndex = 0;

      await use(async (label) => {
        stepIndex += 1;
        const filename = `${String(stepIndex).padStart(2, '0')}-${sanitizeLabel(
          label,
        )}.png`;
        const filePath = path.join(screenshotDir, filename);
        await page.screenshot({ path: filePath, fullPage: true });
        return filePath;
      });
    },
    ai: async ({ ai, captureStepScreenshot }, use) => {
      await use(async (prompt, opts) => {
        try {
          return await ai(prompt, opts);
        } finally {
          await captureStepScreenshot(makeLabel('ai', prompt));
        }
      });
    },
    aiAction: async ({ aiAction, captureStepScreenshot }, use) => {
      await use(async (taskPrompt) => {
        try {
          return await aiAction(taskPrompt);
        } finally {
          await captureStepScreenshot(makeLabel('ai-action', taskPrompt));
        }
      });
    },
    aiQuery: async ({ aiQuery, captureStepScreenshot }, use) => {
      await use(async (demand) => {
        try {
          return await aiQuery(demand);
        } finally {
          await captureStepScreenshot(makeLabel('ai-query', demand));
        }
      });
    },
    aiAssert: async ({ aiAssert, captureStepScreenshot }, use) => {
      await use(async (assertion, errorMsg) => {
        try {
          return await aiAssert(assertion, errorMsg);
        } finally {
          await captureStepScreenshot(makeLabel('ai-assert', assertion));
        }
      });
    },
    aiWaitFor: async ({ aiWaitFor, captureStepScreenshot }, use) => {
      await use(async (assertion, opt) => {
        try {
          return await aiWaitFor(assertion, opt);
        } finally {
          await captureStepScreenshot(makeLabel('ai-wait-for', assertion));
        }
      });
    },
  });
