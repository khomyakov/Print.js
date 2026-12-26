import { afterEach, describe, expect, it } from 'bun:test'
import printJS from '../../src/index'

describe('umd', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'umdModule')
  })

  it('hands printJS to the UMD wrapper of the build', async () => {
    const umdModule: { exports?: unknown } = {}
    Object.assign(globalThis, { umdModule })
    await import('../../src/umd')
    expect(umdModule.exports).toBe(printJS)
  })
})
