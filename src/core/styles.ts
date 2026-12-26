import type { PrintParams } from './params'
import { toArray } from './sections'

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
