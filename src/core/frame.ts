import Browser from './browser'
import Modal from './modal'
import type { Printer, PrintParams } from './params'

const Frame = {
  send: (params: PrintParams, printFrame: HTMLIFrameElement): void => {
    // Append iframe element to document body
    document.body.appendChild(printFrame)

    // Wait for iframe to load all content
    printFrame.onload = () => {
      if (params.type === 'pdf') {
        // Add a delay for Firefox. In my tests, 1000ms was sufficient but 100ms was not
        if (isFirefoxBefore110()) {
          setTimeout(() => performPrint(printFrame, params), 1000)
        } else {
          performPrint(printFrame, params)
        }
        return
      }

      // Get iframe element document
      const printDocument = printFrame.contentDocument!

      // Append printable element to the iframe body
      printDocument.body.appendChild(params.printableElement!)

      // Add custom style
      if (params.style) {
        // Create style element
        const style = document.createElement('style')
        style.innerHTML = params.style

        // Append style element to iframe's head
        printDocument.head.appendChild(style)
      }

      // Wait for images to load inside the iframe
      const images = Array.from(printDocument.getElementsByTagName('img'))

      if (images.length > 0) {
        loadIframeImages(images).then(([failed]) => {
          // Other documents are still worth printing without the image
          if (failed && params.type === 'image') {
            const error = new Error(`The image ${failed.src} did not load.`)
            removeFrame(printFrame)
            finishLoading(params)
            params.onError(error)
          } else {
            performPrint(printFrame, params)
          }
        })
      } else {
        performPrint(printFrame, params)
      }
    }
  }
} satisfies { send: Printer['print'] }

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

function isFirefoxBefore110(): boolean {
  return Browser.isFirefox() && (Browser.getFirefoxMajorVersion() ?? 110) < 110
}

function performPrint(iframeElement: HTMLIFrameElement, params: PrintParams): void {
  const printLater = () =>
    setTimeout(() => {
      // A newer job may have replaced the frame in the meantime
      if (!iframeElement.contentWindow) return

      // Start waiting first, because print() can block until the dialog closes
      waitForDialogClose(params, iframeElement)
      iframeElement.contentWindow.print()
    }, 1000)

  try {
    iframeElement.focus()

    // If Edge or IE, try catch with execCommand
    if (Browser.isEdge() || Browser.isIE()) {
      try {
        iframeElement.contentWindow!.document.execCommand('print', false)
        waitForDialogClose(params, iframeElement)
      } catch {
        printLater()
      }
    } else {
      // Other browsers
      printLater()
    }
  } catch (error) {
    removeFrame(iframeElement)
    params.onError(error)
  } finally {
    if (isFirefoxBefore110()) {
      // Move the iframe element off-screen and make it invisible
      iframeElement.style.visibility = 'hidden'
      iframeElement.style.left = '-1px'
    }

    finishLoading(params)
  }
}

// Waits until every image has loaded or failed, and returns the images that failed
async function loadIframeImages(images: HTMLImageElement[]): Promise<HTMLImageElement[]> {
  const pending = images.filter((image) => image.src && image.src !== window.location.href)
  const loaded = await Promise.all(pending.map(loadIframeImage))
  return pending.filter((_image, index) => !loaded[index])
}

async function loadIframeImage(image: HTMLImageElement): Promise<boolean> {
  // The frame is hidden, so the browser would never get to its lazy images
  image.loading = 'eager'

  if (!image.complete) {
    await new Promise((resolve) => {
      image.addEventListener('load', resolve)
      image.addEventListener('error', resolve)
    })
  }

  if (image.naturalWidth > 0) return true

  // An SVG image without a size has no width either, but unlike a broken image it can be decoded
  return image.decode().then(
    () => true,
    () => false
  )
}

export default Frame
