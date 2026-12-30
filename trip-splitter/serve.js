// Opens the page on your own computer: node trip-splitter/serve.js
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const files = { '/': ['index.html', 'text/html'], '/split.js': ['split.js', 'text/javascript'] };

createServer((request, response) => {
  const file = files[request.url];
  if (!file) return response.writeHead(404).end();
  response.writeHead(200, { 'Content-Type': file[1] });
  response.end(readFileSync(new URL(file[0], import.meta.url)));
}).listen(3000, 'localhost', () => console.log('Open http://localhost:3000'));
