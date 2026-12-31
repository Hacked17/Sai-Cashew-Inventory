import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const outputPath = path.resolve('dist', 'index.html')
let html = await readFile(outputPath, 'utf8')

const scriptMatch = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/script>/)
const styleMatch = html.match(/<link\b[^>]*\bhref="([^"]+\.css)"[^>]*>/)

if (!scriptMatch || !styleMatch) {
  throw new Error('Vite output must contain one JavaScript bundle and one CSS bundle.')
}

const readAsset = assetPath => readFile(
  path.resolve('dist', assetPath.replace(/^\/+/, '')),
  'utf8'
)

const [javascript, css] = await Promise.all([
  readAsset(scriptMatch[1]),
  readAsset(styleMatch[1])
])

const inlineScript = `<script>${javascript.replace(/<\/script/gi, '<\\/script')}</script>`

html = html
  .replace(scriptMatch[0], () => '')
  .replace(styleMatch[0], () => `<style>${css}</style>`)
  .replace('</body>', () => `${inlineScript}</body>`)
  .replace(/^[\t ]+$/gm, '')

await writeFile(path.resolve('apps-script', 'Index.html'), html)
console.log('Created apps-script/Index.html without embedding local API credentials.')
