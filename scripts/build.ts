import { mkdir, writeFile } from 'node:fs/promises'
import { Script } from 'node:vm'
import { createServer } from 'vite'

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true }
})
try {
  const { assemble, game } = await vite.ssrLoadModule('/src/app/source.ts')
  new Script(game)
  const html = assemble()
  await mkdir('dist', { recursive: true })
  await writeFile('dist/index.html', html)
} finally {
  await vite.close()
}
