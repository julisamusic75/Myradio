#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Crear directorio assets si no existe
const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir);
}

// Crear un icono SVG simple para MIRadio
const iconSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#1db954;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#1ed760;stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <!-- Fondo circular -->
  <circle cx="512" cy="512" r="512" fill="#121212"/>
  
  <!-- Círculo principal -->
  <circle cx="512" cy="512" r="400" fill="url(#grad1)"/>
  
  <!-- Antena de radio -->
  <rect x="500" y="200" width="24" height="200" fill="#ffffff" rx="12"/>
  <rect x="480" y="180" width="64" height="24" fill="#ffffff" rx="12"/>
  
  <!-- Ondas de radio -->
  <circle cx="512" cy="400" r="60" fill="none" stroke="#ffffff" stroke-width="8" opacity="0.7"/>
  <circle cx="512" cy="400" r="100" fill="none" stroke="#ffffff" stroke-width="6" opacity="0.5"/>
  <circle cx="512" cy="400" r="140" fill="none" stroke="#ffffff" stroke-width="4" opacity="0.3"/>
  
  <!-- Texto MIRadio -->
  <text x="512" y="700" font-family="Arial, sans-serif" font-size="120" font-weight="bold" text-anchor="middle" fill="#ffffff">MI</text>
  <text x="512" y="800" font-family="Arial, sans-serif" font-size="80" font-weight="normal" text-anchor="middle" fill="#ffffff">RADIO</text>
</svg>
`;

// Guardar el icono SVG
fs.writeFileSync(path.join(assetsDir, 'icon.svg'), iconSvg);

console.log('✅ Icono SVG creado en assets/icon.svg');
console.log('📱 Para compilar para Android, necesitarás convertir este SVG a PNG');
console.log('🔧 Puedes usar herramientas online como:');
console.log('   - https://convertio.co/svg-png/');
console.log('   - https://cloudconvert.com/svg-to-png');
console.log('   - O usar ImageMagick: convert icon.svg -resize 1024x1024 icon.png');


