import printJS from '../src/index'
import samplePdf from './sample.pdf'

const status = document.getElementById('status')!

// Print.js resolves relative PDF addresses from the root of the site, but this page can be in a folder
const pdf = new URL(samplePdf, document.baseURI).href

const onError = () => {
  status.textContent = 'The PDF did not load. Check your connection and try again.'
}

// Each example does what the code beside its button shows
const examples: Record<string, () => void> = {
  note: () =>
    printJS({
      printable: 'delivery-note',
      type: 'html',
      targetStyles: ['*'],
      ignoreElements: ['print-note']
    }),
  html: () => printJS('delivery-note', 'html'),
  pdf: () => printJS({ printable: pdf, onError }),
  'pdf-modal': () => printJS({ printable: pdf, showModal: true, modalMessage: 'Loading the report…', onError }),
  image: () =>
    printJS({
      printable: [document.querySelector<HTMLImageElement>('#test-chart')!.src],
      type: 'image',
      header: 'Test chart',
      imageStyle: 'width: 100%'
    }),
  json: () =>
    printJS({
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
    printJS({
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
