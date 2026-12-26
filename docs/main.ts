import printTS from '../src/index'
import samplePdf from './assets/sample.pdf'

const status = document.getElementById('status')!

// Print.ts resolves relative PDF paths from the site root, while this page may be hosted under a subpath
const pdf = new URL(samplePdf, document.baseURI).href

const onError = () => {
  status.textContent = "Couldn't load the PDF. Check your connection and try again."
}

// Each demo handler matches the code snippet next to its button
const examples: Record<string, () => void> = {
  note: () =>
    printTS({
      printable: 'delivery-note',
      type: 'html',
      targetStyles: ['*'],
      ignoreElements: ['print-note']
    }),
  html: () => printTS('delivery-note', 'html'),
  pdf: () => printTS({ printable: pdf, onError }),
  'pdf-modal': () => printTS({ printable: pdf, showModal: true, modalMessage: 'Loading the report…', onError }),
  image: () =>
    printTS({
      printable: [document.querySelector<HTMLImageElement>('#test-chart')!.src],
      type: 'image',
      header: 'Test chart',
      imageStyle: 'width: 100%'
    }),
  json: () =>
    printTS({
      printable: [
        { train: 'IC 503', to: { city: 'Lviv' }, km: 540 },
        { train: 'RE 12', to: { city: 'Odesa' }, km: 475 }
      ],
      type: 'json',
      header: 'Departures',
      properties: [
        { field: 'train', displayName: 'Train' },
        { field: 'to.city', displayName: 'Destination' },
        { field: 'km', displayName: 'Km', columnSize: '20%' }
      ]
    }),
  'raw-html': () =>
    printTS({
      printable: '<h1>Shelf 14</h1><p>Keep below 8 °C</p>',
      type: 'raw-html',
      style: 'h1 { font: 700 72pt sans-serif; margin: 0 }'
    })
}

for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-print]')) {
  button.addEventListener('click', () => {
    status.textContent = ''
    examples[button.dataset.print!]!()
  })
}
