import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface MalScrapedEntry {
  malId: number;
  title: string;
  url: string;
  poster: string;
  score: string;
  year: number;
  character: string;
  characterImage: string;
  genres: string[];
  studio: string;
}

const MAL_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

const pageCache = new Map<number, { ts: number; items: MalScrapedEntry[] }>();
const CACHE_TTL_MS = 1000 * 60 * 30;

function decodeHtml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

function toFullPosterUrl(thumbUrl: string): string {
  if (!thumbUrl) return '';
  let clean = thumbUrl.split('?')[0];
  clean = clean.replace(/\/r\/\d+x\d+\//, '/');
  if (!clean.endsWith('l.jpg') && clean.endsWith('.jpg')) {
    clean = clean.replace(/\.jpg$/, 'l.jpg');
  }
  return clean;
}

function toFullCharUrl(thumbUrl: string): string {
  if (!thumbUrl) return '';
  let clean = thumbUrl.split('?')[0];
  clean = clean.replace(/\/r\/\d+x\d+\//, '/');
  return clean;
}

function isPlaceholderImage(url: string): boolean {
  return (
    !url ||
    url.includes('questionmark') ||
    url.includes('qm_50') ||
    url.includes('na_series')
  );
}

interface RawRow {
  malId: number;
  title: string;
  url: string;
  poster: string;
  score: string;
  year: number;
}

function parseTopAnimeRows(html: string): RawRow[] {
  const rows: RawRow[] = [];
  const rowRegex = /<tr class="ranking-list">([\s\S]*?)<\/tr>/g;
  let match: RegExpExecArray | null;

  while ((match = rowRegex.exec(html)) !== null) {
    const block = match[1];
    const titleMatch =
      block.match(
        /<h3[^>]*anime_ranking_h3[^>]*>\s*<a[^>]+href="(https:\/\/myanimelist\.net\/anime\/(\d+)\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/
      ) ||
      block.match(
        /href="(https:\/\/myanimelist\.net\/anime\/(\d+)\/[^"]*)"[^>]*>([^<\n][^<]+)<\/a>/
      );

    if (!titleMatch) continue;

    const url = titleMatch[1];
    const malId = Number(titleMatch[2]);
    const title = decodeHtml(titleMatch[3].replace(/<[^>]+>/g, ''));

    const imgMatch = block.match(/data-src="([^"]+images\/anime[^"]+)"/);
    const poster = imgMatch ? toFullPosterUrl(imgMatch[1]) : '';

    const scoreMatch = block.match(/class="text on score-label[^"]*">([\d.]+)</);
    const score = scoreMatch ? scoreMatch[1] : '8.00';

    const infoMatch = block.match(/<div class="information[^"]*">([\s\S]*?)<\/div>/);
    let year = 2015;
    if (infoMatch) {
      const ym = infoMatch[1].match(/\b(19\d\d|20\d\d)\b/);
      if (ym) year = Number(ym[1]);
    }

    if (malId && title && poster) {
      rows.push({ malId, title, url, poster, score, year });
    }
  }
  return rows;
}

