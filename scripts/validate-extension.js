/**
 * Validates Chrome Extension Manifest V3 structure, icon assets,
 * JavaScript syntax across extension scripts, and popup DOM bindings.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');

function assert(condition, message) {
  if (!condition) {
    console.error(`✗ Validation failed: ${message}`);
    process.exit(1);
  }
}

// 1. Validate manifest.json
const manifestPath = path.join(rootDir, 'manifest.json');
assert(fs.existsSync(manifestPath), 'manifest.json not found');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

assert(manifest.manifest_version === 3, 'manifest_version must be 3');
assert(typeof manifest.name === 'string' && manifest.name.length > 0, 'manifest.name is required');
assert(typeof manifest.version === 'string' && /^\d+\.\d+\.\d+$/.test(manifest.version), 'manifest.version must be semver (x.y.z)');
assert(manifest.action && manifest.action.default_popup === 'popup.html', 'action.default_popup must point to popup.html');
assert(manifest.background && manifest.background.service_worker === 'background.js', 'background.service_worker must be background.js');

// 2. Verify icon assets exist
const iconPaths = Object.values(manifest.icons || {});
assert(iconPaths.length > 0, 'manifest.icons must declare icons');
for (const iconRel of iconPaths) {
  const iconFull = path.join(rootDir, iconRel);
  assert(fs.existsSync(iconFull), `Missing icon asset: ${iconRel}`);
}

// 3. Validate JS syntax of extension files
for (const jsFile of ['presets.js', 'background.js', 'content.js', 'popup.js']) {
  const filePath = path.join(rootDir, jsFile);
  assert(fs.existsSync(filePath), `Missing extension JS file: ${jsFile}`);
  const code = fs.readFileSync(filePath, 'utf8');
  new vm.Script(code, { filename: jsFile });
}

// 4. Verify all getElementById references in popup.js exist in popup.html
const popupHtml = fs.readFileSync(path.join(rootDir, 'popup.html'), 'utf8');
const popupJs = fs.readFileSync(path.join(rootDir, 'popup.js'), 'utf8');
const idMatches = [...popupJs.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)].map((m) => m[1]);
const missingIds = idMatches.filter((id) => !popupHtml.includes(`id="${id}"`));
assert(missingIds.length === 0, `Missing DOM IDs in popup.html: ${missingIds.join(', ')}`);

console.log(`✓ Manifest V3 valid (${manifest.name} v${manifest.version})`);
console.log(`✓ Verified ${iconPaths.length} icon assets, 4 JS files, and ${idMatches.length} popup DOM bindings`);
