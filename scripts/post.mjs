// Astro writes the Russian home page as dist/ru.html (build.format = file); it belongs at dist/ru/index.html.
import fs from 'node:fs';
if (fs.existsSync('dist/ru.html')) { fs.mkdirSync('dist/ru', { recursive: true }); fs.renameSync('dist/ru.html', 'dist/ru/index.html'); }
console.log('post: ru home in place');