async function fetchAnimeDetail(row: RawRow): Promise<MalScrapedEntry | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(row.url, { headers: MAL_HEADERS, signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const html = await res.text();

    // Extract characters block and pick first Main character with a real non-placeholder image
    const charMatches = Array.from(
      html.matchAll(
        /<div class="picSurround">[\s\S]{0,450}?data-src="([^"]*images\/characters[^"]+)"[\s\S]{0,650}?<h3 class="h3_characters_voice_actors">\s*<a[^>]+href="https:\/\/myanimelist\.net\/character\/\d+\/[^"]*"[^>]*>([\s\S]*?)<\/a>\s*<\/h3>[\s\S]{0,200}?<small>(Main|Supporting)<\/small>/g
      )
    );

    let chosenName = '';
    let chosenImg = '';

    for (const cm of charMatches) {
      const candidateImg = toFullCharUrl(cm[1]);
      const candidateName = decodeHtml(cm[2].replace(/<[^>]+>/g, ''));
      if (!isPlaceholderImage(candidateImg) && candidateName && candidateName.length > 1) {
        chosenImg = candidateImg;
        chosenName = candidateName;
        if (cm[3] === 'Main') break;
      }
    }

    if (!chosenImg || !chosenName) {
      return null;
    }

    // Format "Last, First" -> "First Last" when unambiguous
    if (chosenName.includes(',')) {
      const parts = chosenName.split(',').map((p) => p.trim()).filter(Boolean);
      if (parts.length === 2) {
        chosenName = `${parts[1]} ${parts[0]}`;
      }
    }

    // Extract genres
    const genres: string[] = [];
    const genreRegex = /<span itemprop="genre" style="display: none">([^<]+)<\/span>/g;
    let gm: RegExpExecArray | null;
    while ((gm = genreRegex.exec(html)) !== null) {
      genres.push(decodeHtml(gm[1]));
    }

    // Extract studio
    const studioMatch = html.match(
      /Studios:<\/span>\s*<a href="https:\/\/myanimelist\.net\/anime\/producer\/\d+\/[^"]*"[^>]*>([^<]+)<\/a>/
    );
    const studio = studioMatch ? decodeHtml(studioMatch[1]) : 'Animation Studio';

    return {
      malId: row.malId,
      title: row.title,
      url: row.url,
      poster: row.poster,
      score: row.score,
      year: row.year,
      character: chosenName,
      characterImage: chosenImg,
      genres,
      studio,
    };
  } catch {
    return null;
  }
}

const searchCache = new Map<string, { ts: number; items: MalScrapedEntry[] }>();

function parseSearchRows(html: string): RawRow[] {
  const rows: RawRow[] = [];
  const blocks = html.split(/<tr[^>]*>/).filter((t) => t.includes('hoverinfo_trigger fw-b fl-l'));

  for (const block of blocks) {
    if (rows.length >= 10) break;
    const titleMatch = block.match(
      /<a[\s\S]*?class="hoverinfo_trigger fw-b fl-l"[\s\S]*?href="(https:\/\/myanimelist\.net\/anime\/(\d+)\/[^"]*)"[\s\S]*?>([\s\S]*?)<\/a>/
    );
    if (!titleMatch) continue;

    const url = titleMatch[1];
    const malId = Number(titleMatch[2]);
    const title = decodeHtml(titleMatch[3].replace(/<[^>]+>/g, ''));

    const imgMatch = block.match(/data-src="([^"]+images\/anime[^"]+)"/);
    const poster = imgMatch ? toFullPosterUrl(imgMatch[1]) : '';

    const tdNums = Array.from(
      block.matchAll(/<td class="borderClass ac bgColor[01]"[^>]*>\s*([\d.]+|N\/A)\s*<\/td>/g)
    ).map((m) => m[1]);
    const score = tdNums.find((val) => /^\d+\.\d+$/.test(val)) || '8.00';

    if (malId && title && poster) {
      rows.push({ malId, title, url, poster, score, year: 2015 });
    }
  }
  return rows;
}

