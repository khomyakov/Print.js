import type { PrintParams } from './params'

// Options that take a list also accept a single value
export function toArray(value: string | string[]): string[] {
  return Array.isArray(value) ? value : [value]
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

export function isRawHTML(raw: string): boolean {
  return /<([A-Za-z][A-Za-z0-9]*)\b[^>]*>(.*?)<\/\1>/.test(raw)
}
