import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CARDS_DIR = path.join(ROOT, 'profile', 'cards');
const CONFIG_PATH = path.join(ROOT, 'profile', 'config.json');
const PORT = Number(process.env.PORT || 4173);

function renderStackHtml(mode, config) {
  const img = (name, alt, width) =>
    `<img src="/cards/${name}-${mode}.svg" alt="${alt}" style="width:${width};height:auto;display:block;border-radius:10px;" />`;

  return `
    <div class="gh-readme gh-${mode}">
      <div class="gh-bar">
        <span>${config.username} / <strong>README.md</strong></span>
        <span class="badge">${mode.toUpperCase()} MODE · 896px</span>
      </div>
      <div class="stack">
        ${img('header', 'Header card', '100%')}
        ${img('about', 'About card', '100%')}
        ${img('stack', 'Stack card', '100%')}
        <div class="row-2">
          ${img('stats', 'Stats card', '49%')}
          ${img('languages', 'Languages card', '49%')}
        </div>
        ${img('streak', 'Streak card', '100%')}
        ${img('projects-heading', 'Projects heading', '100%')}
        <div class="row-2">
          <a href="${config.projects[0].url}" target="_blank" rel="noreferrer" style="width:49%">${img('project-1', config.projects[0].name, '100%')}</a>
          <a href="${config.projects[1].url}" target="_blank" rel="noreferrer" style="width:49%">${img('project-2', config.projects[1].name, '100%')}</a>
        </div>
        <div class="row-2">
          <a href="${config.projects[2].url}" target="_blank" rel="noreferrer" style="width:49%">${img('project-3', config.projects[2].name, '100%')}</a>
          <a href="${config.projects[3].url}" target="_blank" rel="noreferrer" style="width:49%">${img('project-4', config.projects[3].name, '100%')}</a>
        </div>
        <div class="row-4">
          ${config.links
            .slice(0, 4)
            .map(
              (l, i) =>
                `<a href="${l.url}" target="_blank" rel="noreferrer" style="width:23.5%">${img(`link-${i + 1}`, l.label, '100%')}</a>`
            )
            .join('')}
        </div>
        ${img('footer', 'Footer card', '100%')}
      </div>
    </div>
  `;
}

function buildHtml(config, viewMode) {
  const showDark = viewMode === 'dark' || viewMode === 'both';
  const showLight = viewMode === 'light' || viewMode === 'both';
  const pageBg = viewMode === 'light' ? '#ffffff' : '#0d1117';
  const pageFg = viewMode === 'light' ? '#1f2328' : '#e6edf3';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${config.username} — Profile Cards Preview</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px 16px 64px;
      background: ${pageBg};
      color: ${pageFg};
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    .toolbar {
      max-width: 896px;
      margin: 0 auto 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .tabs { display: flex; gap: 8px; }
    .tabs a {
      text-decoration: none;
      padding: 6px 14px;
      border-radius: 8px;
      font-size: 13px;
      border: 1px solid #30363d;
      color: inherit;
    }
    .tabs a.active {
      background: #2563EB;
      border-color: #2563EB;
      color: #ffffff;
      font-weight: 700;
    }
    .canvas {
      display: flex;
      flex-direction: column;
      gap: 32px;
      align-items: center;
    }
    .gh-readme {
      width: 100%;
      max-width: 896px;
      border-radius: 12px;
      padding: 20px;
    }
    .gh-dark {
      background: #0d1117;
      border: 1px solid #30363d;
      color: #e6edf3;
    }
    .gh-light {
      background: #ffffff;
      border: 1px solid #d0d7de;
      color: #1f2328;
    }
    .gh-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      margin-bottom: 16px;
      opacity: 0.85;
    }
    .badge {
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid currentColor;
      opacity: 0.7;
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .row-2, .row-4 {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1.5%;
    }
    a { display: block; }
  </style>
</head>
<body>
  <div class="toolbar">
    <strong>GitHub Profile README Preview (@${config.username})</strong>
    <div class="tabs">
      <a href="/?mode=dark" class="${viewMode === 'dark' ? 'active' : ''}">Dark</a>
      <a href="/?mode=light" class="${viewMode === 'light' ? 'active' : ''}">Light</a>
      <a href="/?mode=both" class="${viewMode === 'both' ? 'active' : ''}">Dark + Light</a>
    </div>
  </div>
  <div class="canvas">
    ${showDark ? renderStackHtml('dark', config) : ''}
    ${showLight ? renderStackHtml('light', config) : ''}
  </div>
</body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://localhost:${PORT}`);
    if (url.pathname.startsWith('/cards/')) {
      const fileName = path.basename(url.pathname);
      const filePath = path.join(CARDS_DIR, fileName);
      const content = await fs.readFile(filePath);
      res.writeHead(200, {
        'Content-Type': 'image/svg+xml; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(content);
      return;
    }

    const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
    const mode = ['dark', 'light', 'both'].includes(url.searchParams.get('mode'))
      ? url.searchParams.get('mode')
      : 'both';
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(buildHtml(config, mode));
  } catch (err) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Not found: ${err.message}`);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Profile README preview running at http://localhost:${PORT}`);
});
