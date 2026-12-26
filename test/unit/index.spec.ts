import { describe, expect, it } from 'bun:test'
import printJS from '../../src/index'
import Init from '../../src/js/init'

describe('index', () => {
  it('exports the init function', () => {
    expect(printJS).toBe(Init.init)
  })

  it('makes printJS available on the window', () => {
    expect((window as unknown as { printJS: unknown }).printJS).toBe(printJS)
  })

  it('can be imported without a window, such as on a server', () => {
    // A new process, because the tests run with a window
    const script =
      'const { default: printJS } = await import("./src/index.ts"); console.log(typeof window, typeof printJS)'
    const { stdout } = Bun.spawnSync([process.execPath, '-e', script], { cwd: `${import.meta.dir}/../..` })
    expect(stdout.toString().trim()).toBe('undefined function')
  })
})
