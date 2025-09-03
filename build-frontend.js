#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔨 Building frontend for production...');

// Read the current index.tsx
const indexPath = path.join(__dirname, 'app', 'index.tsx');
let content = fs.readFileSync(indexPath, 'utf8');

// Replace localhost URLs with production URLs
const productionUrl = process.env.PRODUCTION_URL || 'https://yourdomain.com';

content = content.replace(
  /const API_BASE_URL = Platform\.OS === 'web' \? 'http:\/\/localhost:\d+' : 'http:\/\/192\.168\.0\.218:\d+';/,
  `const API_BASE_URL = Platform.OS === 'web' ? '${productionUrl}' : '${productionUrl}';`
);

// Write the updated content
fs.writeFileSync(indexPath, content);

console.log('✅ Frontend configured for production');
console.log(`🌐 API URL set to: ${productionUrl}`);
console.log('📱 Ready for deployment!');


