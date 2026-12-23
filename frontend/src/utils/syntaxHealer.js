/* ============================================================================
   Heisenbug Syntax Highlighter, Markdown & HTML Exporters, and Raw OCR Healer
   Supports C, C++, Java, Python, JavaScript, TypeScript, and SQL.
   ============================================================================ */

import { healCodeWithRules, generateFlashcards } from './offlineEngine.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const KEYWORD_SETS = {
  common: [
    'int', 'void', 'char', 'float', 'double', 'long', 'short', 'bool', 'boolean', 'byte',
    'return', 'for', 'while', 'do', 'if', 'elif', 'else', 'switch', 'case', 'default', 'break', 'continue',
    'class', 'extends', 'implements', 'interface', 'abstract', 'public', 'private', 'protected',
    'static', 'final', 'const', 'let', 'var', 'function', 'async', 'await', 'new', 'delete',
    'def', 'struct', 'enum', 'typedef', 'union', 'sizeof', 'explicit', 'virtual', 'override',
    'nullptr', 'NULL', 'null', 'undefined', 'true', 'false', 'True', 'False', 'None',
    'using', 'namespace', 'template', 'typename', 'import', 'from', 'export', 'as', 'in', 'is', 'not', 'and', 'or',
    'try', 'catch', 'except', 'finally', 'throw', 'throws', 'raise', 'with', 'pass', 'yield', 'lambda', 'self', 'this', 'super',
    'type', 'readonly', 'keyof', 'typeof', 'instanceof', 'of',
  ],
  sql: [
    'SELECT', 'FROM', 'WHERE', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS', 'OUTER', 'JOIN', 'ON',
    'GROUP', 'BY', 'ORDER', 'HAVING', 'LIMIT', 'OFFSET', 'DISTINCT', 'AS', 'AND', 'OR', 'NOT',
    'IN', 'IS', 'NULL', 'LIKE', 'ILIKE', 'BETWEEN', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
    'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'DROP', 'ALTER',
    'UNION', 'ALL', 'EXISTS', 'ASC', 'DESC', 'WITH', 'OVER', 'PARTITION',
  ],
};

const TYPE_TOKENS = [
  'Shape', 'Circle', 'Node', 'ListNode', 'TreeNode', 'String', 'string', 'System', 'Scanner',
  'ArrayList', 'HashMap', 'HashSet', 'List', 'Map', 'Set', 'Object', 'Integer', 'Double',
  'Promise', 'Array', 'JSON', 'Math', 'console', 'document', 'window', 'Error',
  'std', 'vector', 'unordered_map', 'unordered_set', 'pair', 'queue', 'stack', 'cout', 'cin', 'endl',
  'printf', 'scanf', 'malloc', 'calloc', 'realloc', 'free', 'fopen', 'fclose', 'FILE',
  'main', 'binary_search', 'print', 'len', 'range', 'enumerate', 'append',
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'COALESCE', 'ROW_NUMBER', 'RANK',
];

const KW_REGEX = new RegExp(`\\b(${KEYWORD_SETS.common.join('|')})\\b`, 'g');
const SQL_KW_REGEX = new RegExp(`\\b(${KEYWORD_SETS.sql.join('|')})\\b`, 'gi');
const TYPE_REGEX = new RegExp(`\\b(${TYPE_TOKENS.join('|')})\\b`, 'g');

