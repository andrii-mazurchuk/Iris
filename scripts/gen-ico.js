const pngToIco = require('png-to-ico');
const fs = require('fs');
const path = require('path');

pngToIco([path.join(__dirname, '..', 'assets', 'icon-normal.png')])
  .then(buf => {
    fs.writeFileSync(path.join(__dirname, '..', 'assets', 'icon.ico'), buf);
    console.log('Generated assets/icon.ico');
  })
  .catch(err => {
    console.error('Failed to generate icon.ico:', err);
    process.exit(1);
  });
