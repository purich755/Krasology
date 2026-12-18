import { chromium } from '../../../17-buketov/node_modules/playwright-core/index.mjs';
import os from 'node:os';
import path from 'node:path';
const base = path.join(os.homedir(), 'AppData/Local/ms-playwright');
export const HEADLESS = path.join(base, 'chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe');
export const CHROME = path.join(base, 'chromium-1234/chrome-win64/chrome.exe');
export function launch(opts = {}) {
  return chromium.launch({ headless: true, executablePath: opts.headless === false ? CHROME : HEADLESS, ...opts });
}
export { chromium };
