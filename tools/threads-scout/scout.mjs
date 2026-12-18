import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from '../social-content/node_modules/playwright/index.mjs';
import { parseThreadContainer } from './lib/parser.mjs';
import { diagnoseAndRepurpose } from './lib/repurposer.mjs';
import { generateDashboard } from './lib/dashboard.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Default high-value search queries for study pain points
const DEFAULT_QUERIES = [
  'học tiếng anh',
  'tự học ielts',
  'Study Threads',
  'mất gốc tiếng anh'
];

async function launchBrowser() {
  return await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
}

/**
 * Scout a single Threads query and return parsed posts
 */
async function scoutQuery(page, query, scrolls = 3) {
  console.log(`\n🔍 Scouting Threads for: "${query}"...`);
  const url = `https://www.threads.com/search?q=${encodeURIComponent(query)}&serp_type=default`;
  
  await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(2000);

  // Scroll to load dynamic infinite scroll
  for (let s = 1; s <= scrolls; s++) {
    await page.evaluate(() => window.scrollBy(0, 1400));
    await page.waitForTimeout(1800);
  }

  const rawItems = await page.evaluate(() => {
    const containers = Array.from(document.querySelectorAll('div[data-pressable-container="true"]'));
    const results = [];

    for (const container of containers) {
      const postAnchor = container.querySelector('a[href*="/post/"]');
      if (!postAnchor) continue;
      const postUrl = postAnchor.href;

      const authorMatch = postUrl.match(/@([^/]+)/);
      const author = authorMatch ? authorMatch[1] : 'unknown';

      const fullText = container.innerText || '';
      const lines = fullText.split('\n').map(l => l.trim()).filter(Boolean);

      results.push({
        url: postUrl,
        author,
        lines
      });
    }
    return results;
  });

  console.log(`  ↳ Collected ${rawItems.length} candidate containers.`);
  const parsedPosts = [];

  for (const item of rawItems) {
    const parsed = parseThreadContainer(item.lines, item.url, item.author);
    if (parsed && parsed.content.length >= 25) {
      parsedPosts.push(parsed);
    }
  }

  return parsedPosts;
}

/**
 * Fetch and parse a single thread URL directly
 */
async function scoutSingleUrl(page, threadUrl) {
  console.log(`\n🔍 Scouting specific URL: ${threadUrl}`);
  await page.goto(threadUrl, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
  await page.waitForTimeout(2000);

  const rawItem = await page.evaluate(() => {
    const authorMatch = window.location.href.match(/@([^/]+)/);
    const author = authorMatch ? authorMatch[1] : 'unknown';

    const container = document.querySelector('div[data-pressable-container="true"]') || document.body;
    const fullText = container.innerText || '';
    const lines = fullText.split('\n').map(l => l.trim()).filter(Boolean);

    return {
      url: window.location.href,
      author,
      lines
    };
  });

  const parsed = parseThreadContainer(rawItem.lines, rawItem.url, rawItem.author);
  if (!parsed) {
    throw new Error('Could not parse thread content from URL.');
  }
  return [parsed];
}

async function main() {
  const args = process.argv.slice(2);
  let targetUrl = null;
  let customQuery = null;
  let minLikes = 50;
  let minEngagement = 100;
  let scrolls = 3;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--url' && args[i + 1]) targetUrl = args[++i];
    if (args[i] === '--query' && args[i + 1]) customQuery = args[++i];
    if (args[i] === '--min-likes' && args[i + 1]) minLikes = parseInt(args[++i], 10);
    if (args[i] === '--min-engagement' && args[i + 1]) minEngagement = parseInt(args[++i], 10);
    if (args[i] === '--scrolls' && args[i + 1]) scrolls = parseInt(args[++i], 10);
  }

  console.log('==================================================');
  console.log('⛵ UpWind Threads Scouting & Repurposing Engine');
  console.log('==================================================');

  const browser = await launchBrowser();
  const page = await browser.newPage({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });

  const allScouted = [];
  const seenUrls = new Set();

  try {
    if (targetUrl) {
      const single = await scoutSingleUrl(page, targetUrl);
      allScouted.push(...single);
    } else {
      const queries = customQuery ? [customQuery] : DEFAULT_QUERIES;
      for (const q of queries) {
        const posts = await scoutQuery(page, q, scrolls);
        for (const p of posts) {
          if (!seenUrls.has(p.url)) {
            seenUrls.add(p.url);
            allScouted.push(p);
          }
        }
      }
    }
  } catch (err) {
    console.error('Scouting error:', err.message);
  } finally {
    await browser.close();
  }

  // Filter and sort by engagement
  const filtered = targetUrl 
    ? allScouted 
    : allScouted.filter(p => p.likes >= minLikes || p.engagementScore >= minEngagement);

  filtered.sort((a, b) => b.engagementScore - a.engagementScore);

  console.log(`\n✨ Filtered down to ${filtered.length} high-performing posts (sorted by engagement score).`);

  // Repurpose each post
  const finalResults = filtered.map(post => {
    const repurpose = diagnoseAndRepurpose(post);
    return {
      ...post,
      repurpose
    };
  });

  // Generate output files
  const outDir = path.resolve(__dirname, '../../out/threads-scout');
  const files = generateDashboard(finalResults, outDir);

  console.log('\n🎉 Scouting & Repurposing Complete!');
  console.log(`📁 HTML Dashboard : ${files.htmlPath}`);
  console.log(`📝 Markdown Report : ${files.mdPath}`);
  console.log(`💾 JSON Data       : ${files.jsonPath}`);
  console.log('\nTop 3 Viral Threads Scouted:');
  for (let i = 0; i < Math.min(finalResults.length, 3); i++) {
    const item = finalResults[i];
    console.log(`\n[#${i + 1}] @${item.author} (${item.likes.toLocaleString()} likes, ${item.reposts.toLocaleString()} reposts)`);
    console.log(`    Pain point: "${item.content.replace(/\n+/g, ' ').slice(0, 90)}..."`);
    console.log(`    Angle     : ${item.repurpose.syndrome}`);
  }
  console.log('\n==================================================');
}

main().catch(console.error);
