import { afterEach, beforeEach, describe, expect, it, jest, type Mock, mock, spyOn } from 'bun:test'
import Browser from '../../src/js/browser'
import type { PrintParams } from '../../src/js/params'
import Print from '../../src/js/print'
import { closePrintDialog, createFrame, createParams } from './helpers'

describe('Print', () => {
  let printDocument: Document
  let print: Mock<() => void>

  // Sends the job and waits for the frame to load
  const send = async (overrides?: Partial<PrintParams>) => {
    const frame = createFrame()
    const params = createParams({ printableElement: document.createElement('main'), ...overrides })
    Print.send(params, frame)
    expect(document.getElementById('printTS')).toBe(frame)
    frame.contentWindow!.print = print
    printDocument = frame.contentWindow!.document
    await new Promise((resolve) => frame.addEventListener('load', resolve))
    return params
  }

  beforeEach(() => {
    jest.useFakeTimers()
    print = mock()
  })

  afterEach(() => {
    closePrintDialog()
    mock.restore()
    jest.useRealTimers()
    document.body.innerHTML = ''
  })

  it('has a method named send', () => {
    expect(typeof Print.send).toBe('function')
  })

  it('adds the printable element to the frame and prints after a second', async () => {
    const params = await send()
    expect(params.printableElement!.parentNode).toBe(printDocument.body)
    jest.advanceTimersByTime(999)
    expect(print).not.toHaveBeenCalled()
    jest.advanceTimersByTime(1)
    expect(print).toHaveBeenCalledTimes(1)
  })

  it('ignores events of the page until the dialog opens', async () => {
    const onPrintDialogClose = mock()
    await send({ onPrintDialogClose })
    jest.advanceTimersByTime(500)
    closePrintDialog()
    expect(onPrintDialogClose).not.toHaveBeenCalled()
    jest.advanceTimersByTime(500)
    expect(print).toHaveBeenCalledTimes(1)
    closePrintDialog()
    expect(onPrintDialogClose).toHaveBeenCalledTimes(1)
    expect(document.getElementById('printTS')).toBeNull()
  })

  it('does not print when a newer job has replaced the frame', async () => {
    const onPrintDialogClose = mock()
    await send({ onPrintDialogClose })
    document.getElementById('printTS')!.remove()
    jest.advanceTimersByTime(1000)
    closePrintDialog()
    expect(print).not.toHaveBeenCalled()
    expect(onPrintDialogClose).not.toHaveBeenCalled()
  })

  it('adds the custom style to the frame', async () => {
    await send({ style: 'p { color: red }' })
    expect(printDocument.head.querySelector('style')!.innerHTML).toBe('p { color: red }')
  })

  it('prints a pdf without touching the frame document', async () => {
    await send({ type: 'pdf', style: 'p { color: red }' })
    expect(printDocument.body.childNodes.length).toBe(0)
    expect(printDocument.head.querySelector('style')).toBeNull()
    jest.advanceTimersByTime(1000)
    expect(print).toHaveBeenCalledTimes(1)
  })

  it('runs the loading end hook', async () => {
    const onLoadingEnd = mock()
    await send({ onLoadingEnd })
    expect(onLoadingEnd).toHaveBeenCalledTimes(1)
  })

  describe('with images', () => {
    let image: HTMLImageElement
    let state: { complete: boolean; naturalWidth: number }

    // Sends a job with an image that has not loaded yet
    const sendImage = async (overrides?: Partial<PrintParams>) => {
      const printableElement = document.createElement('div')
      printableElement.appendChild(image)
      await send({ printableElement, ...overrides })
    }

    const finish = async (event: 'load' | 'error', naturalWidth: number) => {
      Object.assign(state, { complete: true, naturalWidth })
      image.dispatchEvent(new window.Event(event))
      await settle()
    }

    const settle = async () => {
      for (let i = 0; i < 10; i++) await Promise.resolve()
      jest.advanceTimersByTime(1000)
    }

    beforeEach(() => {
      state = { complete: false, naturalWidth: 0 }
      image = document.createElement('img')
      image.setAttribute('src', 'http://localhost/a.jpg')
      Object.defineProperty(image, 'complete', { get: () => state.complete })
      Object.defineProperty(image, 'naturalWidth', { get: () => state.naturalWidth })
      image.decode = () => Promise.reject(new Error('Broken'))
    })

    it('waits for them to load', async () => {
      await sendImage()
      await settle()
      expect(print).not.toHaveBeenCalled()
      await finish('load', 10)
      expect(print).toHaveBeenCalledTimes(1)
    })

    it('does not wait for images that have loaded before', async () => {
      state = { complete: true, naturalWidth: 10 }
      await sendImage()
      await settle()
      expect(print).toHaveBeenCalledTimes(1)
    })

    it('loads lazy images right away', async () => {
      image.setAttribute('loading', 'lazy')
      await sendImage()
      expect(image.getAttribute('loading')).toBe('eager')
    })

    it('prints images that have no size', async () => {
      image.decode = () => Promise.resolve()
      const onError = mock()
      await sendImage({ type: 'image', onError })
      await finish('load', 0)
      expect(onError).not.toHaveBeenCalled()
      expect(print).toHaveBeenCalledTimes(1)
    })

    it('prints other documents without a broken image', async () => {
      const onError = mock()
      await sendImage({ type: 'html', onError })
      await finish('error', 0)
      expect(onError).not.toHaveBeenCalled()
      expect(print).toHaveBeenCalledTimes(1)
    })

    it('reports a broken image of an image job and does not print', async () => {
      const onError = mock()
      const onLoadingEnd = mock()
      await sendImage({ type: 'image', onError, onLoadingEnd })
      await finish('error', 0)
      expect(onError).toHaveBeenCalledWith(new Error('The image http://localhost/a.jpg did not load.'))
      expect(onLoadingEnd).toHaveBeenCalledTimes(1)
      expect(document.getElementById('printTS')).toBeNull()
      expect(print).not.toHaveBeenCalled()
    })
  })

  it('does not wait for images without a source', async () => {
    const printableElement = document.createElement('div')
    printableElement.innerHTML = '<img>'
    await send({ printableElement })
    for (let i = 0; i < 5; i++) await Promise.resolve()
    jest.advanceTimersByTime(1000)
    expect(print).toHaveBeenCalledTimes(1)
  })

  it('reports an error when the frame can not get the focus', async () => {
    const error = new Error('No focus')
    const onError = mock()
    const onLoadingEnd = mock()
    spyOn(window.HTMLIFrameElement.prototype, 'focus').mockImplementation(() => {
      throw error
    })
    await send({ onError, onLoadingEnd })
    expect(onError).toHaveBeenCalledWith(error)
    expect(onLoadingEnd).toHaveBeenCalledTimes(1)
    expect(document.getElementById('printTS')).toBeNull()
    jest.advanceTimersByTime(1000)
    expect(print).not.toHaveBeenCalled()
  })

  describe('in Firefox', () => {
    const useFirefox = (version: number | undefined) => {
      spyOn(Browser, 'isFirefox').mockReturnValue(true)
      spyOn(Browser, 'getFirefoxMajorVersion').mockReturnValue(version)
    }

    it('gives a pdf another second before version 110 and moves the frame off-screen', async () => {
      useFirefox(109)
      await send({ type: 'pdf' })
      const { style } = document.getElementById('printTS')!
      expect(style.visibility).toBe('')
      jest.advanceTimersByTime(1000)
      expect(style.visibility).toBe('hidden')
      expect(style.left).toBe('-1px')
      expect(print).not.toHaveBeenCalled()
      jest.advanceTimersByTime(1000)
      expect(print).toHaveBeenCalledTimes(1)
    })

    for (const version of [110, undefined]) {
      it(`prints a pdf like other browsers when the version is ${version}`, async () => {
        useFirefox(version)
        await send({ type: 'pdf' })
        expect(document.getElementById('printTS')!.style.visibility).toBe('')
        jest.advanceTimersByTime(1000)
        expect(print).toHaveBeenCalledTimes(1)
      })
    }
  })

  for (const name of ['isEdge', 'isIE'] as const) {
    describe(`when ${name}() is true`, () => {
      // Starts the job with an execCommand that is not part of happy-dom
      const sendWith = async (execCommand: () => boolean) => {
        spyOn(Browser, name).mockReturnValue(true)
        const sent = send()
        Object.assign(printDocument, { execCommand })
        await sent
      }

      it('prints with execCommand', async () => {
        const execCommand = mock(() => true)
        await sendWith(execCommand)
        expect(execCommand).toHaveBeenCalledWith('print', false)
        jest.advanceTimersByTime(1000)
        expect(print).not.toHaveBeenCalled()
      })

      it('falls back to print() when execCommand fails', async () => {
        await sendWith(() => {
          throw new Error('Not supported')
        })
        jest.advanceTimersByTime(1000)
        expect(print).toHaveBeenCalledTimes(1)
      })
    })
  }
})