function detectHighlightFamily(code, language) {
  const lang = String(language || 'auto').toLowerCase();
  if (lang === 'sql') return 'sql';
  if (lang === 'python' || lang === 'py') return 'python';
  if (lang === 'auto') {
    if (/\bSELECT\b[\s\S]{1,120}\bFROM\b/i.test(code)) return 'sql';
    if (/^\s*def\s+\w+\s*\(/m.test(code) && !/[;{}]\s*$/m.test(code)) return 'python';
  }
  return 'clike';
}

/**
 * Rich, safe HTML syntax highlighter for C, C++, Java, Python, JS, TS, and SQL.
 * @param {string} code
 * @param {string} language
 * @returns {string}
 */
export function highlightCode(code, language = 'auto') {
  const raw = String(code ?? '');
  const family = detectHighlightFamily(raw, language);
  let html = escapeHtml(raw);
  const stashed = [];

  const toAlpha = (n) => {
    let s = '';
    let x = n;
    do {
      s = String.fromCharCode(65 + (x % 26)) + s;
      x = Math.floor(x / 26) - 1;
    } while (x >= 0);
    return s;
  };

  const stash = (cls, match) => {
    const key = `\u0000HBTOK_${toAlpha(stashed.length)}\u0000`;
    stashed.push([key, `<span class="${cls}">${match}</span>`]);
    return key;
  };

  // 1. Comments & preprocessor / annotation lines
  if (family === 'sql') {
    html = html.replace(/(\/\*[\s\S]*?\*\/|--[^\n]*)/g, (m) => stash('tok-cmt', m));
  } else if (family === 'python') {
    html = html.replace(/(#[^\n]*)/g, (m) => stash('tok-cmt', m));
    html = html.replace(/(^\s*@[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)/gm, (m) => stash('tok-meta', m));
  } else {
    html = html.replace(/(\/\*[\s\S]*?\*\/|\/\/[^\n]*|#include\s+&lt;[^&]+&gt;|#include\s+&quot;[^&]+&quot;|#(?:define|pragma|ifdef|ifndef|endif)[^\n]*)/g, (m) =>
      m.startsWith('#') ? stash('tok-meta', m) : stash('tok-cmt', m)
    );
    html = html.replace(/(^|[\s(])(@[A-Za-z_]\w*)/gm, (_, lead, ann) => `${lead}${stash('tok-meta', ann)}`);
  }

  // 2. Strings (double, single, backtick template literals)
  html = html.replace(/(&quot;(?:\\.|[^&\n])*?&quot;|'(?:\\.|[^'\n])*?'|`(?:\\.|[^`])*?`)/g, (m) =>
    stash('tok-str', m)
  );

  // 3. Keywords (SQL uses case-insensitive SQL set; others use common multi-lang set)
  if (family === 'sql') {
    html = html.replace(SQL_KW_REGEX, '<span class="tok-kw">$1</span>');
  } else {
    html = html.replace(KW_REGEX, '<span class="tok-kw">$1</span>');
  }

  // 4. Known types, namespaces & built-ins
  html = html.replace(TYPE_REGEX, '<span class="tok-type">$1</span>');

  // 5. Numbers (hex, float, int)
  html = html.replace(/\b(0x[0-9a-fA-F]+|\d+\.\d+|\d+)\b/g, '<span class="tok-num">$1</span>');

  // Restore stashed tokens in reverse order (function replacement avoids $&/$1 pitfalls)
  for (let i = stashed.length - 1; i >= 0; i--) {
    html = html.replace(stashed[i][0], () => stashed[i][1]);
  }
  return html;
}

const LANG_EXT_MAP = {
  Python: 'py',
  Java: 'java',
  'C++': 'cpp',
  C: 'c',
  JavaScript: 'js',
  TypeScript: 'ts',
  SQL: 'sql',
};

/**
 * Legacy-compatible wrapper powered by the full offlineEngine rule pipeline.
 * @param {string} rawText
 * @param {string} language
 */
export function healRawOcrText(rawText, language = 'auto') {
  const result = healCodeWithRules(rawText, { language, autoIndent: true });
  const ext = LANG_EXT_MAP[result.language] || 'txt';
  const flashcards = generateFlashcards(result.healedCode, result.language, result.notes);

  const quiz = flashcards.slice(0, 3).map((fc, idx) => ({
    q: fc.q,
    options: [
      fc.a,
      idx === 0
        ? 'OCR never alters syntax characters when scanning code.'
        : 'It only affects code comments and Markdown formatting.',
      'It forces the runtime to switch programming languages automatically.',
      'It disables compiler warnings across all source files.',
    ],
    answer: 0,
    explain: fc.a,
  }));

  return {
    id: `custom-${Date.now()}`,
    fileName: 'pasted_ocr_snippet.txt',
    fileSize: `${String(rawText || '').length} chars`,
    pages: 1,
    language: result.language,
    badge: 'Free Mode',
    title: `Live Repair — ${result.language} Snippet`,
    topic: 'In-browser automatic syntax repair',
    summary: result.bugs.length
      ? `Found and fixed ${result.bugs.length} likely scan error${result.bugs.length === 1 ? '' : 's'} right in your browser across ${result.stats.fixedLines} line${result.stats.fixedLines === 1 ? '' : 's'}.`
      : 'No common scan errors found — snippet looks clean.',
    duration: '0.02s',
    confidence: `${result.stats.confidence}%`,
    theory: [
      ...result.notes,
      {
        label: 'Handwritten notes?',
        text: 'Switch to API Key Scanner and connect your own free Google Gemini key for messy handwriting, skewed photos, or dense textbook pages.',
      },
    ],
    formulas: [
      ...result.formulas,
      `Defects fixed: ${result.bugs.length}`,
      `Rules triggered: ${result.stats.rulesTriggered}`,
    ],
    codeLabel: `repaired.${ext}`,
    rawOcr: rawText,
    code: result.healedCode,
    bugs: result.bugs,
    quiz,
  };
}

/**
 * Generates clean Markdown study notes export.
 */
export function buildMarkdown(res, opts = { theory: true, code: true, diff: true, quiz: true }) {
  const lines = [
    `# ${res.title}`,
    '',
    `> Source: \`${res.fileName}\` · Language: **${res.language}** · Confidence: **${res.confidence}**`,
    '',
  ];
  if (opts.theory && res.theory?.length) {
    lines.push('## Core Concepts', '');
    res.theory.forEach((t) => lines.push(`- **${t.label}:** ${t.text}`));
    lines.push('');
  }
  if (res.formulas?.length) {
    lines.push('## Quick Reference', '');
    res.formulas.forEach((f) => lines.push(`- \`${f}\``));
    lines.push('');
  }
  if (opts.code && res.code) {
    const langFence = String(res.language || '')
      .toLowerCase()
      .replace('c++', 'cpp')
      .replace('javascript', 'js')
      .replace('typescript', 'ts');
    lines.push('## Verified Code', '', `\`\`\`${langFence}`, res.code, '```', '');
  }
  if (opts.diff && res.bugs?.length) {
    lines.push('## OCR Repair Log', '');
    res.bugs.forEach((b) =>
      lines.push(`- **Line ${b.line} (${b.category}):** \`${b.before}\` → \`${b.after}\` — ${b.reason}`)
    );
    lines.push('');
  }
  if (opts.quiz && res.quiz?.length) {
    lines.push('## Self-Check Review', '');
    res.quiz.forEach((item, i) => lines.push(`${i + 1}. ${item.q}`));
    lines.push('');
  }
  return lines.join('\n');
}

/**
 * Generates a standalone, printable, styled HTML study guide export.
 * @param {object} res
 * @param {{ theory?: boolean, code?: boolean, diff?: boolean, quiz?: boolean }} opts
 * @returns {string}
 */
export function buildHtmlExport(res, opts = { theory: true, code: true, diff: true, quiz: true }) {
  const title = escapeHtml(res.title || 'Heisenbug Study Sheet');
  const fileName = escapeHtml(res.fileName || 'snippet');
  const lang = escapeHtml(res.language || 'Code');
  const conf = escapeHtml(res.confidence || '—');
  const summary = escapeHtml(res.summary || '');

  const theoryHtml =
    opts.theory && res.theory?.length
      ? `<section class="card">
          <h2>Core Concepts</h2>
          <ul class="concept-list">
            ${res.theory
              .map(
                (t) =>
                  `<li><strong>${escapeHtml(t.label)}:</strong> ${escapeHtml(t.text)}</li>`
              )
              .join('')}
          </ul>
          ${
            res.formulas?.length
              ? `<div class="chips">${res.formulas
                  .map((f) => `<span class="chip"><code>${escapeHtml(f)}</code></span>`)
                  .join('')}</div>`
              : ''
          }
        </section>`
      : '';

  const codeHtml =
    opts.code && res.code
      ? `<section class="card code-card">
          <div class="card-head">
            <h2>Verified Code</h2>
            <span class="badge">${escapeHtml(res.codeLabel || lang)}</span>
          </div>
          <pre class="code-block"><code>${highlightCode(res.code, res.language)}</code></pre>
        </section>`
      : '';

  const diffHtml =
    opts.diff && res.bugs?.length
      ? `<section class="card">
          <h2>OCR Repair Log (${res.bugs.length})</h2>
          <table>
            <thead>
              <tr><th>Line</th><th>Category</th><th>Before</th><th>After</th><th>Reason</th></tr>
            </thead>
            <tbody>
              ${res.bugs
                .map(
                  (b) => `<tr>
                    <td class="num">${escapeHtml(b.line)}</td>
                    <td><span class="tag">${escapeHtml(b.category)}</span></td>
                    <td><code class="del">${escapeHtml(b.before)}</code></td>
                    <td><code class="add">${escapeHtml(b.after)}</code></td>
                    <td>${escapeHtml(b.reason)}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </section>`
      : '';

  const quizHtml =
    opts.quiz && res.quiz?.length
      ? `<section class="card">
          <h2>Self-Check Review</h2>
          <ol class="quiz-list">
            ${res.quiz
              .map((q) => {
                const answerText = q.a || (Array.isArray(q.options) ? q.options[q.answer ?? 0] : '');
                return `<li>
                  <p class="q">${escapeHtml(q.q)}</p>
                  ${
                    answerText
                      ? `<details><summary>Show answer</summary><p class="a">${escapeHtml(
                          q.explain || answerText
                        )}</p></details>`
                      : ''
                  }
                </li>`;
              })
              .join('')}
          </ol>
        </section>`
      : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} — Heisenbug</title>
  <style>
    :root {
      --cobalt: #2052eb;
      --blush: #fadbe5;
      --stone: #e7e7e2;
      --espresso: #262320;
      --muted: #5f5b55;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Inter", system-ui, -apple-system, sans-serif;
      background: #f5f5f2;
      color: var(--espresso);
      line-height: 1.55;
    }
    header {
      background: var(--cobalt);
      color: #fff;
      padding: 40px 24px 36px;
    }
    .wrap { max-width: 960px; margin: 0 auto; }
    .eyebrow {
      display: inline-block;
      background: rgba(255,255,255,0.16);
      color: var(--blush);
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 12px;
    }
    h1 { margin: 0 0 8px; font-size: 30px; letter-spacing: -0.03em; line-height: 1.15; }
    .meta { font-size: 14px; color: rgba(255,255,255,0.86); display: flex; flex-wrap: wrap; gap: 14px; }
    main { padding: 28px 24px 48px; }
    .card {
      background: #fff;
      border: 1px solid rgba(38,35,32,0.1);
      border-radius: 18px;
      padding: 22px 24px;
      margin-bottom: 18px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.03);
    }
    .card-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px; }
    h2 { margin: 0 0 12px; font-size: 18px; letter-spacing: -0.02em; }
    .card-head h2 { margin: 0; }
    .badge {
      background: var(--blush);
      color: var(--espresso);
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-family: "JetBrains Mono", ui-monospace, monospace;
      font-weight: 600;
    }
    .concept-list { margin: 0; padding-left: 18px; }
    .concept-list li { margin-bottom: 8px; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
    .chip { background: var(--stone); padding: 4px 10px; border-radius: 8px; font-size: 12.5px; }
    .code-block {
      margin: 0;
      padding: 18px;
      background: var(--espresso);
      color: #f5f5f2;
      border-radius: 12px;
      overflow-x: auto;
      font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 13px;
      line-height: 1.65;
    }
    .tok-kw { color: #93c5fd; }
    .tok-type { color: #fadbe5; }
    .tok-str { color: #bff3a5; }
    .tok-num { color: #f7dbc3; }
    .tok-meta { color: #a5f0f3; }
    .tok-cmt { color: #9ca3af; font-style: italic; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid rgba(38,35,32,0.1); vertical-align: top; }
    th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); }
    td.num { font-family: "JetBrains Mono", monospace; font-weight: 600; white-space: nowrap; }
    .tag { display: inline-block; font-size: 10.5px; font-weight: 700; padding: 2px 7px; border-radius: 6px; background: var(--blush); color: var(--espresso); }
    code.del { color: #991b1b; background: #fee2e2; padding: 1px 5px; border-radius: 4px; font-family: "JetBrains Mono", monospace; font-size: 12px; }
    code.add { color: #166534; background: #dcfce7; padding: 1px 5px; border-radius: 4px; font-family: "JetBrains Mono", monospace; font-size: 12px; }
    .quiz-list { margin: 0; padding-left: 20px; }
    .quiz-list li { margin-bottom: 12px; }
    .q { margin: 0 0 4px; font-weight: 600; }
    details summary { cursor: pointer; font-size: 13px; color: var(--cobalt); font-weight: 500; }
    .a { margin: 6px 0 0; font-size: 13.5px; color: var(--muted); }
    footer { text-align: center; color: var(--muted); font-size: 12px; padding: 0 24px 36px; }
    @media print {
      body { background: #fff; }
      header { padding: 24px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .card { box-shadow: none; break-inside: avoid; border-color: #d6d3d1; }
      .code-block { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      details { display: block; }
    }
  </style>
</head>
<body>
  <header>
    <div class="wrap">
      <span class="eyebrow">Heisenbug Study Sheet</span>
      <h1>${title}</h1>
      <div class="meta">
        <span>Source: <strong>${fileName}</strong></span>
        <span>Language: <strong>${lang}</strong></span>
        <span>Confidence: <strong>${conf}</strong></span>
      </div>
      ${summary ? `<p style="margin:12px 0 0;max-width:720px;color:rgba(255,255,255,0.9);font-size:14.5px;">${summary}</p>` : ''}
    </div>
  </header>
  <main class="wrap">
    ${theoryHtml}
    ${codeHtml}
    ${diffHtml}
    ${quizHtml}
  </main>
  <footer>Generated by Heisenbug · Local-first code recovery & study suite</footer>
</body>
</html>`;
}
