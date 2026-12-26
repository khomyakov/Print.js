import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test'
import Browser from '../../../src/core/browser'

describe('Browser', () => {
  const useUserAgent = (userAgent: string) => spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(userAgent)

  afterEach(() => {
    mock.restore()
    for (const name of ['InstallTrigger', 'StyleMedia', 'chrome']) Reflect.deleteProperty(globalThis, name)
    Reflect.deleteProperty(document, 'documentMode')
  })

  it('has a function named isFirefox that returns a boolean value', () => {
    expect(typeof Browser.isFirefox).toBe('function')
    expect(typeof Browser.isFirefox()).toBe('boolean')
  })

  it('has a function named getFirefoxMajorVersion', () => {
    expect(typeof Browser.getFirefoxMajorVersion).toBe('function')
  })

  it('returns the Firefox major version from a userAgent string', () => {
    const userAgents = [
      'Mozilla/5.0 (X11; Linux x86_64; rv:109.0) Gecko/20100101 Firefox/110.0',
      'Mozilla/5.0 (Windows NT 6.1; Win64; x64; rv:25.0) Gecko/20100101 Firefox/29.0',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36'
    ]
    const majorVersions = userAgents.map((userAgent) => Browser.getFirefoxMajorVersion(userAgent))
    expect(majorVersions).toEqual([110, 29, undefined])
  })

  it('has a function named isIE that returns a boolean value', () => {
    expect(typeof Browser.isIE).toBe('function')
    expect(typeof Browser.isIE()).toBe('boolean')
  })

  it('has a function named isEdge that returns a boolean value', () => {
    expect(typeof Browser.isEdge).toBe('function')
    expect(typeof Browser.isEdge()).toBe('boolean')
  })

  it('has a function named isChrome that returns a boolean value', () => {
    expect(typeof Browser.isChrome).toBe('function')
    expect(typeof Browser.isChrome()).toBe('boolean')
  })

  describe('isChrome()', () => {
    it('returns true for Google Chrome', () => {
      const stubbedWindow = { chrome: {} }
      expect(Browser.isChrome(stubbedWindow)).toBeTruthy()
    })

    it('returns false for non Google Chrome', () => {
      const stubbedWindow = {}
      expect(Browser.isChrome(stubbedWindow)).toBeFalsy()
    })
  })

  it('detects Firefox by its InstallTrigger global', () => {
    expect(Browser.isFirefox()).toBe(false)
    Object.assign(globalThis, { InstallTrigger: {} })
    expect(Browser.isFirefox()).toBe(true)
  })

  it('reads the Firefox version of the current browser by default', () => {
    useUserAgent('Mozilla/5.0 (X11; Linux x86_64; rv:102.0) Gecko/20100101 Firefox/102.0')
    expect(Browser.getFirefoxMajorVersion()).toBe(102)
  })

  it('detects Internet Explorer by its user agent or document mode', () => {
    expect(Browser.isIE()).toBe(false)
    Object.assign(document, { documentMode: 11 })
    expect(Browser.isIE()).toBe(true)
    Reflect.deleteProperty(document, 'documentMode')
    useUserAgent('Mozilla/5.0 (compatible; MSIE 10.0; Windows NT 6.2; Trident/6.0)')
    expect(Browser.isIE()).toBe(true)
  })

  it('detects Edge by StyleMedia, which Internet Explorer has too', () => {
    expect(Browser.isEdge()).toBe(false)
    Object.assign(window, { StyleMedia: {} })
    expect(Browser.isEdge()).toBe(true)
    Object.assign(document, { documentMode: 11 })
    expect(Browser.isEdge()).toBe(false)
  })

  it('looks for Chrome in the current window by default', () => {
    expect(Browser.isChrome()).toBe(false)
    Object.assign(window, { chrome: {} })
    expect(Browser.isChrome()).toBe(true)
  })
})
