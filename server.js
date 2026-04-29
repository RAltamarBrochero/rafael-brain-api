
/* ============================================================
   RAFAEL-BRAIN-API - Servidor Principal
   Token de acceso: 72141621
   Autor: Rafael (Arquitecto Full Stack + IA)
   ============================================================ */

 
const express = require('express');
const cors = require('cors');
const JSZip = require('jszip');
const { PDFDocument, rgb } = require('pdf-lib');
const QRCode = require('qrcode');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();
 
const app = express();
const PORT = process.env.PORT || 3000;
 
// ─── Token de seguridad ────────────────────────────────────────────────────────
const RAFAEL_TOKEN = process.env.RAFAEL_TOKEN || '72141621';
 
// ─── Middlewares globales ──────────────────────────────────────────────────────
app.use(cors({ origin: '*' })); // CORS abierto para file:// y cualquier origen
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
 
// ─── Middleware de autenticación ───────────────────────────────────────────────
function authMiddleware(req, res, next) {
  const token = req.headers['x-rafael-token'];
  if (!token || token !== RAFAEL_TOKEN) {
    return res.status(401).json({ error: 'Acceso denegado' });
  }
  next();
}
 
// Aplicar autenticación a todas las rutas /api/* y rutas raíz
app.use('/api', authMiddleware);
app.use('/generate-app', authMiddleware);
app.use('/preview', authMiddleware);
app.use('/export-pdf', authMiddleware);
app.use('/export-zip', authMiddleware);
app.use('/qr', authMiddleware);
app.use('/image-tools', authMiddleware);
app.use('/audio-tools', authMiddleware);
app.use('/video-tools', authMiddleware);
app.use('/pdf-tools', authMiddleware);
app.use('/games', authMiddleware);
app.use('/art', authMiddleware);
app.use('/content', authMiddleware);
app.use('/utilities', authMiddleware);
 
// ─── Swagger / Documentación ───────────────────────────────────────────────────
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'RAFAEL-BRAIN-API',
    version: '1.0.0',
    description: 'API maestra del Generador de Apps de Rafael. Token: 72141621',
  },
  components: {
    securitySchemes: {
      RafaelToken: {
        type: 'apiKey',
        in: 'header',
        name: 'X-Rafael-Token',
      },
    },
  },
  security: [{ RafaelToken: [] }],
  paths: {
    '/generate-app': {
      post: {
        summary: 'Genera HTML+CSS+JS desde un prompt',
        requestBody: {
          content: {
            'application/json': {
              schema: { type: 'object', properties: { prompt: { type: 'string' } } },
            },
          },
        },
        responses: { 200: { description: 'Código generado: {html, css, js}' } },
      },
    },
    '/export-zip': { post: { summary: 'Descarga ZIP con proyecto completo' } },
    '/export-pdf': { post: { summary: 'Exporta resultado como PDF' } },
    '/qr': { post: { summary: 'Genera QR para compartir la app' } },
    '/games': { post: { summary: 'Genera juegos simples (memoria, tetris, flappy)' } },
    '/utilities': { post: { summary: 'Conversor TRM, validador cédula, generador contraseñas' } },
    '/content': { post: { summary: 'Genera cuentos, guiones TikTok, blogs' } },
    '/art': { post: { summary: 'Genera logos, tatuajes, diseños artísticos en SVG' } },
  },
};
 
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
 
// ══════════════════════════════════════════════════════════════
// ENDPOINTS CORE
// ══════════════════════════════════════════════════════════════
 
/**
 * POST /generate-app
 * Recibe un prompt de texto y devuelve HTML, CSS y JS completos.
 * Usa plantillas inteligentes basadas en palabras clave del prompt.
 */
