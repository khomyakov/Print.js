// Non-standard globals that only some browsers have
declare const InstallTrigger: unknown

type LegacyDocument = Document & { documentMode?: number }
type LegacyWindow = Window & { StyleMedia?: unknown }

const Browser = {
  // Firefox 1.0+
  isFirefox: (): boolean => {
    return typeof InstallTrigger !== 'undefined'
  },
  getFirefoxMajorVersion: (userAgent?: string): number | undefined => {
    const match = (userAgent || navigator.userAgent).toLowerCase().match(/firefox\/(\d+)/)
    return match ? Number(match[1]) : undefined
  },
  // Internet Explorer 6-11
  isIE: (): boolean => {
    return navigator.userAgent.indexOf('MSIE') !== -1 || !!(document as LegacyDocument).documentMode
  },
  // Edge 20+ (EdgeHTML)
  isEdge: (): boolean => {
    return !Browser.isIE() && !!(window as LegacyWindow).StyleMedia
  },
  // Chrome 1+
  isChrome: (context: object = window): boolean => {
    return !!(context as { chrome?: unknown }).chrome
  }
}

export default Browser
