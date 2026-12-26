import { afterEach, beforeEach, describe, expect, it, mock, spyOn } from 'bun:test'
import { createStyleCollector } from '../../../src/core/styles'
import { createParams } from '../helpers'

describe('createStyleCollector()', () => {
  let element: HTMLElement

  beforeEach(() => {
    element = document.createElement('div')
    element.setAttribute('style', 'display: flex; color: red')
    document.body.appendChild(element)
  })

  afterEach(() => {
    mock.restore()
    element.remove()
  })

  it('collects only the target styles', () => {
    const style = createStyleCollector(createParams({ targetStyle: ['display'] }))(element)
    expect(style).toBe('display:flex;max-width: 800px !important; font-size: 12pt !important;')
  })

  it('collects styles whose name contains a target', () => {
    element.setAttribute('style', 'display: flex; color: red; border-top-color: blue; text-decoration-color: green')
    for (const targetStyles of ['border', ['border']]) {
      const style = createStyleCollector(createParams({ targetStyle: [], targetStyles }))(element)
      expect(style).toContain('border-top-color:blue;')
      expect(style).not.toContain('text-decoration')
      expect(style).not.toContain('display:')
    }
  })

  it('leaves out styles without a value', () => {
    spyOn(window, 'getComputedStyle').mockReturnValue(
      Object.assign(['display', 'width'], {
        getPropertyValue: (name: string) => (name === 'width' ? '10px' : '')
      }) as unknown as CSSStyleDeclaration
    )
    const style = createStyleCollector(createParams())(element)
    expect(style).toBe('width:10px;max-width: 800px !important; font-size: 12pt !important;')
  })

  it('uses the global window when the document has none', () => {
    spyOn(document, 'defaultView', 'get').mockReturnValue(null)
    expect(createStyleCollector(createParams())(element)).toContain('display:flex;')
  })

  describe('for several elements', () => {
    // Computed styles as browsers list them: the same names for every element, and then its custom properties
    const useStyles = (...lists: Record<string, string>[]) => {
      const getComputedStyle = spyOn(window, 'getComputedStyle')
      for (const styles of lists) {
        getComputedStyle.mockReturnValueOnce(
          Object.assign(Object.keys(styles), {
            getPropertyValue: (name: string) => styles[name] ?? ''
          }) as unknown as CSSStyleDeclaration
        )
      }
    }

    const collect = (count: number) => {
      const collectStyles = createStyleCollector(createParams({ targetStyle: ['width'], targetStyles: ['border'] }))
      return Array.from({ length: count }, () => collectStyles(element).replace(/max-width:.*/, ''))
    }

    it('reads the values of each element', () => {
      useStyles({ color: 'red', width: '1px' }, { color: 'red', width: '2px' })
      expect(collect(2)).toEqual(['width:1px;', 'width:2px;'])
    })

    it('includes the custom properties of each element', () => {
      useStyles(
        { width: '1px', '--border-a': 'a', '--x': 'x' },
        { width: '2px', '--border-b': 'b', '--x': 'x' },
        { width: '3px' }
      )
      expect(collect(3)).toEqual(['width:1px;--border-a:a;', 'width:2px;--border-b:b;', 'width:3px;'])
    })

    it('picks the names again when the list is different', () => {
      useStyles({ width: '1px' }, { 'border-top': '2px' }, { color: 'red', 'border-top': '3px', width: '3px' }, {})
      expect(collect(4)).toEqual(['width:1px;', 'border-top:2px;', 'border-top:3px;width:3px;', ''])
    })
  })

  it('collects every style with a wildcard', () => {
    for (const targetStyles of ['*', ['*']]) {
      const style = createStyleCollector(createParams({ targetStyle: [], targetStyles }))(element)
      expect(style).toContain('display:flex;')
      expect(style).toContain('color:red;')
    }
  })
})
