import { afterEach, beforeEach, describe, expect, it, type Mock, mock, spyOn } from 'bun:test'
import Browser from '../../../src/core/browser'
import Init from '../../../src/core/init'
import type { Printer } from '../../../src/core/params'
import Html from '../../../src/printers/html'
import Image from '../../../src/printers/image'
import Json from '../../../src/printers/json'
import Pdf from '../../../src/printers/pdf'
import RawHtml from '../../../src/printers/raw-html'
import type { Configuration, PrintTypes } from '../../../src/types'
import { createFrame } from '../helpers'

describe('Init Module', () => {
  const modules = { pdf: Pdf, html: Html, 'raw-html': RawHtml, image: Image, json: Json }
  const types = Object.keys(modules) as PrintTypes[]
  const spies = {} as Record<PrintTypes, Mock<Printer['print']>>

  // The parameters and the frame that the print module received
  const received = (type: PrintTypes) => spies[type].mock.calls[0]!

  beforeEach(() => {
    for (const type of types) spies[type] = spyOn(modules[type], 'print').mockImplementation(() => {})
  })

  afterEach(() => {
    mock.restore()
    document.body.innerHTML = ''
  })

  it('has a function named init', () => {
    expect(typeof Init.init).toBe('function')
  })

  describe('arguments', () => {
    it('throws when called without arguments', () => {
      expect(() => (Init.init as () => void)()).toThrow('printTS expects at least 1 attribute.')
      expect(() => (Init.legacyInit as () => void)()).toThrow('printJS expects at least 1 attribute.')
    })

    it('throws on an unexpected argument type', () => {
      expect(() => Init.init(42 as never)).toThrow(
        'Unexpected argument type! Expected "string" or "object", got number'
      )
    })

    it('throws when there is nothing to print', () => {
      expect(() => Init.init({ type: 'html' } as Configuration)).toThrow('Missing printable information.')
      expect(() => Init.init('')).toThrow('Missing printable information.')
    })

    it('throws on an invalid print type', () => {
      expect(() => Init.init('test', 'docx' as PrintTypes)).toThrow('Invalid print type.')
      expect(() => Init.init({ printable: 'test', type: 7 as never })).toThrow('Invalid print type.')
    })

    it('prints a pdf by default and encodes the url', () => {
      Init.init('/my file.pdf')
      const [params] = received('pdf')
      expect(params.type).toBe('pdf')
      expect(params.printable).toBe('/my%20file.pdf')
      expect(params.fallbackPrintable).toBe('/my%20file.pdf')
    })

    it('merges the configuration object with the defaults', () => {
      Init.init({ printable: 'test', type: 'html', maxWidth: 500, scanStyles: false })
      const [params] = received('html')
      expect(params.maxWidth).toBe(500)
      expect(params.scanStyles).toBe(false)
      expect(params.frameId).toBe('printTS')
      expect(params.fallbackPrintable).toBe('test')
    })

    it('takes a fallback for the printable', () => {
      Init.init({ printable: 'blob:test', fallbackPrintable: '/test.pdf' })
      const [params] = received('pdf')
      expect(params.printable).toBe('blob:test')
      expect(params.fallbackPrintable).toBe('/test.pdf')
    })

    it('has default callbacks that throw errors and ignore other events', () => {
      Init.init('/test.pdf')
      const [params] = received('pdf')
      const error = new Error('Failed')
      expect(() => params.onError(error)).toThrow(error)
      expect(params.onPrintDialogClose()).toBeUndefined()
      expect(params.onIncompatibleBrowser()).toBeUndefined()
    })

    it('does not modify the configuration object', () => {
      const configuration: Configuration = { printable: 'test', type: 'html', css: 'a.css' }
      Init.init(configuration)
      expect(configuration).toEqual({ printable: 'test', type: 'html', css: 'a.css' })
    })
  })

  for (const type of types) {
    it(`sends ${type} jobs to the matching print module only`, () => {
      Init.init({ printable: 'test', type })
      for (const other of types) expect(spies[other]).toHaveBeenCalledTimes(other === type ? 1 : 0)
    })
  }

  describe('print frame', () => {
    it('is hidden and uses the given id', () => {
      Init.init({ printable: 'test', type: 'html', frameId: 'my-frame' })
      const frame = received('html')[1]
      expect(frame.tagName).toBe('IFRAME')
      expect(frame.id).toBe('my-frame')
      expect(frame.getAttribute('style')).toContain('visibility: hidden')
    })

    it('is transparent instead of hidden in Firefox', () => {
      spyOn(Browser, 'isFirefox').mockReturnValue(true)
      Init.init('test', 'html')
      const style = received('html')[1].getAttribute('style')
      expect(style).toContain('opacity: 0')
      expect(style).not.toContain('visibility')
    })

    it('replaces a frame left over from a previous job', () => {
      document.body.appendChild(createFrame())
      Init.init('test', 'html')
      expect(document.getElementById('printTS')).toBeNull()
    })

    it('has no srcdoc for pdf jobs', () => {
      Init.init('/test.pdf')
      expect(received('pdf')[1].srcdoc).toBeFalsy()
    })

    it('has the document title and a single css file in srcdoc', () => {
      Init.init({ printable: 'test', type: 'html', documentTitle: 'Invoice', css: 'a.css' })
      expect(received('html')[1].srcdoc).toBe(
        '<html><head><title>Invoice</title><link rel="stylesheet" href="a.css"></head><body></body></html>'
      )
    })

    it('links every css file', () => {
      Init.init({ printable: 'test', type: 'html', css: ['a.css', 'b.css'] })
      const { srcdoc } = received('html')[1]
      expect(srcdoc).toContain('<link rel="stylesheet" href="a.css"><link rel="stylesheet" href="b.css">')
    })
  })

  describe('pdf jobs in Internet Explorer', () => {
    let open: Mock<typeof window.open>

    beforeEach(() => {
      spyOn(Browser, 'isIE').mockReturnValue(true)
      spyOn(console, 'info').mockImplementation(() => {})
      open = spyOn(window, 'open')
    })

    it('open the fallback in a new window instead of printing', () => {
      const focus = mock()
      open.mockReturnValue({ focus } as unknown as Window)
      const onIncompatibleBrowser = mock()
      Init.init({ printable: 'blob:test', fallbackPrintable: '/test.pdf', onIncompatibleBrowser })
      expect(open).toHaveBeenCalledWith('/test.pdf', '_blank')
      expect(focus).toHaveBeenCalledTimes(1)
      expect(onIncompatibleBrowser).toHaveBeenCalledTimes(1)
      expect(spies.pdf).not.toHaveBeenCalled()
    })

    it('report a blocked window, close the modal and run the loading end hook', () => {
      open.mockReturnValue(null)
      const onError = mock()
      const onIncompatibleBrowser = mock()
      const onLoadingEnd = mock()
      Init.init({ printable: '/test.pdf', showModal: true, onError, onIncompatibleBrowser, onLoadingEnd })
      expect(onError).toHaveBeenCalledWith(expect.any(TypeError))
      expect(onIncompatibleBrowser).not.toHaveBeenCalled()
      expect(document.getElementById('printTS-Modal')).toBeNull()
      expect(onLoadingEnd).toHaveBeenCalledTimes(1)
    })
  })

  it('closes the modal and runs the loading end hook when the job can not start', () => {
    const error = new Error('Invalid data')
    const onLoadingEnd = mock()
    spies.json.mockImplementation(() => {
      throw error
    })
    expect(() => Init.init({ printable: [], type: 'json', showModal: true, onLoadingEnd })).toThrow(error)
    expect(document.getElementById('printTS-Modal')).toBeNull()
    expect(onLoadingEnd).toHaveBeenCalledTimes(1)
  })

  it('shows the modal and runs the loading hook before printing', () => {
    const onLoadingStart = mock()
    Init.init({ printable: 'test', type: 'html', showModal: true, modalMessage: 'Wait', onLoadingStart })
    expect(document.getElementById('printTS-Modal')!.textContent).toBe('Wait')
    expect(onLoadingStart).toHaveBeenCalledTimes(1)
  })

  it('keeps printJS and printJS-Modal defaults when called via legacyInit', () => {
    Init.legacyInit({ printable: 'test', type: 'html', showModal: true, modalMessage: 'Legacy' })
    const [params, frame] = received('html')
    expect(params.frameId).toBe('printJS')
    expect(frame.id).toBe('printJS')
    expect(document.getElementById('printJS-Modal')!.textContent).toBe('Legacy')
  })
})
