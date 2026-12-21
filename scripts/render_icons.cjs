// Optional asset preparation. The site build uses the checked-in outputs.
const fs = require('node:fs')
const path = require('node:path')
const {Resvg} = require('@resvg/resvg-js')
const toIco = require('png-to-ico')

process.chdir(path.resolve(__dirname, '..'))
const brand = 'design/explorations/editions/a/assets/brand'
const mark = fs.readFileSync(brand + '/aisle-night-icon.svg')

function render(width, background) {
  return new Resvg(mark, {
    fitTo: {mode: 'width', value: width},
    font: {loadSystemFonts: false},
    background,
  }).render().asPng()
}

async function main() {
  const ico = await toIco([16, 32, 48].map(size => render(size)))
  const fallback = render(192)
  fs.writeFileSync('public/favicon.ico', ico)
  fs.writeFileSync('public/favicon.png', render(64))
  fs.writeFileSync('public/apple-touch-icon.png', render(180, '#090a0b'))
  // Both asset trees are used directly, and the edition overlays public at build time.
  fs.writeFileSync('public/assets/brand/aisle-favicon.png', fallback)
  fs.writeFileSync(brand + '/aisle-favicon.png', fallback)
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
