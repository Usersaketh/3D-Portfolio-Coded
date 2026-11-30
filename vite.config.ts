import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

interface DiskEntryNode {
  name: string;
  path: string;
  url: string;
  type: 'folder' | 'file';
  ext?: string;
  sizeBytes?: number;
  modifiedAt?: string;
  children?: DiskEntryNode[];
}

function scanPublicDirectory(
  absDir: string,
  urlPrefix: string,
  virtualPrefix: string,
): DiskEntryNode[] {
  if (!fs.existsSync(absDir)) return [];
  const entries = fs.readdirSync(absDir, {withFileTypes: true});
  entries.sort((a, b) => {
    if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
  return entries
    .filter((entry) => !entry.name.startsWith('.'))
    .map((entry): DiskEntryNode => {
      const fullPath = path.join(absDir, entry.name);
      const nextUrl = `${urlPrefix}/${entry.name}`;
      const nextVirtual = `${virtualPrefix}/${entry.name}`;
      if (entry.isDirectory()) {
        return {
          name: entry.name,
          path: nextVirtual,
          url: nextUrl,
          type: 'folder',
          children: scanPublicDirectory(fullPath, nextUrl, nextVirtual),
        };
      }
      const stat = fs.statSync(fullPath);
      const ext = path.extname(entry.name).replace(/^\./, '').toLowerCase();
      return {
        name: entry.name,
        path: nextVirtual,
        url: nextUrl,
        type: 'file',
        ext,
        sizeBytes: stat.size,
        modifiedAt: stat.mtime.toISOString(),
      };
    });
}

function workspaceFilesPlugin() {
  const virtualId = 'virtual:workspace-files';
  const resolvedId = '\0' + virtualId;
  return {
    name: 'workspace-files-index',
    resolveId(id: string) {
      if (id === virtualId) return resolvedId;
    },
    load(id: string) {
      if (id !== resolvedId) return;
      const docsDir = path.resolve(__dirname, 'public/documents');
      const assetsDir = path.resolve(__dirname, 'public/assets');
      const tree = [
        {
          name: 'Documents',
          path: 'Documents',
          url: '/documents',
          type: 'folder',
          children: scanPublicDirectory(docsDir, '/documents', 'Documents'),
        },
        {
          name: 'Assets',
          path: 'Assets',
          url: '/assets',
          type: 'folder',
          children: scanPublicDirectory(assetsDir, '/assets', 'Assets'),
        },
      ];
      return `export const WORKSPACE_DISK_FILES = ${JSON.stringify(tree)};`;
    },
  };
}

function webBrowseProxyPlugin() {
  return {
    name: 'workspace-web-browse-proxy',
    configureServer(server: {
      middlewares: {
        use: (
          route: string,
          handler: (req: any, res: any) => Promise<void> | void,
        ) => void;
      };
    }) {
      server.middlewares.use('/api/browse', async (req: any, res: any) => {
        try {
          const parsedReq = new URL(req.url || '/', 'http://localhost');
          const rawTarget = parsedReq.searchParams.get('url')?.trim() || '';
          if (!rawTarget) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end('<p style="font-family:sans-serif;padding:24px;">Missing url query parameter.</p>');
            return;
          }
          const targetUrl = new URL(rawTarget);
          if (targetUrl.protocol !== 'http:' && targetUrl.protocol !== 'https:') {
            res.statusCode = 400;
            res.end('Unsupported URL scheme');
            return;
          }

          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 10000);
          const upstream = await fetch(targetUrl.toString(), {
            signal: controller.signal,
            redirect: 'follow',
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
              Accept:
                'text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.5',
            },
          });
          clearTimeout(timeoutId);

          const finalUrl = upstream.url || targetUrl.toString();
          const ctype = upstream.headers.get('content-type') || 'text/html; charset=utf-8';
          res.statusCode = upstream.status;
          res.setHeader('Content-Type', ctype);

          if (ctype.includes('text/html')) {
            let html = await upstream.text();
            const originBase = finalUrl.replace(/"/g, '&quot;');
            const baseTag = `<base href="${originBase}" target="_self" />`;
            if (/<head[^>]*>/i.test(html)) {
              html = html.replace(/<head([^>]*)>/i, `<head$1>${baseTag}`);
            } else {
              html = `${baseTag}${html}`;
            }
            res.end(html);
            return;
          }

          const buf = Buffer.from(await upstream.arrayBuffer());
          res.end(buf);
        } catch (err: any) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          const msg = String(err?.message || 'Network error fetching site');
          res.end(
            `<div style="font-family:system-ui,sans-serif;padding:28px;max-width:520px;margin:40px auto;border:1px solid #e2e8f0;border-radius:12px;">
              <h2 style="margin:0 0 8px;font-size:18px;color:#0f172a;">Unable to reach remote host</h2>
              <p style="margin:0;font-size:13px;color:#475569;line-height:1.5;">${msg.replace(/</g, '&lt;')}</p>
            </div>`,
          );
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      workspaceFilesPlugin(),
      webBrowseProxyPlugin(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
