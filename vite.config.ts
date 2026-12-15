import react from '@vitejs/plugin-react'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

/**
 * 소스에 등장하는 모든 글자를 모아 `virtual:glyphs` 로 내보낸다.
 * 앱 시작 시 이 글자들이 들어 있는 웹폰트 조각을 미리 받아서
 * 화면 전환 때 기본 글꼴이 잠깐 보였다가 바뀌는 현상을 없앤다.
 */
function usedGlyphs(): Plugin {
  const id = 'virtual:glyphs'
  const resolved = '\0' + id
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f)
      // 문제 은행(src/data)은 글자가 너무 많아 여기서 빼고, 문제마다 화면에 내기 직전에 미리 받는다
      if (statSync(p).isDirectory()) return p.endsWith(join('src', 'data')) ? [] : walk(p)
      return /\.(tsx?|css)$/.test(f) && !/\.test\.tsx?$/.test(f) ? [p] : []
    })
  return {
    name: 'used-glyphs',
    resolveId: (source) => (source === id ? resolved : undefined),
    load(loadId) {
      if (loadId !== resolved) return
      const chars = new Set<string>()
      for (let c = 0x20; c < 0x7f; c++) chars.add(String.fromCharCode(c))
      for (const file of walk('src')) {
        for (const ch of readFileSync(file, 'utf8')) if (ch.charCodeAt(0) >= 0x80) chars.add(ch)
      }
      return `export default ${JSON.stringify([...chars].join(''))}`
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), usedGlyphs()],
})
