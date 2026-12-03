const fs = require('fs');
const path = require('path');

function getAstroCssFiles(distDir) {
  const astroDir = path.join(distDir, 'client', '_astro');
  if (!fs.existsSync(astroDir)) return [];
  return fs.readdirSync(astroDir).filter(f => f.endsWith('.css')).sort();
}

function injectMissingCss(distDir) {
  const cssFiles = getAstroCssFiles(distDir);
  console.log('Detected CSS files in dist/client/_astro:', cssFiles);
  if (cssFiles.length === 0) {
    console.error('No CSS files found in dist/client/_astro!');
    return false;
  }

  const linkTags = cssFiles.map(f => `<link rel="stylesheet" href="/_astro/${f}">`).join('');
  const clientDir = path.join(distDir, 'client');
  if (!fs.existsSync(clientDir)) {
    console.error(`Astro client output not found at ${clientDir}`);
    return false;
  }

  function walk(dir) {
    const list = fs.readdirSync(dir);
    list.forEach(file => {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat && stat.isDirectory()) {
        walk(fullPath);
      } else if (file.endsWith('.html')) {
        let content = fs.readFileSync(fullPath, 'utf8');
        const hasAstroCss = cssFiles.some(f => content.includes(f));
        if (!hasAstroCss) {
          if (content.includes('</head>')) {
            content = content.replace('</head>', `${linkTags}</head>`);
            fs.writeFileSync(fullPath, content, 'utf8');
          }
        }
      }
    });
  }

  walk(clientDir);
  console.log('CSS injection complete for client HTML files in', clientDir);
  return true;
}

if (require.main === module) {
  let targetDir = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '../deals-portal/dist');
  if (path.basename(targetDir) !== 'dist') {
    if (fs.existsSync(path.join(targetDir, 'dist'))) {
      targetDir = path.join(targetDir, 'dist');
    }
  }
  if (!injectMissingCss(targetDir)) process.exitCode = 1;
}

module.exports = { injectMissingCss, getAstroCssFiles };

