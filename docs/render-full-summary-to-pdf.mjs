import fs from 'fs/promises'
import path from 'path'
import { marked } from 'marked'
import puppeteer from 'puppeteer'

async function main() {
  const root = process.cwd()
  const mdPath = path.join(root, 'FULL_SUMMARY.md')
  const cssPath = path.join(root, 'mdpdf.styles.css')
  const outPath = path.join(root, 'AI_Shield_Full_Summary.pdf')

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
      <title>AI Shield - Full Summary</title>
      <style>${css}</style>
    </head>
    <body>
      <article class="markdown-body">${marked.parse(md)}</article>
      <script>
        (function(){
          const loadScript = (src) => new Promise((resolve, reject) => { var s=document.createElement('script'); s.src=src; s.onload=resolve; s.onerror=reject; document.head.appendChild(s) })
          const convertMermaidBlocks = () => {
            try {
              document.querySelectorAll('pre > code.language-mermaid').forEach((code)=>{
                const pre = code.parentElement; const text = code.textContent || ''
                const div = document.createElement('div'); div.className='mermaid'; div.textContent=text; pre && pre.replaceWith(div)
              })
            } catch(e){}
          }
          const initMermaid = async () => {
            try {
              if (!window.mermaid) { await loadScript('https://unpkg.com/mermaid/dist/mermaid.min.js') }
              if (window.mermaid) { window.mermaid.initialize({startOnLoad:false}); window.mermaid.init() }
            } catch(e){}
          }
          const renderPlantUML = () => {
            try {
              const toHex = (s)=>Array.from(new TextEncoder().encode(s)).map(b=>b.toString(16).padStart(2,'0')).join('')
              document.querySelectorAll('pre > code.language-plantuml').forEach((code)=>{
                const pre = code.parentElement; const src = 'https://www.plantuml.com/plantuml/svg/~h' + toHex(code.textContent || '')
                const img = document.createElement('img'); img.src=src; img.alt='PlantUML Diagram'; img.style.maxWidth='100%'; img.style.border='1px solid #e5e7eb'; img.style.borderRadius='6px'; img.style.background='#fff'; pre && pre.replaceWith(img)
              })
            } catch(e){}
          }
          (async()=>{ convertMermaidBlocks(); await initMermaid(); renderPlantUML(); })()
        })();
      </script>
    </body>
  </html>`

  const browser = await puppeteer.launch({ headless: 'new' })
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: 'networkidle0' })
  // Wait for Mermaid to render
  try {
    await page.waitForFunction(() => {
      const blocks = document.querySelectorAll('.mermaid')
      const svgs = document.querySelectorAll('.mermaid svg')
      return svgs.length >= blocks.length
    }, { timeout: 8000 })
  } catch {}
  // Wait for PlantUML images to load
  try {
    await page.evaluate(() => Promise.all(Array.from(document.images).map(img => img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r }))))
  } catch {}
  await page.pdf({ path: outPath, format: 'A4', printBackground: true, margin: { top: '16mm', right: '16mm', bottom: '16mm', left: '16mm' } })
  await browser.close()
  console.log(`PDF generated successfully: ${outPath}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

