import fs from 'fs';
import path from 'path';

export function generateDashboard(posts, outDir) {
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  // 1. JSON Export
  const jsonPath = path.join(outDir, 'scouted_threads.json');
  fs.writeFileSync(jsonPath, JSON.stringify(posts, null, 2), 'utf-8');

  // 2. Markdown Export
  const mdLines = [
    `# ⛵ UpWind Threads Scouting Report`,
    `Generated on: ${new Date().toLocaleString('vi-VN')}`,
    `Total Scouted Posts: ${posts.length}`,
    '',
    '---',
    ''
  ];

  for (let i = 0; i < posts.length; i++) {
    const p = posts[i];
    mdLines.push(`## #${i + 1} | @${p.author} • [Link](${p.url})`);
    mdLines.push(`**Metrics:** ❤️ ${p.likes.toLocaleString()} likes | 💬 ${p.replies.toLocaleString()} replies | 🔁 ${p.reposts.toLocaleString()} reposts | ⚡ Score: ${p.engagementScore.toLocaleString()}`);
    mdLines.push(`**Topic:** \`${p.topic}\` | **Syndrome:** \`${p.repurpose.syndrome}\``);
    mdLines.push('');
    mdLines.push('> **Original Student Post:**');
    mdLines.push('> ' + p.content.replace(/\n/g, '\n> '));
    mdLines.push('');
    mdLines.push('### 🚀 UpWind Hook (Part 1/2):');
    mdLines.push('```text');
    mdLines.push(p.repurpose.hookPost);
    mdLines.push('```');
    mdLines.push('');
    mdLines.push('### 💡 UpWind Solution (Part 2/2):');
    mdLines.push('```text');
    mdLines.push(p.repurpose.solutionPost);
    mdLines.push('```');
    mdLines.push('');
    mdLines.push('---');
    mdLines.push('');
  }

  const mdPath = path.join(outDir, 'scouted_threads.md');
  fs.writeFileSync(mdPath, mdLines.join('\n'), 'utf-8');

  // 3. HTML Dashboard
  const htmlPath = path.join(outDir, 'scouted_threads.html');
  const htmlContent = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>UpWind · Viral Threads Scout Dashboard</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Newsreader:ital,wght@0,600;1,400&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary: #12284c;
      --primary-light: #eef4fb;
      --accent: #2e69ff;
      --accent-soft: #e8f0fe;
      --text: #1a1a1a;
      --muted: #666666;
      --border: #e2e8f0;
      --card-bg: #ffffff;
      --bg: #f8fafc;
      --tag-bg: #f1f5f9;
      --success: #16a34a;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      padding: 32px 20px 80px;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 28px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--border);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand h1 {
      font-size: 24px;
      font-weight: 700;
      color: var(--primary);
      letter-spacing: -0.02em;
    }
    .brand span {
      background: var(--primary-light);
      color: var(--accent);
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
    }
    .stats-badge {
      font-size: 14px;
      color: var(--muted);
      font-weight: 500;
    }
    .filters {
      display: flex;
      gap: 8px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }
    .filter-btn {
      background: var(--card-bg);
      border: 1px solid var(--border);
      padding: 8px 16px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .filter-btn:hover, .filter-btn.active {
      background: var(--primary);
      color: #fff;
      border-color: var(--primary);
    }
    .grid {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .item-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 24px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.03);
      display: grid;
      grid-template-columns: 1fr 1.25fr;
      gap: 28px;
    }
    @media (max-width: 860px) {
      .item-card { grid-template-columns: 1fr; }
    }
    .student-side {
      background: #fafaf9;
      border: 1px solid #e7e5e4;
      border-radius: 14px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .post-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .author-info {
      font-weight: 700;
      font-size: 15px;
      color: #0f172a;
    }
    .topic-pill {
      font-size: 12px;
      font-weight: 600;
      color: #0284c7;
      background: #e0f2fe;
      padding: 3px 8px;
      border-radius: 6px;
    }
    .student-text {
      font-size: 15px;
      color: #334155;
      line-height: 1.6;
      white-space: pre-wrap;
      margin-bottom: 16px;
      flex: 1;
    }
    .metrics-bar {
      display: flex;
      align-items: center;
      gap: 14px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
      font-size: 13px;
      color: #64748b;
      font-weight: 600;
    }
    .metric-item {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .upwind-side {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .syndrome-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 700;
      color: #0369a1;
      background: #e0f2fe;
      padding: 6px 12px;
      border-radius: 8px;
      width: fit-content;
    }
    .content-box {
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px;
      position: relative;
    }
    .box-title {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--muted);
      margin-bottom: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .box-text {
      font-size: 14px;
      color: #1e293b;
      white-space: pre-wrap;
      line-height: 1.55;
    }
    .copy-btn {
      background: var(--tag-bg);
      border: 1px solid var(--border);
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s;
    }
    .copy-btn:hover {
      background: var(--accent);
      color: #ffffff;
      border-color: var(--accent);
    }
    .card-actions {
      display: flex;
      gap: 10px;
      margin-top: 4px;
    }
    .threads-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 600;
      color: var(--accent);
      text-decoration: none;
    }
    .threads-link:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="brand">
        <svg width="28" height="28" viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="46" stroke="#12284c" stroke-width="6"/>
          <path d="M50 24 L50 60 L24 60 Z" fill="#12284c"/>
          <line x1="50" y1="20" x2="50" y2="70" stroke="#12284c" stroke-width="6" stroke-linecap="round"/>
          <path d="M28 70 Q50 78 72 70" stroke="#12284c" stroke-width="6" stroke-linecap="round"/>
        </svg>
        <h1>UpWind Scout Engine</h1>
        <span>Viral Threads Discovery</span>
      </div>
      <div class="stats-badge">
        Found <strong>${posts.length}</strong> top candidates • Updated: ${new Date().toLocaleTimeString('vi-VN')}
      </div>
    </header>

    <div class="grid">
      ${posts.map((p, idx) => `
        <div class="item-card" data-category="${p.repurpose.category}">
          <!-- Left: Original Student Thread -->
          <div class="student-side">
            <div>
              <div class="post-header">
                <span class="author-info">@${p.author}</span>
                <span class="topic-pill">${p.topic}</span>
              </div>
              <div class="student-text">${escapeHtml(p.content)}</div>
            </div>
            <div class="metrics-bar">
              <span class="metric-item">❤️ ${p.likes.toLocaleString()}</span>
              <span class="metric-item">💬 ${p.replies.toLocaleString()}</span>
              <span class="metric-item">🔁 ${p.reposts.toLocaleString()}</span>
              <a href="${p.url}" target="_blank" class="threads-link" style="margin-left:auto;">Mở trên Threads ↗</a>
            </div>
          </div>

          <!-- Right: UpWind Angles & Copy -->
          <div class="upwind-side">
            <div class="syndrome-tag">
              🧠 ${p.repurpose.syndrome}
            </div>

            <!-- Hook Post 1/2 -->
            <div class="content-box">
              <div class="box-title">
                <span>Hook Quote (Post 1/2)</span>
                <button class="copy-btn" onclick="copyText('hook-${idx}')">Sao chép</button>
              </div>
              <div class="box-text" id="hook-${idx}">${escapeHtml(p.repurpose.hookPost)}</div>
            </div>

            <!-- Solution Post 2/2 -->
            <div class="content-box">
              <div class="box-title">
                <span>Solution & Framework (Post 2/2)</span>
                <button class="copy-btn" onclick="copyText('sol-${idx}')">Sao chép</button>
              </div>
              <div class="box-text" id="sol-${idx}">${escapeHtml(p.repurpose.solutionPost)}</div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  </div>

  <script>
    function copyText(id) {
      const text = document.getElementById(id).innerText;
      navigator.clipboard.writeText(text).then(() => {
        alert('Đã sao chép nội dung vào clipboard!');
      });
    }
  </script>
</body>
</html>`;

  fs.writeFileSync(htmlPath, htmlContent, 'utf-8');
  return { jsonPath, mdPath, htmlPath };
}

function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
