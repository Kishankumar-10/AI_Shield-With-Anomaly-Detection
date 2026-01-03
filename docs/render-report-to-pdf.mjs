import fs from 'fs/promises'
import path from 'path'
import { marked } from 'marked'
import puppeteer from 'puppeteer'

async function main() {
  const root = process.cwd()
  const mdPath = path.join(root, 'AI_Shield_Report.md')
  const cssPath = path.join(root, 'mdpdf.styles.css')
  const outPath = path.join(root, 'AI_Shield_Report.pdf')

  const [md, css] = await Promise.all([
    fs.readFile(mdPath, 'utf-8'),
    fs.readFile(cssPath, 'utf-8'),
  ])

  marked.setOptions({
    gfm: true,
    breaks: false,
  })

  const html = `<!doctype html>
  <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width,initial-scale=1" />
      <title>AI Shield - Comprehensive Technical Report</title>
      <style>${css}</style>
    </head>
    <body>
      <article class="markdown-body">${marked.parse(md)}</article>
    </body>
  </html>`

  const browser = await puppeteer.launch({ headless: 'new' })
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: 'networkidle0' })
  await page.pdf({ 
    path: outPath, 
    format: 'A4', 
    printBackground: true, 
    margin: { top: '20mm', right: '15mm', bottom: '20mm', left: '15mm' },
    displayHeaderFooter: true,
    headerTemplate: '<div style="font-size: 10px; text-align: center; width: 100%; color: #666;">AI Shield - Technical Report</div>',
    footerTemplate: '<div style="font-size: 10px; text-align: center; width: 100%; color: #666;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>'
  })
  await browser.close()
  console.log(`Report generated: ${outPath}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})


