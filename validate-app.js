// validate-app.js
// Simple script to validate the application structure

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the current directory path (equivalent to CommonJS __dirname)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appDir = __dirname;

const requiredFiles = [
  'package.json',
  'tsconfig.base.json',
  'README.md',
  'docs/traccar-integration.md',
  'apps/web/package.json',
  'apps/web/tsconfig.json',
  'apps/web/tailwind.config.js',
  'apps/web/postcss.config.js',
  'apps/web/src/app/layout.tsx',
  'apps/web/src/app/page.tsx',
  'apps/web/src/lib/traccar-api.ts',
  'apps/web/src/lib/logistics-service.ts',
  'packages/shared-types/package.json',
  'packages/shared-types/src/index.ts'
];

const optionalFiles = [
  'apps/web/tests/setup.ts',
  'apps/web/jest.config.json',
  'tests/basic.test.tsx'
];

let allValid = true;

console.log('Validating Traccar Logistics Tracker application structure...\n');

// Check required files
console.log('Checking required files:');
for (const file of requiredFiles) {
  const filePath = path.join(appDir, file);
  const exists = fs.existsSync(filePath);
  
  if (exists) {
    console.log(`✓ ${file}`);
  } else {
    console.log(`✗ ${file} - MISSING`);
    allValid = false;
  }
}

console.log('\nChecking optional files:');
for (const file of optionalFiles) {
  const filePath = path.join(appDir, file);
  const exists = fs.existsSync(filePath);
  
  if (exists) {
    console.log(`✓ ${file}`);
  } else {
    console.log(`- ${file} - Not found (optional)`);
  }
}

console.log('\nValidating package.json structure:');

// Validate root package.json
try {
  const rootPkg = JSON.parse(fs.readFileSync(path.join(appDir, 'package.json'), 'utf8'));
  console.log('✓ Root package.json is valid JSON');
  
  if (rootPkg.workspaces && rootPkg.workspaces.includes('apps/*') && rootPkg.workspaces.includes('packages/*')) {
    console.log('✓ Root package.json has correct workspaces configuration');
  } else {
    console.log('✗ Root package.json missing or incorrect workspaces configuration');
    allValid = false;
  }
} catch (e) {
  console.log('✗ Root package.json is invalid JSON');
  allValid = false;
}

// Validate web app package.json
try {
  const webPkg = JSON.parse(fs.readFileSync(path.join(appDir, 'apps/web/package.json'), 'utf8'));
  console.log('✓ Web app package.json is valid JSON');
  
  const requiredDeps = ['next', 'react', 'react-dom', 'leaflet', '@repo/shared-types'];
  const missingDeps = requiredDeps.filter(dep => !webPkg.dependencies || !webPkg.dependencies[dep]);
  
  if (missingDeps.length === 0) {
    console.log('✓ Web app has all required dependencies');
  } else {
    console.log(`✗ Web app missing dependencies: ${missingDeps.join(', ')}`);
    allValid = false;
  }
} catch (e) {
  console.log('✗ Web app package.json is invalid JSON');
  allValid = false;
}

// Validate shared types package.json
try {
  const sharedPkg = JSON.parse(fs.readFileSync(path.join(appDir, 'packages/shared-types/package.json'), 'utf8'));
  console.log('✓ Shared types package.json is valid JSON');
  
  if (sharedPkg.name === '@repo/shared-types') {
    console.log('✓ Shared types package.json has correct name');
  } else {
    console.log('✗ Shared types package.json has incorrect name');
    allValid = false;
  }
} catch (e) {
  console.log('✗ Shared types package.json is invalid JSON');
  allValid = false;
}

console.log('\n' + (allValid ? '✓ All validations passed!' : '✗ Some validations failed!'));
process.exit(allValid ? 0 : 1);