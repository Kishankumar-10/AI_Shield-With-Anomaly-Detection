import puppeteer from 'puppeteer';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const markdownFile = join(__dirname, 'CONTRIBUTOR_B_TECHNICAL_CONTRIBUTIONS.md');
const pdfFile = join(__dirname, 'CONTRIBUTOR_B_TECHNICAL_CONTRIBUTIONS.pdf');

const markdown = readFileSync(markdownFile, 'utf-8');

// Convert markdown to HTML
function markdownToHtml(md) {
  let html = md;
  
  // Headers
  html = html.replace(/^#### (.*$)/gim, '<h4>$1</h4>');
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  // Code blocks
  html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
    const escaped = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return `<pre><code class="language-${lang || 'text'}">${escaped}</code></pre>`;
  });
  
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  
  // Italic
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  
  // Lists - handle both bullet and numbered
  html = html.replace(/^(\d+)\. (.+)$/gim, '<li>$2</li>');
  html = html.replace(/^[-*] (.+)$/gim, '<li>$1</li>');
  
  // Wrap consecutive list items in ul/ol
  html = html.replace(/(<li>.*?<\/li>\n?)+/g, (match) => {
    return `<ul>${match}</ul>`;
  });
  
  // Questions and Answers formatting
  html = html.replace(/^\*\*Q: (.+?)\*\*/gim, '<p><strong>Q: $1</strong></p>');
  html = html.replace(/^\*\*A:\*\* (.+?)$/gim, '<p><strong>A:</strong> $1</p>');
  html = html.replace(/^A: (.+?)$/gim, '<p><strong>A:</strong> $1</p>');
  
  // Paragraphs
  html = html.split('\n\n').map(p => {
    p = p.trim();
    if (!p || p.startsWith('<') || p.startsWith('#')) return p;
    if (p.startsWith('Q:') || p.startsWith('A:')) return p;
    return `<p>${p}</p>`;
  }).join('\n');
  
  // Line breaks
  html = html.replace(/\n/g, '<br>');
  
  return html;
}

const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.8;
      max-width: 900px;
      margin: 0 auto;
      padding: 40px;
      color: #333;
      background: #fff;
    }
    h1 {
      color: #2c3e50;
      border-bottom: 4px solid #3498db;
      padding-bottom: 15px;
      margin-top: 30px;
      font-size: 2.2em;
    }
    h2 {
      color: #34495e;
      border-bottom: 3px solid #95a5a6;
      padding-bottom: 10px;
      margin-top: 35px;
      font-size: 1.8em;
      page-break-after: avoid;
    }
    h3 {
      color: #555;
      margin-top: 25px;
      font-size: 1.4em;
      page-break-after: avoid;
    }
    h4 {
      color: #666;
      margin-top: 20px;
      font-size: 1.2em;
      page-break-after: avoid;
    }
    code {
      background: #f4f4f4;
      padding: 3px 8px;
      border-radius: 4px;
      font-family: 'Courier New', monospace;
      font-size: 0.9em;
      color: #e74c3c;
    }
    pre {
      background: #2c3e50;
      color: #ecf0f1;
      padding: 20px;
      border-radius: 8px;
      overflow-x: auto;
      margin: 20px 0;
      border-left: 4px solid #3498db;
    }
    pre code {
      background: transparent;
      padding: 0;
      color: inherit;
    }
    ul, ol {
      margin: 15px 0;
      padding-left: 40px;
    }
    li {
      margin: 8px 0;
      line-height: 1.6;
    }
    p {
      margin: 12px 0;
      text-align: justify;
    }
    strong {
      color: #2c3e50;
      font-weight: 600;
    }
    em {
      color: #7f8c8d;
      font-style: italic;
    }
    /* Q&A styling */
    p strong:first-child {
      color: #27ae60;
    }
    /* Horizontal rule */
    hr {
      border: none;
      border-top: 2px solid #bdc3c7;
      margin: 30px 0;
    }
    /* Table styling */
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 20px 0;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 12px;
      text-align: left;
    }
    th {
      background: #3498db;
      color: white;
      font-weight: 600;
    }
    tr:nth-child(even) {
      background: #f9f9f9;
    }
    @media print {
      body {
        padding: 20px;
      }
      h1, h2, h3, h4 {
        page-break-after: avoid;
      }
      pre, table {
        page-break-inside: avoid;
      }
      p {
        orphans: 3;
        widows: 3;
      }
    }
  </style>
</head>
<body>
  ${markdownToHtml(markdown)}
</body>
</html>
`;

async function generatePDF() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  
  await page.pdf({
    path: pdfFile,
    format: 'A4',
    margin: {
      top: '20mm',
      right: '15mm',
      bottom: '20mm',
      left: '15mm'
    },
    printBackground: true
  });
  
  await browser.close();
  console.log(`PDF generated: ${pdfFile}`);
}

generatePDF().catch(console.error);

