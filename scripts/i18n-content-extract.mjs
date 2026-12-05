import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

// Source inventory only: never modify answer keys or source educational data.
const sources = new Map();
function add(value, file) {
  if (!/[А-Яа-яЁё]/u.test(value)) return;
  const found = sources.get(value) ?? [];
  if (!found.includes(file)) found.push(file);
  sources.set(value, found);
}
function jsonStrings(value, file) {
  if (typeof value === 'string') add(value, file);
  else if (Array.isArray(value)) value.forEach(item => jsonStrings(item, file));
  else if (value && typeof value === 'object') Object.values(value).forEach(item => jsonStrings(item, file));
}
for (const filename of fs.readdirSync('src/data').sort()) {
  const file = path.posix.join('src/data', filename);
  if (filename.endsWith('.json')) jsonStrings(JSON.parse(fs.readFileSync(file, 'utf8')), file);
  else if (filename.endsWith('.ts')) {
    const ast = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    function visit(node) {
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) add(node.text, file);
      if (ts.isTemplateExpression(node)) {
        let value = node.head.text;
        node.templateSpans.forEach((span, index) => { value += `{${index}}${span.literal.text}`; });
        add(value, file);
      }
      ts.forEachChild(node, visit);
    }
    visit(ast);
  }
}
const destination = process.argv[2] || '/tmp/hanzi-content-source.json';
fs.writeFileSync(destination, `${JSON.stringify(Object.fromEntries(sources), null, 2)}\n`);
console.log(`Educational source inventory: ${sources.size} unique Russian keys -> ${destination}`);
