import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

function walk(dir, extensions, excludeDirs = []) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (excludeDirs.some((d) => fullPath.includes(d))) continue;
      results.push(...walk(fullPath, extensions, excludeDirs));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results;
}

function removeBalancedBlocks(code, startRegex) {
  let result = code;
  let match;

  while ((match = startRegex.exec(result)) !== null) {
    const start = match.index;
    let depth = 0;
    let i = start + match[0].length - 1;

    while (i < result.length) {
      const char = result[i];
      if (char === '{') depth += 1;
      if (char === '}') {
        depth -= 1;
        if (depth === 0) {
          i += 1;
          break;
        }
      }
      i += 1;
    }

    result = result.slice(0, start) + result.slice(i);
    startRegex.lastIndex = 0;
  }

  return result;
}

function stripTypeScript(code) {
  let result = code;

  // Remove import type statements (single and multi-line)
  result = result.replace(/^import\s+type\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*\n/gm, '');

  // Remove inline `type X` from imports
  result = result.replace(/,\s*type\s+[A-Za-z_$][\w$]*/g, '');
  result = result.replace(/\{\s*type\s+[A-Za-z_$][\w$]*\s*,/g, '{');
  result = result.replace(/type\s+[A-Za-z_$][\w$]*\s*,\s*/g, '');

  // Remove export type / type alias blocks
  result = result.replace(/^export\s+type\s+[\s\S]*?;\s*\n/gm, '');
  result = result.replace(/^type\s+[A-Za-z_$][\w$]*\s*=[\s\S]*?;\s*\n/gm, '');

  // Remove interfaces
  result = removeBalancedBlocks(result, /^(export\s+)?interface\s+[A-Za-z_$][\w$]*[^{]*\{/gm);

  // Remove class field declarations (TypeScript-only)
  result = result.replace(/^(\s+)(?:public\s+|private\s+|protected\s+|readonly\s+)?[\w$]+\??\s*:[^;=\n]+;\s*\n/gm, '');

  // Remove generic parameters from functions and classes
  result = result.replace(/function\s+([A-Za-z_$][\w$]*)\s*<[^>]+>\s*\(/g, 'function $1(');
  result = result.replace(/async\s+function\s+([A-Za-z_$][\w$]*)\s*<[^>]+>\s*\(/g, 'async function $1(');
  result = result.replace(/export\s+async\s+function\s+([A-Za-z_$][\w$]*)\s*<[^>]+>\s*\(/g, 'export async function $1(');
  result = result.replace(/export\s+function\s+([A-Za-z_$][\w$]*)\s*<[^>]+>\s*\(/g, 'export function $1(');

  // Remove generic hooks/context
  result = result.replace(/\buseState\s*<[^>]+>\s*\(/g, 'useState(');
  result = result.replace(/\buseMemo\s*<[^>]+>\s*\(/g, 'useMemo(');
  result = result.replace(/\buseCallback\s*<[^>]+>\s*\(/g, 'useCallback(');
  result = result.replace(/\buseRef\s*<[^>]+>\s*\(/g, 'useRef(');
  result = result.replace(/\bcreateContext\s*<[^>]+>\s*\(/g, 'createContext(');
  result = result.replace(/\buseContext\s*<[^>]+>\s*\(/g, 'useContext(');

  // Destructured props with inline types: ({ a }: { a: Type }) -> ({ a })
  result = result.replace(/\(\s*\{([^}]+)\}\s*:\s*\{[^}]+\}\s*\)/g, '({ $1 })');

  // Type predicates: (role: string): role is AdminRole -> (role)
  result = result.replace(/\(([^:)]+):\s*[^)]+\):\s*[A-Za-z_$][\w$]*\s+is\s+[A-Za-z_$][\w$]*/g, '($1)');

  // Return type annotations before { or =>
  result = result.replace(/\)\s*:\s*Promise<[^>]+>\s*(?=[{=>])/g, ')');
  result = result.replace(/\)\s*:\s*[A-Za-z_$][\w$.|&<>\[\]'" ]+\[\]\s*(?=[{=>])/g, ')');
  result = result.replace(/\)\s*:\s*[A-Za-z_$][\w$.|&<>\[\]'" ]+\s*(?=[{=>])/g, ')');

  // Parameter types in function signatures (simple cases)
  result = result.replace(/,\s*([A-Za-z_$][\w$]*)\s*:\s*[^,)]+/g, ', $1');
  result = result.replace(/\(\s*([A-Za-z_$][\w$]*)\s*:\s*[^,)]+/g, '($1');
  result = result.replace(/,\s*([A-Za-z_$][\w$]*)\s*\?\s*:\s*[^,)]+/g, ', $1');
  result = result.replace(/\(\s*([A-Za-z_$][\w$]*)\s*\?\s*:\s*[^,)]+/g, '($1');

  // Event handler params
  result = result.replace(/\((event|e):\s*React\.[A-Za-z]+(?:<[^>]+>)?\)/g, '($1)');

  // Variable/const type annotations
  result = result.replace(
    /\b(const|let)\s+([A-Za-z_$][\w$]*)\s*:\s*[^=;\n]+=\s*/g,
    '$1 $2 = ',
  );

  // Arrow function param types in callbacks: (v: boolean) => -> (v) =>
  result = result.replace(/\(([A-Za-z_$][\w$]*)\s*:\s*[^)]+\)\s*=>/g, '($1) =>');
  result = result.replace(/\(([A-Za-z_$][\w$]*,\s*[A-Za-z_$][\w$]*)\s*:\s*[^)]+\)\s*=>/g, '($1) =>');

  // keyof typeof
  result = result.replace(/:\s*keyof\s+typeof\s+\w+/g, '');

  // Type assertions (not import aliases)
  result = result.replace(/(\))\s+as\s+[A-Za-z_$][\w$.|&<>\[\]'" ]+/g, '$1');
  result = result.replace(/(\])\s+as\s+[A-Za-z_$][\w$.|&<>\[\]'" ]+/g, '$1');
  result = result.replace(/(\w)\s+as\s+[A-Za-z_$][\w$.|&<>\[\]'" ]+/g, '$1');

  // Non-null assertions
  result = result.replace(/(\))\s*!/g, '$1');
  result = result.replace(/(\])\s*!/g, '$1');
  result = result.replace(/(\w)\s*!/g, '$1');

  // Record<...> in remaining annotations on const
  result = result.replace(/:\s*Record<[^>]+>/g, '');

  // Generic extends in removed interfaces may leave artifacts - clean empty lines
  result = result.replace(/\n{3,}/g, '\n\n');

  return result;
}

function updateImportPaths(code) {
  return code
    .replace(/from\s+(['"])([^'"]+)\.tsx\1/g, "from $1$2.jsx$1")
    .replace(/from\s+(['"])([^'"]+)\.ts\1/g, "from $1$2.js$1")
    .replace(/import\s+(['"])([^'"]+)\.tsx\1/g, "import $1$2.jsx$1")
    .replace(/import\s+(['"])([^'"]+)\.ts\1/g, "import $1$2.js$1");
}

function convertFile(filePath) {
  const ext = path.extname(filePath);
  const newExt = ext === '.tsx' ? '.jsx' : '.js';
  const newPath = filePath.slice(0, -ext.length) + newExt;

  let code = fs.readFileSync(filePath, 'utf8');
  code = stripTypeScript(code);
  code = updateImportPaths(code);

  fs.writeFileSync(newPath, code, 'utf8');
  fs.unlinkSync(filePath);

  return { from: filePath, to: newPath };
}

// Convert source files (skip types folder - will be deleted)
const srcDir = path.join(root, 'src');
const files = walk(srcDir, ['.ts', '.tsx'], [path.join('src', 'types')]);
const converted = files.map(convertFile);

// Convert vite.config.ts
const viteConfigPath = path.join(root, 'vite.config.ts');
if (fs.existsSync(viteConfigPath)) {
  let code = fs.readFileSync(viteConfigPath, 'utf8');
  code = stripTypeScript(code);
  fs.writeFileSync(path.join(root, 'vite.config.js'), code, 'utf8');
  fs.unlinkSync(viteConfigPath);
}

// Delete types folder
const typesDir = path.join(root, 'src', 'types');
if (fs.existsSync(typesDir)) {
  fs.rmSync(typesDir, { recursive: true, force: true });
}

// Delete tsconfig files
for (const config of ['tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json']) {
  const configPath = path.join(root, config);
  if (fs.existsSync(configPath)) {
    fs.unlinkSync(configPath);
  }
}

console.log(`Converted ${converted.length} source files.`);
