#!/usr/bin/env node
// Patch html2canvas to handle lab()/oklch() colors gracefully instead of throwing
const fs = require("fs");
const path = require("path");

const files = [
  path.join(__dirname, "../node_modules/html2canvas/dist/html2canvas.js"),
  path.join(__dirname, "../node_modules/html2canvas/dist/html2canvas.min.js"),
];

const PATTERNS = [
  // Non-minified variant 1 (older)
  {
    from: `throw new Error("Attempting to parse an unsupported color function \\"" + value.name + "\\"");`,
    to:   `return 0xFF000000; // fallback: black for unsupported lab()/oklch() colors`,
  },
  // Non-minified variant 2
  {
    from: `throw new Error("Attempting to parse an unsupported color function \\"" + token.name + "\\"");`,
    to:   `return 0xFF000000; // fallback: black for unsupported lab()/oklch() colors`,
  },
  // Minified
  {
    from: `throw new Error('Attempting to parse an unsupported color function "'+e.name+'"')`,
    to:   `return 0xFF000000`,
  },
  // Non-minified variant 3: undefined colorFunction → throw
  {
    from: `if (typeof colorFunction === 'undefined') {\n                    throw new Error`,
    to:   `if (typeof colorFunction === 'undefined') {\n                    return 0xFF000000; // fallback: black for unsupported lab()/oklch() colors\n                    // throw new Error`,
  },
];

for (const file of files) {
  if (!fs.existsSync(file)) { console.log(`Not found: ${path.basename(file)}`); continue; }
  let content = fs.readFileSync(file, "utf8");

  // Already patched check
  if (content.includes("0xFF000000")) {
    console.log(`Already patched: ${path.basename(file)}`);
    continue;
  }

  let changed = false;
  for (const { from, to } of PATTERNS) {
    if (content.includes(from)) {
      content = content.replace(from, to);
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(file, content, "utf8");
    console.log(`Patched: ${path.basename(file)}`);
  } else {
    console.log(`No matching pattern found: ${path.basename(file)}`);
  }
}
