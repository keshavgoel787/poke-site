import type { Plugin } from 'vite';
import { portfolioTitle, publishedRosterTabs, type CareerEntry } from '../src/data/portfolioData';

const origin = 'https://www.keshavgoel.dev';
const escapeHtml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function projectPage(html: string, entry: CareerEntry) {
  const title = portfolioTitle(entry);
  const url = origin + '/pokemon/projects/' + entry.id;
  const description = entry.role + '. ' + entry.result;
  const image = origin + '/projects/' + entry.id + '-share.png';
  const alt = title + ' — ' + description;
  const tags: Record<string, string> = {
    description, 'og:url': url,
    'og:title': title, 'og:description': description, 'og:image': image, 'og:image:alt': alt,
    'twitter:title': title, 'twitter:description': description, 'twitter:image': image, 'twitter:image:alt': alt,
  };
  return html
    .replace(/<title>.*?<\/title>/, () => '<title>' + escapeHtml(title) + '</title>')
    .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*"/g,
      (tag, prefix, key) => Object.hasOwn(tags, key) ? prefix + escapeHtml(tags[key]) + '"' : tag);
}

// Copy the finished HTML so crawlers see the correct card and visitors run the same application.
export function projectSharing(): Plugin {
  return {
    name: 'portfolio-project-sharing',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type !== 'asset' || typeof index.source !== 'string') {
        this.error('Expected a compiled portfolio index.html');
      }
      for (const tab of publishedRosterTabs) {
        if (tab.id !== 'projects') continue;
        for (const entry of tab.entries) {
          this.emitFile({
            type: 'asset',
            fileName: 'pokemon/projects/' + entry.id + '.html',
            source: projectPage(index.source, entry),
          });
        }
      }
    },
  };
}
