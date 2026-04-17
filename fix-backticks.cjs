const fs = require('fs');
const path = require('path');

const files = fs.readdirSync(path.join(__dirname, 'src/components/stages')).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(__dirname, 'src/components/stages', file);
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replace(/\\`/g, '`');
  content = content.replace(/\\\$/g, '$');
  fs.writeFileSync(filePath, content);
}
console.log('Fixed backticks in stages');
