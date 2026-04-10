const fs = require('fs');
const path = require('path');
const dir = './src/components';

if (fs.existsSync(dir)) {
  fs.readdirSync(dir).forEach(file => {
    if (!file.endsWith('.tsx')) return;
    const p = path.join(dir, file);
    let cnt = fs.readFileSync(p, 'utf8');
    // regex to match @radix-ui/react-something@1.2.3 and remove @1.2.3
    // also matches lucide-react@0.487.0
    cnt = cnt.replace(/from "([^"]+)@[\d\.]+"/g, 'from "$1"');
    cnt = cnt.replace(/from '([^']+)@[\d\.]+'/g, "from '$1'");
    fs.writeFileSync(p, cnt);
  });
  console.log('Fixed imports in ' + dir);
} else {
  console.log('Dir not found');
}

