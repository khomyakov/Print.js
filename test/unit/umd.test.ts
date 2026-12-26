import { afterEach, describe, expect, it } from 'bun:test'
import printTS from '../../src/index'

describe('umd', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'umdModule')
  })

  it('hands printTS to the UMD wrapper of the build', async () => {
    const umdModule: { exports?: unknown } = {}
    Object.assign(globalThis, { umdModule })
    await import('../../src/umd')
    expect(umdModule.exports).toBe(printTS)
  })
})
