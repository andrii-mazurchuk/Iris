const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs');
const path = require('path');

const ASSETS = path.join(__dirname, '..', 'assets');

function withBg(svgContent) {
  return svgContent.replace(
    /(<svg[^>]*>)/,
    '$1<rect width="100" height="100" fill="#1e1e1e"/>'
  );
}

for (const name of ['normal', 'active']) {
  const svg = fs.readFileSync(path.join(ASSETS, `icon-${name}.svg`), 'utf8');
  const resvg = new Resvg(withBg(svg), { fitTo: { mode: 'width', value: 128 } });
  fs.writeFileSync(path.join(ASSETS, `preview-${name}.png`), resvg.render().asPng());
  console.log(`wrote preview-${name}.png`);
}
