import Frame from '../core/frame'
import type { Printer } from '../core/params'
import { addFooter, addHeader } from '../core/sections'

const RawHtml: Printer = {
  print: (params, printFrame) => {
    // Create printable element (container)
    params.printableElement = document.createElement('div')
    params.printableElement.setAttribute('style', 'width:100%')

    // Set our raw html as the printable element inner html content
    params.printableElement.innerHTML = params.printable as string

    // Add header
    if (params.header) addHeader(params.printableElement, params)

    // Add footer
    if (params.footer) addFooter(params.printableElement, params)

    // Print html contents
    Frame.send(params, printFrame)
  }
}

export default RawHtml
