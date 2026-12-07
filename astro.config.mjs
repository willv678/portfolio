// @ts-check
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// Keep draft/inactive public assets in the repo without copying them into public builds.
const omitDraftAssets = {
  name: 'omit-draft-assets',
  hooks: {
    /** @param {{ dir: URL }} ctx */
    'astro:build:done': ({ dir }) => {
      if (process.env.PUBLIC_DRAFTS === '1') return;
      const projectsDir = fileURLToPath(new URL('./src/content/projects', import.meta.url));
      for (const file of readdirSync(projectsDir)) {
        if (!/\.(md|mdx)$/.test(file)) continue;
        const fm = readFileSync(join(projectsDir, file), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
        if (/^draft:\s*true(?:\s|#|$)/m.test(fm)) {
          const slug = file.replace(/\.(md|mdx)$/, '');
          rmSync(fileURLToPath(new URL(`projects/${slug}`, dir)), { recursive: true, force: true });
        }
      }
    },
  },
};

export default defineConfig({
  site: 'https://willvarner.me',
  integrations: [mdx(), omitDraftAssets],
  // CSS goes inside each page: one less request before anything draws, and a page
  // can never end up unstyled because its stylesheet changed name in a deploy.
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
