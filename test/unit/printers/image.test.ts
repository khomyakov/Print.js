import { afterEach, beforeEach, describe, expect, it, type Mock, mock, spyOn } from 'bun:test'
import Browser from '../../../src/core/browser'
import Frame from '../../../src/core/frame'
import type { Printer } from '../../../src/core/params'
import Image from '../../../src/printers/image'
import { createFrame, createParams } from '../helpers'

describe('Image', () => {
  let send: Mock<Printer['print']>

  beforeEach(() => {
    send = spyOn(Frame, 'send').mockImplementation(() => {})
  })

  afterEach(() => {
    mock.restore()
  })

  it('has a method named print', () => {
    expect(typeof Image.print).toBe('function')
  })

  it('prints a single image', () => {
    const params = createParams({ printable: 'a.jpg', type: 'image' })
    const frame = createFrame()
    Image.print(params, frame)
    const images = params.printableElement!.querySelectorAll('div > img')
    expect(images.length).toBe(1)
    expect(images[0]!.getAttribute('src')).toBe('a.jpg')
    expect(images[0]!.getAttribute('style')).toBe('max-width: 100%;')
    expect(send).toHaveBeenCalledWith(params, frame)
  })

  it('uses fully qualified urls in Firefox', () => {
    spyOn(Browser, 'isFirefox').mockReturnValue(true)
    // An image that resolves its src like browsers do
    const image = document.createElement('img')
    Object.defineProperty(image, 'src', {
      get: () => new URL(image.getAttribute('src')!, 'http://localhost/').href,
      set: (src: string) => image.setAttribute('src', src)
    })
    const createElement = document.createElement.bind(document)
    spyOn(document, 'createElement').mockImplementation(((name: string) =>
      name === 'img' ? image : createElement(name)) as typeof document.createElement)
    const params = createParams({ printable: 'a.jpg', type: 'image' })
    Image.print(params, createFrame())
    expect(params.printableElement!.querySelector('img')!.getAttribute('src')).toBe('http://localhost/a.jpg')
  })

  it('prints several images between header and footer', () => {
    const params = createParams({ printable: ['a.jpg', 'b.jpg'], type: 'image', header: 'Top', footer: 'Bottom' })
    Image.print(params, createFrame())
    const { children } = params.printableElement!
    expect(children.length).toBe(4)
    expect(children[0]!.textContent).toBe('Top')
    expect(children[1]!.querySelector('img')!.getAttribute('src')).toBe('a.jpg')
    expect(children[2]!.querySelector('img')!.getAttribute('src')).toBe('b.jpg')
    expect(children[3]!.textContent).toBe('Bottom')
  })
})
