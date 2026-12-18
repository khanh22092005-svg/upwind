/**
 * Parses raw strings from Threads UI into structured metrics and text.
 */

export function parseMetric(str) {
  if (!str) return 0;
  const clean = str.trim().toUpperCase();
  if (clean.endsWith('K')) {
    const num = parseFloat(clean.slice(0, -1));
    return isNaN(num) ? 0 : Math.round(num * 1000);
  }
  if (clean.endsWith('M')) {
    const num = parseFloat(clean.slice(0, -1));
    return isNaN(num) ? 0 : Math.round(num * 1000000);
  }
  const num = parseInt(clean.replace(/,/g, ''), 10);
  return isNaN(num) ? 0 : num;
}

export function parseThreadContainer(rawLines, url, author) {
  // Strip common noisy UI strings
  const UI_KEYWORDS = new Set([
    'Translate', 'Xem bản dịch', 'Follow', 'Theo dõi',
    'Like', 'Thích', 'Reply', 'Trả lời', 'Repost', 'Đăng lại', 'Share', 'Chia sẻ'
  ]);

  const cleaned = rawLines
    .map(l => l.trim())
    .filter(l => l.length > 0 && !UI_KEYWORDS.has(l));

  if (cleaned.length === 0) return null;

  // Bottom items are typically numbers for likes, replies, reposts, shares
  let likes = 0;
  let replies = 0;
  let reposts = 0;
  let shares = 0;

  const metricCandidateIndices = [];
  for (let i = cleaned.length - 1; i >= Math.max(0, cleaned.length - 6); i--) {
    const val = cleaned[i];
    if (/^(\d+(\.\d+)?[KM]?)$/i.test(val)) {
      metricCandidateIndices.unshift(i);
    }
  }

  if (metricCandidateIndices.length >= 1) {
    const metricsFound = metricCandidateIndices.map(idx => parseMetric(cleaned[idx]));
    if (metricsFound.length === 4) {
      [likes, replies, reposts, shares] = metricsFound;
    } else if (metricsFound.length === 3) {
      [likes, replies, reposts] = metricsFound;
    } else if (metricsFound.length === 2) {
      [likes, replies] = metricsFound;
    } else if (metricsFound.length === 1) {
      likes = metricsFound[0];
    }
  }

  // Text content is between header (author/date/topic) and metrics
  const nonMetricLines = cleaned.filter((_, idx) => !metricCandidateIndices.includes(idx));

  // Determine topic and post body
  let topic = '';
  let date = '';
  const bodyLines = [];

  for (const line of nonMetricLines) {
    // If line matches author, skip
    if (line.toLowerCase() === author.toLowerCase()) continue;

    // Check if line looks like date or relative time (e.g. 14h, 2d, 12/31/25, etc.)
    if (/^(\d{1,2}[hdwm]|\d{1,2}\/\d{1,2}\/\d{2,4})$/i.test(line)) {
      date = line;
      continue;
    }

    // Check if line looks like a topic/badge
    if (!topic && line.length < 30 && (line.includes('Study') || line.includes('IELTS') || line.includes('học') || line.includes('văn') || line.includes('tiếng Anh'))) {
      topic = line;
      continue;
    }

    bodyLines.push(line);
  }

  const content = bodyLines.join('\n').trim();
  if (!content) return null;

  // Calculate Engagement Score
  // Reposts and replies are higher intent engagement on Threads
  const engagementScore = likes + (replies * 3) + (reposts * 4) + (shares * 2);

  return {
    author,
    topic: topic || 'Study Threads',
    date: date || 'Recent',
    content,
    likes,
    replies,
    reposts,
    shares,
    engagementScore,
    url
  };
}
