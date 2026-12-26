import { describe, expect, it } from 'bun:test'
import Init from '../../src/core/init'
import printTS, { printJS, printTS as namedPrintTS } from '../../src/index'

describe('index', () => {
  it('exports printTS as default and named export, plus printJS for compatibility', () => {
    expect(printTS).toBe(Init.init)
    expect(namedPrintTS).toBe(Init.init)
    expect(printJS).toBe(Init.legacyInit)
  })

  it('makes printTS and printJS available on the window', () => {
    const win = window as unknown as { printTS: unknown; printJS: unknown }
    expect(win.printTS).toBe(printTS)
    expect(win.printJS).toBe(printJS)
  })

  it('can be imported without a window, such as on a server', () => {
    // A new process, because the tests run with a window
    const script =
      'const { default: printTS, printJS } = await import("./src/index.ts"); console.log(typeof window, typeof printTS, typeof printJS)'
    const { stdout } = Bun.spawnSync([process.execPath, '-e', script], { cwd: `${import.meta.dir}/../..` })
    expect(stdout.toString().trim()).toBe('undefined function function')
  })
})
