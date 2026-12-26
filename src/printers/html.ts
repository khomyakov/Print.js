import Frame, { finishLoading } from '../core/frame'
import type { Printer } from '../core/params'
import { addFooter, addHeader, toArray } from '../core/sections'
import { createStyleCollector } from '../core/styles'

const Html: Printer = {
  print: (params, printFrame) => {
    // Get the DOM printable element
    const printElement = isHtmlElement(params.printable)
      ? params.printable
      : document.getElementById(params.printable as string)

    // Check if the element exists
    if (!printElement) {
      window.console.error('Invalid HTML element id: ' + params.printable)
      finishLoading(params)
      return
    }

    // Clone the target element including its children (if available)
    const collectStyles = params.scanStyles ? createStyleCollector(params) : null
    params.printableElement = cloneElement(printElement, toArray(params.ignoreElements), collectStyles)

    // Add header
    if (params.header) addHeader(params.printableElement, params)

    // Add footer
    if (params.footer) addFooter(params.printableElement, params)

    // Print html element contents
    Frame.send(params, printFrame)
  }
}

function cloneElement<T extends Node>(
  element: T,
  ignoreElements: string[],
  collectStyles: ((element: Element) => string) | null
): T {
  // Clone the main node (if not already inside the recursion process)
  const clone = element.cloneNode() as T

  // Loop over and process the children elements / nodes (including text nodes)
  for (const child of Array.from(element.childNodes)) {
    // Check if we are skipping the current element
    if (isHtmlElement(child) && child.id && ignoreElements.includes(child.id)) continue

    // Clone the child element and attach it to the cloned parent node
    clone.appendChild(cloneElement(child, ignoreElements, collectStyles))
  }

  if (isHtmlElement(element) && isHtmlElement(clone)) {
    // Get all styling for print element (for nodes of type element only)
    if (collectStyles) clone.setAttribute('style', collectStyles(element))

    copyState(element, clone)
  }

  return clone
}

// Copies the user input data that cloning a node leaves out
function copyState(element: HTMLElement, clone: HTMLElement): void {
  switch (element.tagName) {
    case 'SELECT':
      // Copy the current selection value to its clone
      ;(clone as HTMLSelectElement).value = (element as HTMLSelectElement).value
      break
    case 'CANVAS':
      // Copy the canvas content to its clone
      ;(clone as HTMLCanvasElement).getContext('2d')!.drawImage(element as HTMLCanvasElement, 0, 0)
      break
  }
}

function isHtmlElement(printable: unknown): printable is HTMLElement {
  // Check the node type instead of the class, because elements in an iframe have their own HTMLElement class
  return typeof printable === 'object' && printable !== null && (printable as Node).nodeType === 1
}

export default Html
