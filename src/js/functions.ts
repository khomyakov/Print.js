import Browser from './browser'
import Modal from './modal'
import type { PrintParams } from './params'

export function addWrapper(htmlData: string, params: Pick<PrintParams, 'font' | 'font_size'>): string {
  const bodyStyle = `font-family:${params.font} !important; font-size: ${params.font_size} !important; width:100%;`
  return `<div style="${bodyStyle}">${htmlData}</div>`
}

// Options that take a list also accept a single value
export function toArray(value: string | string[]): string[] {
  return Array.isArray(value) ? value : [value]
}

export function capitalizePrint(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// Returns a function that collects the inline styles for each printed element of a job
export function createStyleCollector(params: PrintParams): (element: Element) => string {
  const win = document.defaultView || window
  const targetStyles = toArray(params.targetStyles)

  // Check if a style should be processed. Target styles match every name that contains them.
  const isTarget = (name: string) =>
    targetStyles.includes('*') ||
    params.targetStyle.includes(name) ||
    targetStyles.some((target) => name.includes(target))

  // Browsers list the same few hundred properties for every element. Reading that list is slow, so pick the names once.
  let names: string[] = []
  let listed = 0
  let lastName: string | undefined

  return (element) => {
    const styles = win.getComputedStyle(element, '')

    // The custom properties of the element are at the end of the list. Read them every time, because these can differ.
    const customNames: string[] = []
    let end = styles.length
    for (; end > 0 && styles[end - 1]!.startsWith('--'); end--) customNames.unshift(styles[end - 1]!)

    if (end !== listed || styles[end - 1] !== lastName) {
      names = Array.from(styles).slice(0, end).filter(isTarget)
      listed = end
      lastName = styles[end - 1]
    }

    // String variable to hold styling for the element
    let elementStyle = ''

    for (const name of names.concat(customNames.filter(isTarget))) {
      const value = styles.getPropertyValue(name)
      if (value) elementStyle += `${name}:${value};`
    }

    // Print friendly defaults (deprecated)
    return elementStyle + `max-width: ${params.maxWidth}px !important; font-size: ${params.font_size} !important;`
  }
}

export function addHeader(printElement: Element, params: Pick<PrintParams, 'header' | 'headerStyle'>): void {
  printElement.insertBefore(createSection(params.header, params.headerStyle), printElement.firstChild)
}

export function addFooter(printElement: Element, params: Pick<PrintParams, 'footer' | 'footerStyle'>): void {
  printElement.appendChild(createSection(params.footer, params.footerStyle))
}

// Creates the container of a header or footer
function createSection(content: unknown, style: string): HTMLElement {
  const container = document.createElement('div')
  const text = String(content)

  // Check if the content is text or raw html
  if (isRawHTML(text)) {
    container.innerHTML = text
  } else {
    const heading = document.createElement('h1')
    heading.appendChild(document.createTextNode(text))
    heading.setAttribute('style', style)
    container.appendChild(heading)
  }

  return container
}

// Ends the loading phase of a job that is ready to print or has failed
export function finishLoading(params: PrintParams): void {
  // If we are showing a feedback message to user, remove it
  if (params.showModal) Modal.close()

  // Check for a finished loading hook function
  if (params.onLoadingEnd) params.onLoadingEnd()
}

export function removeFrame(printFrame: HTMLElement): void {
  // Release the pdf that was created for this frame. The browser keeps it in memory otherwise.
  const src = printFrame.getAttribute('src')
  if (src?.startsWith('blob:')) window.URL.revokeObjectURL(src)

  printFrame.remove()
}

// Runs the onPrintDialogClose callback and removes the print frame once the page is active again. Call this when the
// dialog opens and not earlier, because an event before that would remove a frame that has not been printed.
export function waitForDialogClose(params: PrintParams, printFrame: HTMLIFrameElement): void {
  // Ps.: Firefox will require an extra click in the document to fire the focus event.
  const event = Browser.isChrome() || Browser.isFirefox() ? 'focus' : 'mouseover'

  const handler = () => {
    // Make sure the event only happens once.
    window.removeEventListener(event, handler)

    params.onPrintDialogClose()

    // Remove iframe from the DOM
    if (params.frameRemoveDelay) {
      setTimeout(() => removeFrame(printFrame), params.frameRemoveDelay)
    } else {
      removeFrame(printFrame)
    }
  }

  window.addEventListener(event, handler)
}

export function isRawHTML(raw: string): boolean {
  return /<([A-Za-z][A-Za-z0-9]*)\b[^>]*>(.*?)<\/\1>/.test(raw)
}
