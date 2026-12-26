import { afterEach, beforeEach, describe, expect, it, jest, mock, spyOn } from 'bun:test'
import Browser from '../../src/js/browser'
import {
  addFooter,
  addHeader,
  addWrapper,
  capitalizePrint,
  createStyleCollector,
  finishLoading,
  isRawHTML,
  removeFrame,
  waitForDialogClose
} from '../../src/js/functions'
import Modal from '../../src/js/modal'
import { closePrintDialog, createFrame, createParams } from './helpers'

describe('addWrapper()', () => {
  it('add a div wrapper to a raw html', () => {
    const params = {
      font: 'TimesNewRoman',
      font_size: '12px'
    }
    expect(addWrapper('<span>Test</span>', params)).toBe(
      '<div style="font-family:' +
        params.font +
        ' !important; font-size: ' +
        params.font_size +
        ' !important; width:100%;"><span>Test</span></div>'
    )
  })
})

describe('capitalizePrint()', () => {
  it('should capitalize the first letter of a string', () => {
    expect(capitalizePrint('test')).toBe('Test')
  })
})

describe('isRawHTML()', () => {
  it('string `My Header` return `false`', () => {
    expect(isRawHTML('My Header')).toBe(false)
  })

  it('`<h1>My HTML Header</h1>` return `true`', () => {
    expect(isRawHTML('<h1>My HTML Header</h1>')).toBe(true)
  })

  it('`<h1>HTML syntax error` return `false`', () => {
    expect(isRawHTML('<h1>HTML syntax error')).toBe(false)
  })
})

describe('addHeader() and addFooter()', () => {
  let element: HTMLElement

  beforeEach(() => {
    element = document.createElement('div')
    element.innerHTML = '<p>Body</p>'
  })

  it('wrap text in a styled heading', () => {
    addHeader(element, createParams({ header: 'a < b', headerStyle: 'color: red;' }))
    addFooter(element, createParams({ footer: 'End', footerStyle: 'color: blue;' }))
    expect(element.innerHTML).toBe(
      '<div><h1 style="color: red;">a &lt; b</h1></div><p>Body</p><div><h1 style="color: blue;">End</h1></div>'
    )
  })

  it('insert html as is', () => {
    addHeader(element, createParams({ header: '<h2>Top</h2>' }))
    addFooter(element, createParams({ footer: '<h3>End</h3>' }))
    expect(element.innerHTML).toBe('<div><h2>Top</h2></div><p>Body</p><div><h3>End</h3></div>')
  })
})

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

describe('finishLoading()', () => {
  afterEach(() => {
    mock.restore()
    document.body.innerHTML = ''
  })

  it('closes the modal and runs the loading end hook', () => {
    const onLoadingEnd = mock()
    Modal.show(createParams())
    finishLoading(createParams({ showModal: true, onLoadingEnd }))
    expect(document.getElementById('printTS-Modal')).toBeNull()
    expect(onLoadingEnd).toHaveBeenCalledTimes(1)
  })

  it('keeps the blob url of the caller', () => {
    const revokeObjectURL = spyOn(window.URL, 'revokeObjectURL').mockImplementation(() => {})
    finishLoading(createParams({ showModal: true, printable: 'blob:test', onLoadingStart: () => {} }))
    expect(revokeObjectURL).not.toHaveBeenCalled()
  })
})

describe('removeFrame()', () => {
  afterEach(() => {
    mock.restore()
  })

  for (const [src, calls] of [
    ['blob:test', [['blob:test']]],
    ['/test.pdf', []],
    [null, []]
  ] as const) {
    it(`removes a frame with ${src ?? 'no'} source and releases blob urls only`, () => {
      const revokeObjectURL = spyOn(window.URL, 'revokeObjectURL').mockImplementation(() => {})
      // The container is not in the document, so that the frame does not load its source
      const container = document.createElement('div')
      const frame = createFrame()
      if (src) frame.setAttribute('src', src)
      container.appendChild(frame)
      removeFrame(frame)
      expect(container.childNodes.length).toBe(0)
      expect(revokeObjectURL.mock.calls).toEqual(calls as unknown as [string][])
    })
  }
})

describe('waitForDialogClose()', () => {
  let frame: HTMLIFrameElement

  beforeEach(() => {
    frame = createFrame()
    document.body.appendChild(frame)
  })

  afterEach(() => {
    closePrintDialog()
    mock.restore()
    jest.useRealTimers()
    document.body.innerHTML = ''
  })

  it('calls onPrintDialogClose once and removes the frame when the page gets the focus back', () => {
    spyOn(Browser, 'isChrome').mockReturnValue(true)
    const onPrintDialogClose = mock()
    waitForDialogClose(createParams({ onPrintDialogClose }), frame)
    expect(onPrintDialogClose).not.toHaveBeenCalled()
    window.dispatchEvent(new window.Event('focus'))
    window.dispatchEvent(new window.Event('focus'))
    expect(onPrintDialogClose).toHaveBeenCalledTimes(1)
    expect(frame.isConnected).toBe(false)
  })

  it('waits for the mouse in other browsers', () => {
    spyOn(Browser, 'isChrome').mockReturnValue(false)
    spyOn(Browser, 'isFirefox').mockReturnValue(false)
    waitForDialogClose(createParams(), frame)
    window.dispatchEvent(new window.Event('mouseover'))
    expect(frame.isConnected).toBe(false)
  })

  it('keeps the frame of a newer job', () => {
    waitForDialogClose(createParams(), frame)
    const newerFrame = createFrame()
    frame.replaceWith(newerFrame)
    closePrintDialog()
    expect(newerFrame.isConnected).toBe(true)
  })

  it('delays removing the frame', () => {
    jest.useFakeTimers()
    spyOn(Browser, 'isChrome').mockReturnValue(true)
    waitForDialogClose(createParams({ frameRemoveDelay: 200 }), frame)
    window.dispatchEvent(new window.Event('focus'))
    expect(frame.isConnected).toBe(true)
    jest.advanceTimersByTime(200)
    expect(frame.isConnected).toBe(false)
  })
})
