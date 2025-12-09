const sharp = require('sharp');
const path = require('path');

const svgPath = path.join(__dirname, '..', 'assets', 'icon.svg');
const pngPath = path.join(__dirname, '..', 'assets', 'icon.png');

// Create 256x256 PNG (standard Windows icon size)
sharp(svgPath)
    .resize(256, 256)
    .png()
    .toFile(pngPath)
    .then(() => console.log('Icon PNG created at:', pngPath))
    .catch(err => console.error('Error:', err));