app.post('/generate-app', (req, res) => {
  const { prompt = '' } = req.body;
  const p = prompt.toLowerCase();
 
  // ── Detección de tipo de app por palabras clave ──────────────
  let html = '', css = '', js = '';
 
  if (p.includes('calculadora') || p.includes('calculator')) {
    // Extrae color de fondo del prompt si se menciona
    let bg = '#1e293b';
    if (p.includes('azul')) bg = '#1e40af';
    if (p.includes('verde')) bg = '#166534';
    if (p.includes('rojo')) bg = '#991b1b';
    if (p.includes('negro')) bg = '#000000';
 
    html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Calculadora</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="calculator">
    <div class="display" id="display">0</div>
    <div class="buttons">
      <button class="btn clear" onclick="clearDisplay()">C</button>
      <button class="btn op" onclick="appendOp('±')">±</button>
      <button class="btn op" onclick="appendOp('%')">%</button>
      <button class="btn op" onclick="appendOp('/')">÷</button>
      <button class="btn num" onclick="appendNum('7')">7</button>
      <button class="btn num" onclick="appendNum('8')">8</button>
      <button class="btn num" onclick="appendNum('9')">9</button>
      <button class="btn op" onclick="appendOp('*')">×</button>
      <button class="btn num" onclick="appendNum('4')">4</button>
      <button class="btn num" onclick="appendNum('5')">5</button>
      <button class="btn num" onclick="appendNum('6')">6</button>
      <button class="btn op" onclick="appendOp('-')">−</button>
      <button class="btn num" onclick="appendNum('1')">1</button>
      <button class="btn num" onclick="appendNum('2')">2</button>
      <button class="btn num" onclick="appendNum('3')">3</button>
      <button class="btn op" onclick="appendOp('+')">+</button>
      <button class="btn num zero" onclick="appendNum('0')">0</button>
      <button class="btn num" onclick="appendNum('.')">.</button>
      <button class="btn equals" onclick="calculate()">=</button>
    </div>
  </div>
  <script src="app.js"></script>
</body>
</html>`;
 
    css = `* { margin: 0; padding: 0; box-sizing: border-box; }
body { display: flex; justify-content: center; align-items: center;
       min-height: 100vh; background: ${bg}; font-family: 'Segoe UI', sans-serif; }
.calculator { background: #1a1a2e; border-radius: 20px; padding: 24px;
              box-shadow: 0 20px 60px rgba(0,0,0,0.5); width: 320px; }
.display { background: #0f0f1a; color: #fff; font-size: 2.5rem; text-align: right;
           padding: 20px; border-radius: 12px; margin-bottom: 16px; min-height: 80px;
           display: flex; align-items: center; justify-content: flex-end; word-break: break-all; }
.buttons { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.btn { border: none; border-radius: 12px; font-size: 1.2rem; padding: 18px;
       cursor: pointer; transition: all 0.15s; font-weight: 600; }
.btn:active { transform: scale(0.93); }
.btn.num { background: #2d2d4e; color: #fff; }
.btn.num:hover { background: #3d3d6e; }
.btn.op { background: #374151; color: #f59e0b; }
.btn.op:hover { background: #4b5563; }
.btn.clear { background: #dc2626; color: #fff; }
.btn.equals { background: #2563eb; color: #fff; }
.btn.zero { grid-column: span 2; }`;
 
    js = `// Variables de estado de la calculadora
let current = '0', prev = '', op = null, fresh = true;
 
// Muestra el valor actual en pantalla
function updateDisplay(val) {
  document.getElementById('display').textContent = val;
}
 
// Agrega un número al display
function appendNum(n) {
  if (fresh || current === '0') { current = n; fresh = false; }
  else if (current.length < 12) current += n;
  updateDisplay(current);
}
 
// Agrega un operador
function appendOp(o) {
  if (o === '±') { current = String(-parseFloat(current)); updateDisplay(current); return; }
  if (o === '%') { current = String(parseFloat(current) / 100); updateDisplay(current); return; }
  if (op && !fresh) calculate();
  prev = current; op = o; fresh = true;
}
 
// Limpia la calculadora
function clearDisplay() { current = '0'; prev = ''; op = null; fresh = true; updateDisplay('0'); }
 
// Calcula el resultado
function calculate() {
  if (!op || !prev) return;
  const a = parseFloat(prev), b = parseFloat(current);
  const ops = { '+': a+b, '-': a-b, '*': a*b, '/': b!==0 ? a/b : 'Error' };
  current = String(ops[op] ?? 'Error');
  op = null; prev = ''; fresh = true;
  updateDisplay(current);
}`;
 
  } else if (p.includes('todo') || p.includes('lista') || p.includes('tarea')) {
    html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><title>Todo App</title><link rel="stylesheet" href="style.css"></head>
<body><div class="app"><h1>📝 Mis Tareas</h1>
<div class="input-row"><input id="inp" placeholder="Nueva tarea..." onkeydown="if(event.key==='Enter')add()"><button onclick="add()">+</button></div>
<ul id="list"></ul></div><script src="app.js"></script></body></html>`;
    css = `*{margin:0;padding:0;box-sizing:border-box}body{background:#0f172a;min-height:100vh;display:flex;justify-content:center;align-items:flex-start;padding-top:80px;font-family:'Segoe UI',sans-serif}.app{background:#1e293b;border-radius:20px;padding:32px;width:400px;box-shadow:0 20px 60px rgba(0,0,0,.5)}h1{color:#fff;margin-bottom:24px;font-size:1.6rem}.input-row{display:flex;gap:8px;margin-bottom:20px}input{flex:1;background:#0f172a;border:1px solid #334155;color:#fff;padding:12px 16px;border-radius:10px;font-size:1rem}input:focus{outline:none;border-color:#3b82f6}button{background:#3b82f6;color:#fff;border:none;padding:12px 18px;border-radius:10px;font-size:1.2rem;cursor:pointer}ul{list-style:none}li{background:#0f172a;color:#cbd5e1;padding:14px 16px;border-radius:10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center}li.done{text-decoration:line-through;opacity:.5}li span{cursor:pointer;flex:1}li .del{color:#ef4444;cursor:pointer;font-size:1.1rem}`;
    js = `let tasks=[];
function render(){const ul=document.getElementById('list');ul.innerHTML='';tasks.forEach((t,i)=>{const li=document.createElement('li');if(t.done)li.classList.add('done');li.innerHTML=\`<span onclick="toggle(\${i})">\${t.text}</span><span class="del" onclick="del(\${i})">✕</span>\`;ul.appendChild(li)});}
function add(){const inp=document.getElementById('inp');const v=inp.value.trim();if(!v)return;tasks.push({text:v,done:false});inp.value='';render();}
function toggle(i){tasks[i].done=!tasks[i].done;render();}
function del(i){tasks.splice(i,1);render();}`;
 
  } else {
    // App genérica por defecto
    html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><title>App de Rafael</title><link rel="stylesheet" href="style.css"></head>
<body><div class="container"><div class="card"><div class="icon">🚀</div><h1>${prompt || 'Mi App'}</h1><p>App generada por Rafael Brain API</p><button onclick="action()">Comenzar</button></div></div><script src="app.js"></script></body></html>`;
    css = `*{margin:0;padding:0;box-sizing:border-box}body{background:linear-gradient(135deg,#0f172a,#1e3a8a);min-height:100vh;display:flex;justify-content:center;align-items:center;font-family:'Segoe UI',sans-serif}.container{padding:20px}.card{background:rgba(255,255,255,.07);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.1);border-radius:24px;padding:48px;text-align:center;max-width:420px;box-shadow:0 25px 80px rgba(0,0,0,.4)}.icon{font-size:4rem;margin-bottom:20px}h1{color:#fff;font-size:1.8rem;margin-bottom:12px}p{color:#94a3b8;margin-bottom:28px}button{background:#3b82f6;color:#fff;border:none;padding:14px 32px;border-radius:12px;font-size:1rem;cursor:pointer;transition:all .2s}button:hover{background:#2563eb;transform:translateY(-2px)}`;
    js = `// Acción principal de la app
function action() {
  const card = document.querySelector('.card');
  card.style.transform = 'scale(0.97)';
  setTimeout(() => card.style.transform = '', 150);
  alert('¡App lista! Personaliza este código con tu lógica de negocio.');
}`;
  }
 
  // Devuelve los tres archivos generados
  res.json({
    success: true,
    prompt,
    html,
    css,
    js,
    message: 'App generada correctamente por RAFAEL-BRAIN-API',
  });
});
 
/**
 * POST /preview
 * Devuelve una vista previa HTML completa con CSS y JS inlineados.
 */
app.post('/preview', (req, res) => {
  const { html = '', css = '', js = '' } = req.body;
 
  // Inyecta CSS y JS directamente dentro del HTML para previsualización
  let preview = html
    .replace('</head>', `<style>${css}</style></head>`)
    .replace('</body>', `<script>${js}</script></body>`);
 
  // Si no viene HTML, genera un preview de muestra
  if (!preview.includes('<!DOCTYPE')) {
    preview = `<!DOCTYPE html><html><head><style>${css}</style></head><body>${html}<script>${js}</script></body></html>`;
  }
 
  res.setHeader('Content-Type', 'text/html');
  res.send(preview);
});
 
/**
 * POST /export-pdf
 * Convierte el contenido recibido en un PDF descargable.
 */
app.post('/export-pdf', async (req, res) => {
  try {
    const { html = '', title = 'Rafael App', content = '' } = req.body;
 
    // Crea un PDF sencillo con pdf-lib
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4
    const { width, height } = page.getSize();
 
    // Título
    page.drawText('RAFAEL-BRAIN-API', { x: 50, y: height - 60, size: 24, color: rgb(0.23, 0.51, 0.96) });
    page.drawText(title, { x: 50, y: height - 100, size: 16, color: rgb(0.1, 0.1, 0.1) });
 
    // Contenido (texto plano extraído)
    const text = content || html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 2000);
    const lines = [];
    for (let i = 0; i < text.length; i += 80) lines.push(text.slice(i, i + 80));
    lines.forEach((line, idx) => {
      if (height - 140 - idx * 18 > 50) {
        page.drawText(line, { x: 50, y: height - 140 - idx * 18, size: 10, color: rgb(0.3, 0.3, 0.3) });
      }
    });
 
    // Footer
    page.drawText(`Generado por RAFAEL-BRAIN-API © ${new Date().getFullYear()}`, {
      x: 50, y: 30, size: 8, color: rgb(0.6, 0.6, 0.6),
    });
 
    const pdfBytes = await pdfDoc.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${title.replace(/\s/g,'_')}.pdf"`);
    res.send(Buffer.from(pdfBytes));
  } catch (err) {
    res.status(500).json({ error: 'Error al generar PDF', detail: err.message });
  }
});
 
/**
 * POST /export-zip
 * Empaqueta HTML, CSS, JS y README en un ZIP descargable.
 */
app.post('/export-zip', async (req, res) => {
  try {
    const { html = '', css = '', js = '', appName = 'rafael-app' } = req.body;
 
    const zip = new JSZip();
    const folder = zip.folder(appName);
 
    // Agrega archivos al ZIP
    folder.file('index.html', html || '<!DOCTYPE html><html><head><link rel="stylesheet" href="style.css"></head><body><script src="app.js"></script></body></html>');
    folder.file('style.css', css || '/* Estilos de Rafael Brain */');
    folder.file('app.js', js || '// Lógica de Rafael Brain');
    folder.file('README.md', `# ${appName}\n\nGenerado por **RAFAEL-BRAIN-API**.\n\n## Uso\nAbre \`index.html\` en tu navegador.\n\n## Token\nX-Rafael-Token: ${RAFAEL_TOKEN}\n`);
 
    const content = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${appName}.zip"`);
    res.send(content);
  } catch (err) {
    res.status(500).json({ error: 'Error al generar ZIP', detail: err.message });
  }
});
 
/**
 * POST /qr
 * Genera un código QR en base64 a partir de una URL o texto.
 */
app.post('/qr', async (req, res) => {
  try {
    const { url = 'https://rafael-brain.app', size = 300 } = req.body;
    const qrDataUrl = await QRCode.toDataURL(url, {
      width: size,
      margin: 2,
      color: { dark: '#1e40af', light: '#ffffff' },
    });
    res.json({ success: true, qr_base64: qrDataUrl, url });
  } catch (err) {
    res.status(500).json({ error: 'Error al generar QR', detail: err.message });
  }
});
 
// ══════════════════════════════════════════════════════════════
// ENDPOINTS MULTIMEDIA
// ══════════════════════════════════════════════════════════════
 
/**
 * POST /image-tools
 * Operaciones sobre imágenes: resize, filtros, anotaciones, mejorar calidad.
 * Requiere: sharp instalado. Recibe imagen en base64.
 */
app.post('/image-tools', async (req, res) => {
  const { action, image_base64, width, height, filter } = req.body;
 
  try {
    const sharp = require('sharp');
    const buffer = Buffer.from(image_base64, 'base64');
    let pipeline = sharp(buffer);
 
    switch (action) {
      case 'resize':
        // Redimensionar manteniendo relación de aspecto
        pipeline = pipeline.resize(width || 800, height || null, { fit: 'inside' });
        break;
      case 'grayscale':
        // Convertir a escala de grises
        pipeline = pipeline.grayscale();
        break;
      case 'blur':
        pipeline = pipeline.blur(5);
        break;
      case 'sharpen':
        // Mejorar nitidez de la imagen
        pipeline = pipeline.sharpen();
        break;
      case 'flip':
        pipeline = pipeline.flip();
        break;
      case 'flop':
        pipeline = pipeline.flop();
        break;
      case 'negate':
        pipeline = pipeline.negate();
        break;
      default:
        // Si no hay acción válida, retorna metadatos de la imagen
        const meta = await sharp(buffer).metadata();
        return res.json({ success: true, action: 'metadata', data: meta });
    }
 
    const result = await pipeline.toBuffer();
    res.json({ success: true, action, image_base64: result.toString('base64') });
  } catch (err) {
    res.json({
      success: false,
      error: 'Sharp no disponible o imagen inválida. Instala: npm install sharp',
      detail: err.message,
    });
  }
});
 
/**
 * POST /audio-tools
 * Operaciones de audio: recortar, convertir, quitar ruido (proxy a FFmpeg).
 * Nota: FFmpeg debe estar instalado en el servidor.
 */
app.post('/audio-tools', (req, res) => {
  const { action, input_url, options = {} } = req.body;
 
  // Genera el comando FFmpeg correspondiente a la acción solicitada
  const commands = {
    'to-mp3':    `ffmpeg -i "${input_url}" -q:a 0 output.mp3`,
    'to-wav':    `ffmpeg -i "${input_url}" output.wav`,
    'trim':      `ffmpeg -i "${input_url}" -ss ${options.start||0} -t ${options.duration||30} output.mp3`,
    'volume':    `ffmpeg -i "${input_url}" -filter:a "volume=${options.vol||1.5}" output.mp3`,
    'denoise':   `ffmpeg -i "${input_url}" -af "afftdn=nf=-25" output.mp3`,
    'speed':     `ffmpeg -i "${input_url}" -filter:a "atempo=${options.speed||1.5}" output.mp3`,
  };
 
  res.json({
    success: true,
    action,
    ffmpeg_command: commands[action] || 'Acción no reconocida',
    note: 'Ejecuta este comando en tu servidor con FFmpeg instalado. Requiere: apt install ffmpeg',
    input_url,
    options,
  });
});
 
/**
 * POST /video-tools
 * Cortar, unir, comprimir video, subtítulos automáticos.
 */
app.post('/video-tools', (req, res) => {
  const { action, input_url, options = {} } = req.body;
 
  // Genera comandos FFmpeg para operaciones de video
  const commands = {
    'cut':        `ffmpeg -i "${input_url}" -ss ${options.start||0} -t ${options.duration||10} -c copy output.mp4`,
    'compress':   `ffmpeg -i "${input_url}" -vcodec libx264 -crf 28 output.mp4`,
    'to-gif':     `ffmpeg -i "${input_url}" -vf "fps=10,scale=480:-1" output.gif`,
    'extract-audio': `ffmpeg -i "${input_url}" -q:a 0 -map a output.mp3`,
    'subtitles':  `ffmpeg -i "${input_url}" -vf subtitles=subs.srt output.mp4`,
    'merge':      `ffmpeg -f concat -safe 0 -i list.txt -c copy output.mp4`,
    'speed':      `ffmpeg -i "${input_url}" -filter:v "setpts=${1/(options.speed||2.0)}*PTS" output.mp4`,
  };
 
  res.json({
    success: true,
    action,
    ffmpeg_command: commands[action] || 'Acción no reconocida',
    note: 'Requiere FFmpeg en el servidor. Instala: apt install ffmpeg',
    input_url,
    options,
  });
});
 
/**
 * POST /pdf-tools
 * Unir, dividir, proteger, convertir PDFs.
 */
app.post('/pdf-tools', async (req, res) => {
  const { action, pdfs_base64 = [], password, page_range } = req.body;
 
  try {
    if (action === 'merge') {
      // Combina múltiples PDFs en uno solo
      const merged = await PDFDocument.create();
      for (const b64 of pdfs_base64) {
        const doc = await PDFDocument.load(Buffer.from(b64, 'base64'));
        const pages = await merged.copyPages(doc, doc.getPageIndices());
        pages.forEach(p => merged.addPage(p));
      }
      const bytes = await merged.save();
      return res.json({ success: true, action, pdf_base64: Buffer.from(bytes).toString('base64') });
    }
 
    if (action === 'info' && pdfs_base64[0]) {
      const doc = await PDFDocument.load(Buffer.from(pdfs_base64[0], 'base64'));
      return res.json({ success: true, action, pages: doc.getPageCount(), title: doc.getTitle() });
    }
 
    res.json({
      success: true,
      action,
      actions_available: ['merge','info','split','protect','ocr'],
      note: 'Algunas acciones requieren librerías adicionales como pdf2pic o Tesseract para OCR.',
    });
  } catch (err) {
    res.status(500).json({ error: 'Error en PDF tools', detail: err.message });
  }
});
 
// ══════════════════════════════════════════════════════════════
// ENDPOINTS CREATIVOS
// ══════════════════════════════════════════════════════════════
 
/**
 * POST /games
 * Genera juegos simples en HTML+JS: memoria, tetris, flappy bird.
 */
app.post('/games', (req, res) => {
  const { game = 'memory' } = req.body;
 
  const games = {
    memory: {
      name: 'Juego de Memoria',
      html: `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Memoria</title>
<style>body{background:#0f172a;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;font-family:sans-serif;color:#fff}h1{margin-bottom:20px;color:#60a5fa}.grid{display:grid;grid-template-columns:repeat(4,80px);gap:10px}.card{width:80px;height:80px;background:#1e40af;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:2rem;cursor:pointer;transition:.3s;user-select:none}.card.revealed{background:#1e3a8a}.card.hidden{opacity:0}#msg{margin-top:20px;font-size:1.2rem;color:#34d399}</style></head>
<body><h1>🧠 Juego de Memoria</h1><div class="grid" id="grid"></div><div id="msg"></div>
<script>const emojis=['🎮','🎯','🎲','🎪','🎨','🎭','🎬','🎤'];let cards=[...emojis,...emojis].sort(()=>Math.random()-.5);let flipped=[],matched=0,lock=false;
const grid=document.getElementById('grid');cards.forEach((e,i)=>{const d=document.createElement('div');d.className='card';d.dataset.idx=i;d.dataset.emoji=e;d.textContent='?';d.onclick=()=>flip(d);grid.appendChild(d);});
function flip(card){if(lock||card.classList.contains('revealed'))return;card.textContent=card.dataset.emoji;card.classList.add('revealed');flipped.push(card);if(flipped.length===2){lock=true;setTimeout(check,800);}}
function check(){const[a,b]=flipped;if(a.dataset.emoji===b.dataset.emoji){matched+=2;if(matched===cards.length)document.getElementById('msg').textContent='🎉 ¡Ganaste!';}else{a.textContent='?';b.textContent='?';a.classList.remove('revealed');b.classList.remove('revealed');}flipped=[];lock=false;}</script></body></html>`,
    },
    snake: {
      name: 'Snake',
      html: `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Snake</title>
<style>body{background:#0f172a;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;font-family:sans-serif;color:#fff}canvas{border:2px solid #3b82f6;border-radius:8px}#score{margin:10px;font-size:1.2rem;color:#60a5fa}</style></head>
<body><h1>🐍 Snake</h1><div id="score">Puntos: 0</div><canvas id="c" width="400" height="400"></canvas>
<script>const c=document.getElementById('c'),ctx=c.getContext('2d'),S=20,W=20;let snake=[{x:10,y:10}],dir={x:1,y:0},food=randomFood(),score=0,running=true;
function randomFood(){return{x:Math.floor(Math.random()*W),y:Math.floor(Math.random()*W)};}
function draw(){ctx.fillStyle='#0f172a';ctx.fillRect(0,0,400,400);ctx.fillStyle='#ef4444';ctx.fillRect(food.x*S,food.y*S,S-2,S-2);snake.forEach((s,i)=>{ctx.fillStyle=i===0?'#22c55e':'#16a34a';ctx.fillRect(s.x*S,s.y*S,S-2,S-2);});}
function update(){if(!running)return;const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};if(head.x<0||head.x>=W||head.y<0||head.y>=W||snake.some(s=>s.x===head.x&&s.y===head.y)){running=false;alert('Game Over! Puntos: '+score);return;}
snake.unshift(head);if(head.x===food.x&&head.y===food.y){score++;document.getElementById('score').textContent='Puntos: '+score;food=randomFood();}else snake.pop();}
document.addEventListener('keydown',e=>{const k={ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1},ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0}};if(k[e.key])dir=k[e.key];});
setInterval(()=>{update();draw();},150);</script></body></html>`,
    },
    tictactoe: {
      name: 'Tres en Raya',
      html: `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Tres en Raya</title>
<style>body{background:#0f172a;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;font-family:sans-serif;color:#fff}.board{display:grid;grid-template-columns:repeat(3,100px);gap:8px;margin:20px}.cell{width:100px;height:100px;background:#1e293b;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:3rem;cursor:pointer;transition:.2s}.cell:hover{background:#334155}#status{font-size:1.3rem;color:#60a5fa;margin:10px}button{margin-top:16px;padding:10px 24px;background:#3b82f6;color:#fff;border:none;border-radius:8px;font-size:1rem;cursor:pointer}</style></head>
<body><h1>⭕ Tres en Raya ✕</h1><div id="status">Turno: X</div><div class="board" id="board"></div><button onclick="reset()">Reiniciar</button>
<script>let board=Array(9).fill(''),turn='X',over=false;const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function render(){const b=document.getElementById('board');b.innerHTML='';board.forEach((v,i)=>{const c=document.createElement('div');c.className='cell';c.textContent=v;c.style.color=v==='X'?'#ef4444':'#3b82f6';c.onclick=()=>play(i);b.appendChild(c);});}
function play(i){if(board[i]||over)return;board[i]=turn;const winner=wins.find(w=>w.every(j=>board[j]===turn));if(winner){document.getElementById('status').textContent='🏆 Ganó '+turn;over=true;}else if(board.every(Boolean)){document.getElementById('status').textContent='🤝 Empate';}else{turn=turn==='X'?'O':'X';document.getElementById('status').textContent='Turno: '+turn;}render();}
function reset(){board=Array(9).fill('');turn='X';over=false;document.getElementById('status').textContent='Turno: X';render();}render();</script></body></html>`,
    },
  };
 
  const selected = games[game] || games.memory;
  res.json({ success: true, game, name: selected.name, html: selected.html });
});
 
/**
 * POST /art
 * Genera logos, diseños SVG y arte digital.
 */
app.post('/art', (req, res) => {
  const { type = 'logo', text = 'RAFAEL', colors = ['#3b82f6', '#06b6d4'], style = 'modern' } = req.body;
 
  // Genera un SVG artístico con el texto y colores proporcionados
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" width="400" height="200">
  <defs>
    <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${colors[0]};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${colors[1]||'#8b5cf6'};stop-opacity:1" />
    </linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="400" height="200" fill="#0f172a" rx="16"/>
  <circle cx="200" cy="100" r="80" fill="url(#g1)" opacity="0.15"/>
  <circle cx="200" cy="100" r="60" fill="none" stroke="url(#g1)" stroke-width="2" opacity="0.5"/>
  <text x="200" y="115" text-anchor="middle" font-family="Arial Black, sans-serif" 
        font-size="52" font-weight="900" fill="url(#g1)" filter="url(#glow)">${text}</text>
  <text x="200" y="145" text-anchor="middle" font-family="Arial, sans-serif" 
        font-size="12" fill="#64748b" letter-spacing="4">RAFAEL BRAIN API</text>
</svg>`;
 
  res.json({
    success: true,
    type,
    svg,
    svg_base64: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`,
    text,
    colors,
  });
});
 
/**
 * POST /content
 * Genera cuentos, guiones TikTok, blogs.
 */
app.post('/content', (req, res) => {
  const { type = 'blog', topic = 'tecnología', tone = 'profesional', length = 'corto' } = req.body;
 
  const templates = {
    blog: `# ${topic.charAt(0).toUpperCase()+topic.slice(1)}: Todo lo que necesitas saber\n\n## Introducción\nEn el mundo actual, **${topic}** se ha convertido en un factor determinante para el éxito profesional y personal.\n\n## ¿Por qué importa?\nLas estadísticas muestran que quienes dominan ${topic} tienen un 40% más de oportunidades laborales.\n\n## Pasos para comenzar\n1. Investigar las bases\n2. Practicar con proyectos reales\n3. Conectar con la comunidad\n\n## Conclusión\n${topic} es el futuro. Empieza hoy.\n\n*Generado por Rafael Brain API*`,
    tiktok: `🎬 GUIÓN TIKTOK: ${topic}\n\n[0-3s] Hook visual impactante\n🗣️ "¿Sabías que ${topic} puede cambiar tu vida?"\n\n[3-8s] Dato sorprendente:\n📊 "El 87% de la gente no sabe esto sobre ${topic}..."\n\n[8-15s] Desarrollo:\n✅ Punto 1: Lo más importante\n✅ Punto 2: El secreto\n✅ Punto 3: La solución\n\n[15-20s] CTA:\n🔔 "Sígueme para más contenido de ${topic}"\n💬 "Comenta qué quieres aprender"\n\n#${topic.replace(/\s/,'')} #AprendeConRafael #TikTokEdu`,
    cuento: `# El Viaje de ${topic}\n\nÉrase una vez en un mundo donde ${topic} era la llave que abría todas las puertas...\n\nHabía una joven llamada Sofía que soñaba con dominar ${topic}. Cada noche estudiaba, cada día practicaba.\n\nUn día, su perseverancia dio frutos: descubrió el secreto que nadie le había contado.\n\n"El verdadero poder de ${topic} está en compartirlo", susurró el anciano maestro.\n\nY así, Sofía se convirtió en la maestra más querida de su era.\n\n*FIN - Generado por Rafael Brain API*`,
    email: `Asunto: Propuesta sobre ${topic}\n\nEstimado/a [Nombre],\n\nEspero que se encuentre bien. Me comunico con usted para compartir una propuesta relacionada con ${topic} que podría ser de gran valor para su organización.\n\nNuestros análisis indican que implementar soluciones en ${topic} puede generar un retorno de inversión del 35% en los primeros 6 meses.\n\nMe gustaría programar una reunión de 30 minutos para presentarle los detalles.\n\n¿Estaría disponible esta semana?\n\nAtentamente,\nRafael Brain AI`,
  };
 
  res.json({
    success: true,
    type,
    topic,
    tone,
    content: templates[type] || templates.blog,
    word_count: (templates[type] || templates.blog).split(' ').length,
  });
});
 
/**
 * POST /utilities
 * Herramientas de utilidad: TRM Colombia, validador cédula, generador contraseñas.
 */
app.post('/utilities', async (req, res) => {
  const { action, value = '', options = {} } = req.body;
 
  switch (action) {
    // ── Conversor de monedas (usa tasa fija como fallback) ─────────────────────
    case 'currency': {
      const trm = options.trm || 4150; // TRM de referencia
      const amount = parseFloat(value) || 1;
      const from = options.from || 'USD';
      const to = options.to || 'COP';
      let result;
      if (from === 'USD' && to === 'COP') result = amount * trm;
      else if (from === 'COP' && to === 'USD') result = amount / trm;
      else result = amount;
      return res.json({ success: true, action, from, to, input: amount, result: Math.round(result * 100) / 100, trm_referencia: trm });
    }
 
    // ── Validador de cédula colombiana ─────────────────────────────────────────
    case 'validate-cedula': {
      const num = String(value).replace(/\D/g, '');
      const valid = num.length >= 6 && num.length <= 10 && /^\d+$/.test(num);
      return res.json({
        success: true, action,
        cedula: num,
        valid,
        message: valid ? '✅ Formato de cédula válido' : '❌ Formato inválido (6-10 dígitos)',
        digits: num.length,
      });
    }
 
    // ── Generador de contraseñas seguras ───────────────────────────────────────
    case 'password': {
      const len = parseInt(options.length) || 16;
      const useSymbols = options.symbols !== false;
      const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789' + (useSymbols ? '!@#$%^&*()_+-=[]{}|;:,.<>?' : '');
      let pwd = '';
      for (let i = 0; i < len; i++) pwd += chars[Math.floor(Math.random() * chars.length)];
      const strength = len >= 16 && useSymbols ? 'Muy fuerte' : len >= 12 ? 'Fuerte' : 'Moderada';
      return res.json({ success: true, action, password: pwd, length: len, strength });
    }
 
    // ── Generador de UUID ──────────────────────────────────────────────────────
    case 'uuid': {
      const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
      });
      return res.json({ success: true, action, uuid });
    }
 
    // ── Conversor de texto ─────────────────────────────────────────────────────
    case 'text-transform': {
      const transforms = {
        upper: value.toUpperCase(),
        lower: value.toLowerCase(),
        title: value.replace(/\w\S*/g, t => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()),
        reverse: value.split('').reverse().join(''),
        slug: value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        base64: Buffer.from(value).toString('base64'),
      };
      return res.json({ success: true, action, input: value, results: transforms });
    }
 
    default:
      return res.json({
        success: true,
        actions_available: ['currency','validate-cedula','password','uuid','text-transform'],
        note: 'Pasa "action" con uno de los valores disponibles',
      });
  }
});
 
// ─── Ruta raíz: Frontend Integrado ────────────────────────────────────────────
app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generador de Apps de Rafael</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;600;700;800&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  <style>
    /* ── Variables de diseño ────────────────────────────── */
    :root {
      --bg: #0f172a;
      --surface: #1e293b;
      --surface2: #334155;
      --accent: #3b82f6;
      --accent2: #06b6d4;
      --success: #22c55e;
      --text: #f1f5f9;
      --muted: #64748b;
      --border: rgba(255,255,255,0.08);
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: 'Space Grotesk', sans-serif;
      min-height: 100vh;
      background-image: radial-gradient(ellipse at 20% 20%, rgba(59,130,246,0.08) 0%, transparent 60%),
                        radial-gradient(ellipse at 80% 80%, rgba(6,182,212,0.06) 0%, transparent 60%);
    }
 
    /* ── Header ─────────────────────────────────────────── */
    .header {
      padding: 24px 32px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 16px;
      backdrop-filter: blur(12px);
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(15,23,42,0.85);
    }
    .logo { font-size: 1.8rem; }
    .header h1 { font-size: 1.4rem; font-weight: 800; background: linear-gradient(135deg, var(--accent), var(--accent2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .header small { color: var(--muted); font-size: 0.75rem; font-family: 'Fira Code', monospace; }
    .token-badge {
      margin-left: auto;
      background: rgba(59,130,246,0.1);
      border: 1px solid rgba(59,130,246,0.3);
      color: var(--accent2);
      padding: 6px 14px;
      border-radius: 99px;
      font-family: 'Fira Code', monospace;
      font-size: 0.78rem;
    }
 
    /* ── Layout ──────────────────────────────────────────── */
    .main { max-width: 1100px; margin: 0 auto; padding: 40px 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    @media(max-width:768px){ .main { grid-template-columns: 1fr; } }
 
    /* ── Paneles ─────────────────────────────────────────── */
    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 28px;
    }
    .panel-title {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--muted);
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
 
    /* ── Textarea ────────────────────────────────────────── */
    textarea {
      width: 100%;
      background: var(--bg);
      border: 1.5px solid var(--border);
      border-radius: 12px;
      color: var(--text);
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.95rem;
      padding: 16px;
      resize: vertical;
      min-height: 120px;
      transition: border-color 0.2s;
      line-height: 1.6;
    }
    textarea:focus { outline: none; border-color: var(--accent); }
    textarea::placeholder { color: var(--muted); }
 
    /* ── Botones ─────────────────────────────────────────── */
    .btn-group { display: flex; gap: 10px; margin-top: 16px; flex-wrap: wrap; }
    .btn {
      padding: 12px 22px;
      border-radius: 10px;
      border: none;
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 700;
      font-size: 0.875rem;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 7px;
    }
    .btn:active { transform: scale(0.96); }
    .btn-primary { background: linear-gradient(135deg, var(--accent), var(--accent2)); color: #fff; flex: 1; justify-content: center; }
    .btn-primary:hover { opacity: 0.9; transform: translateY(-1px); }
    .btn-secondary { background: var(--surface2); color: var(--text); }
    .btn-secondary:hover { background: #475569; }
    .btn-success { background: rgba(34,197,94,0.15); color: var(--success); border: 1px solid rgba(34,197,94,0.3); }
 
    /* ── Tabs ────────────────────────────────────────────── */
    .tabs { display: flex; gap: 4px; margin-bottom: 16px; background: var(--bg); padding: 4px; border-radius: 10px; }
    .tab { flex: 1; padding: 8px; background: none; border: none; color: var(--muted); cursor: pointer; border-radius: 7px; font-family: 'Space Grotesk', sans-serif; font-size: 0.8rem; font-weight: 600; transition: all 0.2s; }
    .tab.active { background: var(--surface2); color: var(--text); }
 
    /* ── Code output ─────────────────────────────────────── */
    .code-block {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
      font-family: 'Fira Code', monospace;
      font-size: 0.8rem;
      color: #94a3b8;
      min-height: 200px;
      max-height: 360px;
      overflow-y: auto;
      white-space: pre-wrap;
      line-height: 1.7;
      position: relative;
    }
    .code-block.html-color { color: #f97316; }
    .code-block.css-color  { color: #a78bfa; }
    .code-block.js-color   { color: #fbbf24; }
 
    /* ── Chips de endpoints ──────────────────────────────── */
    .endpoints { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
    .chip {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 6px 12px;
      font-size: 0.72rem;
      font-family: 'Fira Code', monospace;
      color: var(--accent2);
      cursor: pointer;
      transition: all 0.15s;
    }
    .chip:hover { border-color: var(--accent); background: rgba(59,130,246,0.08); }
 
    /* ── Status bar ──────────────────────────────────────── */
    .status { margin-top: 12px; padding: 10px 14px; border-radius: 8px; font-size: 0.82rem; display: none; }
    .status.ok { background: rgba(34,197,94,0.1); color: var(--success); border: 1px solid rgba(34,197,94,0.2); display: block; }
    .status.err { background: rgba(239,68,68,0.1); color: #f87171; border: 1px solid rgba(239,68,68,0.2); display: block; }
    .status.loading { background: rgba(59,130,246,0.1); color: var(--accent); border: 1px solid rgba(59,130,246,0.2); display: block; }
 
    /* ── Spinner ─────────────────────────────────────────── */
    .spin { display: inline-block; animation: spin 1s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
 
    /* ── Grid de skills ──────────────────────────────────── */
    .skills-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px; }
    .skill-card {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
    }
    .skill-card:hover { border-color: var(--accent); transform: translateY(-2px); }
    .skill-icon { font-size: 1.8rem; margin-bottom: 6px; }
    .skill-name { font-size: 0.72rem; color: var(--muted); font-weight: 600; }
 
    /* ── Scrollbar ───────────────────────────────────────── */
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: var(--bg); }
    ::-webkit-scrollbar-thumb { background: var(--surface2); border-radius: 3px; }
 
    /* ── Preview iframe ──────────────────────────────────── */
    #preview-frame { width:100%; height:300px; border:none; border-radius:12px; background:#fff; display:none; }
  </style>
</head>
<body>
 
<!-- ═══════════════ HEADER ═══════════════ -->
<header class="header">
  <span class="logo">🧠</span>
  <div>
    <h1>Generador de Apps de Rafael</h1>
    <small>RAFAEL-BRAIN-API v1.0 · Express.js</small>
  </div>
  <div class="token-badge">🔑 Token: 72141621</div>
</header>
 
<!-- ═══════════════ MAIN ═══════════════ -->
<div class="main">
 
  <!-- Panel Izquierdo: Input -->
  <div>
    <div class="panel">
      <div class="panel-title">⚡ Generador de Apps</div>
 
      <!-- Campo de instrucciones -->
      <textarea id="prompt" placeholder="Describe tu app... ej: Quiero una calculadora con fondo azul"></textarea>
 
      <!-- Botones principales -->
      <div class="btn-group">
        <button class="btn btn-primary" onclick="generateApp()">
          <span>🚀</span> Generar App
        </button>
        <button class="btn btn-secondary" onclick="copyCode()">📋 Copiar</button>
        <button class="btn btn-secondary" onclick="showPreview()">👁️ Preview</button>
      </div>
      <div class="btn-group">
        <button class="btn btn-secondary" onclick="exportZip()">📦 ZIP</button>
        <button class="btn btn-secondary" onclick="exportPdf()">📄 PDF</button>
        <button class="btn btn-secondary" onclick="genQR()">🔗 QR</button>
      </div>
 
      <!-- Status message -->
      <div class="status" id="status"></div>
 
      <!-- Endpoints rápidos -->
      <div class="panel-title" style="margin-top:24px">🛠️ Endpoints Disponibles</div>
      <div class="endpoints" id="endpoints">
        <div class="chip" onclick="quickTest('/generate-app')">/generate-app</div>
        <div class="chip" onclick="quickTest('/games')">/games</div>
        <div class="chip" onclick="quickTest('/utilities')">/utilities</div>
        <div class="chip" onclick="quickTest('/content')">/content</div>
        <div class="chip" onclick="quickTest('/art')">/art</div>
        <div class="chip" onclick="quickTest('/qr')">/qr</div>
        <div class="chip" onclick="window.open('/docs')">/docs 📖</div>
      </div>
    </div>
 
    <!-- Panel de Skills -->
    <div class="panel" style="margin-top:24px">
      <div class="panel-title">🎯 Skills Rápidos</div>
      <div class="skills-grid" id="skills-grid"></div>
    </div>
  </div>
 
  <!-- Panel Derecho: Output -->
  <div>
    <div class="panel" style="height: fit-content">
      <div class="panel-title">💻 Código Generado</div>
 
      <!-- Tabs HTML / CSS / JS -->
      <div class="tabs">
        <button class="tab active" id="tab-html" onclick="switchTab('html')">HTML</button>
        <button class="tab" id="tab-css" onclick="switchTab('css')">CSS</button>
        <button class="tab" id="tab-js" onclick="switchTab('js')">JS</button>
        <button class="tab" id="tab-raw" onclick="switchTab('raw')">RAW JSON</button>
      </div>
 
      <!-- Bloque de código -->
      <div class="code-block html-color" id="code-output">// Tu código aparecerá aquí...\n// Escribe un prompt y haz clic en "Generar App"</div>
 
      <!-- Vista previa -->
      <iframe id="preview-frame"></iframe>
    </div>
 
    <!-- Panel de QR -->
    <div class="panel" id="qr-panel" style="margin-top:24px; display:none; text-align:center;">
      <div class="panel-title">🔗 Código QR</div>
      <img id="qr-img" style="max-width:200px; border-radius:12px;" />
    </div>
  </div>
 
</div>
 
<!-- ═══════════════ SCRIPT ═══════════════ -->
<script>
  // ── Estado global de la app ──────────────────────────────
  const API_BASE = window.location.origin;
  const TOKEN = '72141621';
  let lastResult = null;
  let currentTab = 'html';
 
  // ── Headers de autenticación ──────────────────────────────
  const headers = { 'Content-Type': 'application/json', 'X-Rafael-Token': TOKEN };
 
  // ── Skills de muestra para el panel ──────────────────────
  const SKILLS = [
    { icon:'🎮', nombre:'Juego Memoria', prompt:'Genera un juego de memoria con emojis' },
    { icon:'🔐', nombre:'Contraseña', prompt:'Genera una contraseña segura de 20 caracteres' },
    { icon:'📝', nombre:'Blog IA', prompt:'Genera un blog sobre inteligencia artificial' },
    { icon:'🧮', nombre:'Calculadora', prompt:'Quiero una calculadora científica con fondo azul' },
    { icon:'✅', nombre:'Lista Tareas', prompt:'Una lista de tareas con animaciones' },
    { icon:'🐍', nombre:'Snake', prompt:'Genera el juego snake' },
    { icon:'🎨', nombre:'Logo SVG', prompt:'Genera un logo moderno' },
    { icon:'💱', nombre:'TRM', prompt:'Convierte 100 USD a pesos colombianos' },
  ];
 
  // ── Renderiza los skills en el panel ─────────────────────
  function renderSkills() {
    const grid = document.getElementById('skills-grid');
    grid.innerHTML = SKILLS.map(s => \`
      <div class="skill-card" onclick="useSkill('\${s.prompt}')">
        <div class="skill-icon">\${s.icon}</div>
        <div class="skill-name">\${s.nombre}</div>
      </div>\`).join('');
  }
 
  // ── Carga un skill en el textarea ─────────────────────────
  function useSkill(prompt) {
    document.getElementById('prompt').value = prompt;
    document.getElementById('prompt').focus();
  }
 
  // ── Muestra un mensaje de estado ─────────────────────────
  function setStatus(msg, type='ok') {
    const el = document.getElementById('status');
    el.textContent = msg;
    el.className = 'status ' + type;
  }
 
  // ── Cambia entre tabs HTML/CSS/JS/RAW ────────────────────
  function switchTab(tab) {
    currentTab = tab;
    ['html','css','js','raw'].forEach(t => {
      document.getElementById('tab-'+t).classList.toggle('active', t===tab);
    });
    updateCodeDisplay();
  }
 
  // ── Actualiza el bloque de código según el tab activo ────
  function updateCodeDisplay() {
    const el = document.getElementById('code-output');
    if (!lastResult) return;
    const colors = { html:'html-color', css:'css-color', js:'js-color', raw:'' };
    el.className = 'code-block ' + (colors[currentTab] || '');
    if (currentTab === 'raw') el.textContent = JSON.stringify(lastResult, null, 2);
    else el.textContent = lastResult[currentTab] || '// Sin contenido';
  }
 
  // ── Genera la app llamando al endpoint /generate-app ─────
  async function generateApp() {
    const prompt = document.getElementById('prompt').value.trim();
    if (!prompt) { setStatus('⚠️ Escribe un prompt primero', 'err'); return; }
 
    setStatus('⟳ Generando tu app...', 'loading');
    document.getElementById('preview-frame').style.display = 'none';
 
    try {
      const res = await fetch(API_BASE + '/generate-app', {
        method: 'POST', headers,
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      lastResult = data;
      updateCodeDisplay();
      setStatus('✅ App generada correctamente · Token: ' + TOKEN);
    } catch(e) {
      setStatus('❌ Error: ' + e.message, 'err');
    }
  }
 
  // ── Copia el código al portapapeles ──────────────────────
  function copyCode() {
    if (!lastResult) { setStatus('⚠️ Genera una app primero', 'err'); return; }
    const text = currentTab === 'raw'
      ? JSON.stringify(lastResult, null, 2)
      : (lastResult[currentTab] || '');
    navigator.clipboard.writeText(text);
    setStatus('📋 Código copiado al portapapeles');
  }
 
  // ── Muestra la vista previa en el iframe ─────────────────
  async function showPreview() {
    if (!lastResult) { setStatus('⚠️ Genera una app primero', 'err'); return; }
    setStatus('⟳ Cargando vista previa...', 'loading');
    try {
      const res = await fetch(API_BASE + '/preview', {
        method: 'POST', headers,
        body: JSON.stringify({ html: lastResult.html, css: lastResult.css, js: lastResult.js }),
      });
      const html = await res.text();
      const frame = document.getElementById('preview-frame');
      frame.style.display = 'block';
      frame.srcdoc = html;
      setStatus('👁️ Vista previa cargada');
    } catch(e) {
      setStatus('❌ Error al cargar preview: ' + e.message, 'err');
    }
  }
 
  // ── Descarga el proyecto como ZIP ────────────────────────
  async function exportZip() {
    if (!lastResult) { setStatus('⚠️ Genera una app primero', 'err'); return; }
    setStatus('⟳ Preparando ZIP...', 'loading');
    try {
      const res = await fetch(API_BASE + '/export-zip', {
        method: 'POST', headers,
        body: JSON.stringify({ html: lastResult.html, css: lastResult.css, js: lastResult.js, appName: 'rafael-app' }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'rafael-app.zip'; a.click();
      setStatus('📦 ZIP descargado correctamente');
    } catch(e) {
      setStatus('❌ Error ZIP: ' + e.message, 'err');
    }
  }
 
  // ── Exporta el resultado como PDF ────────────────────────
  async function exportPdf() {
    if (!lastResult) { setStatus('⚠️ Genera una app primero', 'err'); return; }
    setStatus('⟳ Generando PDF...', 'loading');
    try {
      const res = await fetch(API_BASE + '/export-pdf', {
        method: 'POST', headers,
        body: JSON.stringify({ html: lastResult.html, title: 'Rafael App' }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'rafael-app.pdf'; a.click();
      setStatus('📄 PDF descargado');
    } catch(e) {
      setStatus('❌ Error PDF: ' + e.message, 'err');
    }
  }
 
  // ── Genera QR para compartir ─────────────────────────────
  async function genQR() {
    const url = prompt('URL para el QR:', 'https://rafael-brain.app');
    if (!url) return;
    setStatus('⟳ Generando QR...', 'loading');
    try {
      const res = await fetch(API_BASE + '/qr', {
        method: 'POST', headers,
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      document.getElementById('qr-img').src = data.qr_base64;
      document.getElementById('qr-panel').style.display = 'block';
      setStatus('🔗 QR generado para: ' + url);
    } catch(e) {
      setStatus('❌ Error QR: ' + e.message, 'err');
    }
  }
 
  // ── Test rápido de un endpoint ────────────────────────────
  function quickTest(endpoint) {
    const examples = {
      '/generate-app': 'Quiero una calculadora con fondo azul',
      '/games': 'Juego de memoria',
      '/utilities': 'Genera una contraseña segura',
      '/content': 'Blog sobre inteligencia artificial',
      '/art': 'Logo para mi empresa Rafael Tech',
      '/qr': '',
    };
    if (endpoint === '/docs') { window.open('/docs'); return; }
    if (endpoint === '/qr') { genQR(); return; }
    const p = examples[endpoint] || 'Test de ' + endpoint;
    document.getElementById('prompt').value = p;
    generateApp();
  }
 
  // ── Inicialización ────────────────────────────────────────
  renderSkills();
</script>
</body>
</html>`);
});
 
// ─── Health Check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', api: 'RAFAEL-BRAIN-API', version: '1.0.0', token_required: true });
});
 
// ─── 404 Handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint no encontrado', available_docs: '/docs' });
});
 
// ─── Inicio del servidor ───────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🧠 RAFAEL-BRAIN-API corriendo en http://localhost:${PORT}`);
  console.log(`📖 Documentación Swagger: http://localhost:${PORT}/docs`);
  console.log(`🔑 Token requerido: X-Rafael-Token: ${RAFAEL_TOKEN}\n`);
});
 
module.exports = app;