async function fetchAnimeDetailWithMeta(row: RawRow): Promise<MalScrapedEntry | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(row.url, { headers: MAL_HEADERS, signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const html = await res.text();

    const charMatches = Array.from(
      html.matchAll(
        /<div class="picSurround">[\s\S]{0,450}?data-src="([^"]*images\/characters[^"]+)"[\s\S]{0,650}?<h3 class="h3_characters_voice_actors">\s*<a[^>]+href="https:\/\/myanimelist\.net\/character\/\d+\/[^"]*"[^>]*>([\s\S]*?)<\/a>\s*<\/h3>[\s\S]{0,200}?<small>(Main|Supporting)<\/small>/g
      )
    );

    let chosenName = '';
    let chosenImg = '';

    for (const cm of charMatches) {
      const candidateImg = toFullCharUrl(cm[1]);
      const candidateName = decodeHtml(cm[2].replace(/<[^>]+>/g, ''));
      if (!isPlaceholderImage(candidateImg) && candidateName && candidateName.length > 1) {
        chosenImg = candidateImg;
        chosenName = candidateName;
        if (cm[3] === 'Main') break;
      }
    }

    if (!chosenImg || !chosenName) {
      return null;
    }

    if (chosenName.includes(',')) {
      const parts = chosenName.split(',').map((p) => p.trim()).filter(Boolean);
      if (parts.length === 2) {
        chosenName = `${parts[1]} ${parts[0]}`;
      }
    }

    const genres: string[] = [];
    const genreRegex = /<span itemprop="genre" style="display: none">([^<]+)<\/span>/g;
    let gm: RegExpExecArray | null;
    while ((gm = genreRegex.exec(html)) !== null) {
      genres.push(decodeHtml(gm[1]));
    }

    const studioMatch = html.match(
      /Studios:<\/span>\s*<a href="https:\/\/myanimelist\.net\/anime\/producer\/\d+\/[^"]*"[^>]*>([^<]+)<\/a>/
    );
    const studio = studioMatch ? decodeHtml(studioMatch[1]) : 'Animation Studio';

    let year = row.year;
    const airedMatch = html.match(/Aired:<\/span>[\s\S]{0,160}?\b(19\d\d|20\d\d)\b/);
    if (airedMatch) {
      year = Number(airedMatch[1]);
    }

    let score = row.score;
    const scoreMeta = html.match(/itemprop="ratingValue"[^>]*>([\d.]+)</);
    if (scoreMeta) {
      score = scoreMeta[1];
    }

    return {
      malId: row.malId,
      title: row.title,
      url: row.url,
      poster: row.poster,
      score,
      year,
      character: chosenName,
      characterImage: chosenImg,
      genres,
      studio,
    };
  } catch {
    return null;
  }
}

async function searchMalAnime(query: string): Promise<MalScrapedEntry[]> {
  const key = query.trim().toLowerCase();
  const cached = searchCache.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.items;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  const res = await fetch(
    `https://myanimelist.net/anime.php?q=${encodeURIComponent(query.trim())}&cat=anime`,
    {
      headers: MAL_HEADERS,
      signal: controller.signal,
    }
  );
  clearTimeout(timer);

  if (!res.ok) {
    throw new Error(`MyAnimeList search responded with ${res.status}`);
  }

  const html = await res.text();
  const rows = parseSearchRows(html);

  const settled = await Promise.all(rows.map((r) => fetchAnimeDetailWithMeta(r)));
  const items = settled.filter((item): item is MalScrapedEntry => item !== null);
  searchCache.set(key, { ts: Date.now(), items });
  return items;
}

async function fetchMalPage(offset: number): Promise<MalScrapedEntry[]> {
  const cached = pageCache.get(offset);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.items;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  const res = await fetch(`https://myanimelist.net/topanime.php?limit=${offset}`, {
    headers: MAL_HEADERS,
    signal: controller.signal,
  });
  clearTimeout(timer);

  if (!res.ok) {
    throw new Error(`MyAnimeList responded with ${res.status}`);
  }

  const html = await res.text();
  const rows = parseTopAnimeRows(html);

  const enriched: MalScrapedEntry[] = [];
  const batchSize = 8;
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize);
    const settled = await Promise.all(batch.map((r) => fetchAnimeDetail(r)));
    for (const item of settled) {
      if (item) enriched.push(item);
    }
  }

  pageCache.set(offset, { ts: Date.now(), items: enriched });
  return enriched;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.get('/api/mal/topanime', async (req, res) => {
    const rawOffset = Number(req.query.offset ?? 0);
    const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.floor(rawOffset / 50) * 50 : 0;

    try {
      const items = await fetchMalPage(offset);
      res.json({
        offset,
        nextOffset: offset + 50,
        items,
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to reach MyAnimeList',
        offset,
        items: [],
      });
    }
  });

  app.get('/api/mal/search', async (req, res) => {
    const rawQ = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (rawQ.length < 2) {
      res.json({ query: rawQ, items: [] });
      return;
    }

    try {
      const items = await searchMalAnime(rawQ.slice(0, 80));
      res.json({ query: rawQ, items });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to search MyAnimeList',
        query: rawQ,
        items: [],
      });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Anime World server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
