import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const srcDir = resolve(rootDir, 'src/styles')
const distDir = resolve(rootDir, 'dist')

const sources = ['tokens', 'components', 'charts', 'base']
const missing = sources.filter(
  (name) => !existsSync(resolve(srcDir, `${name}.css`)),
)

if (missing.length > 0) {
  console.error(
    `build-css failed: missing source files: ${missing
      .map((name) => `src/styles/${name}.css`)
      .join(', ')}`,
  )
  process.exit(1)
}

const css = Object.fromEntries(
  sources.map((name) => [
    name,
    readFileSync(resolve(srcDir, `${name}.css`), 'utf-8'),
  ]),
)

mkdirSync(distDir, { recursive: true })
writeFileSync(resolve(distDir, 'tokens.css'), css.tokens)
writeFileSync(resolve(distDir, 'base.css'), css.base)
writeFileSync(
  resolve(distDir, 'styles.css'),
  `${css.tokens}\n${css.components}\n${css.charts}`,
)
