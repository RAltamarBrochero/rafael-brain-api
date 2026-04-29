# 🧠 RAFAEL-BRAIN-API

> **API REST maestra** del **Generador de Apps de Rafael**  
> Token personal: `72141621` · Express.js · Node.js 18+

---

## 🚀 Instalación rápida

```bash
# 1. Clona o descarga el proyecto
git clone <tu-repo> rafael-brain-api
cd rafael-brain-api

# 2. Instala dependencias
npm install

# 3. Configura el entorno
cp .env.example .env
# Edita .env si quieres cambiar el puerto u otras variables

# 4. Inicia el servidor
npm start

# → API disponible en: http://localhost:3000
# → Documentación en:  http://localhost:3000/docs
# → Frontend en:       http://localhost:3000
```

---

## 🔑 Autenticación

Todas las rutas requieren el header:

```http
X-Rafael-Token: 72141621
```

**Respuesta si el token es incorrecto:**
```json
{ "error": "Acceso denegado" }
```

---

## 📡 Endpoints

### Core
| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/generate-app` | Genera HTML+CSS+JS desde un prompt |
| `POST` | `/preview` | Vista previa HTML renderizada |
| `POST` | `/export-pdf` | Exportar resultado como PDF |
| `POST` | `/export-zip` | Descargar proyecto en ZIP |
| `POST` | `/qr` | Generar código QR |

### Multimedia
| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/image-tools` | Resize, filtros, mejorar calidad |
| `POST` | `/audio-tools` | Recortar, convertir, FFmpeg |
| `POST` | `/video-tools` | Cortar, comprimir, subtítulos |
| `POST` | `/pdf-tools` | Unir, dividir, proteger PDFs |

### Creativos
| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/games` | Generar juegos (memoria, snake, tic-tac-toe) |
| `POST` | `/art` | Crear logos y diseños SVG |
| `POST` | `/content` | Blogs, guiones TikTok, cuentos |
| `POST` | `/utilities` | TRM, cédula, contraseñas, UUID |

---

## 📋 Ejemplos de uso

### Generar una calculadora
```bash
curl -X POST http://localhost:3000/generate-app \
  -H "X-Rafael-Token: 72141621" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Quiero una calculadora con fondo azul"}'
```

### Generar un juego
```bash
curl -X POST http://localhost:3000/games \
  -H "X-Rafael-Token: 72141621" \
  -H "Content-Type: application/json" \
  -d '{"game": "snake"}'
```

### Generar contraseña segura
```bash
curl -X POST http://localhost:3000/utilities \
  -H "X-Rafael-Token: 72141621" \
  -H "Content-Type: application/json" \
  -d '{"action": "password", "options": {"length": 20, "symbols": true}}'
```

### Convertir moneda (TRM Colombia)
```bash
curl -X POST http://localhost:3000/utilities \
  -H "X-Rafael-Token: 72141621" \
  -H "Content-Type: application/json" \
  -d '{"action": "currency", "value": "100", "options": {"from": "USD", "to": "COP", "trm": 4150}}'
```

### Generar QR
```bash
curl -X POST http://localhost:3000/qr \
  -H "X-Rafael-Token: 72141621" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://rafael-brain.app", "size": 300}'
```

### Exportar como ZIP
```bash
curl -X POST http://localhost:3000/export-zip \
  -H "X-Rafael-Token: 72141621" \
  -H "Content-Type: application/json" \
  -d '{"html": "<!DOCTYPE html>...", "css": "...", "js": "...", "appName": "mi-app"}' \
  -o mi-app.zip
```

---

## 🏗️ Arquitectura

```
rafael-brain-api/
├── server.js          ← Servidor principal (todo en uno)
├── package.json       ← Dependencias
├── .env.example       ← Variables de entorno de ejemplo
├── .env               ← Tu configuración local (NO subir a git)
└── README.md          ← Este archivo
```

**Stack:**
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **PDF:** pdf-lib
- **ZIP:** JSZip
- **QR:** qrcode
- **Imágenes:** Sharp
- **Multimedia:** FFmpeg (externo, comandos generados)
- **Docs:** Swagger UI

---

## 🎮 Juegos disponibles

| ID | Juego | Descripción |
|----|-------|-------------|
| `memory` | Juego de Memoria | Encuentra los pares de emojis |
| `snake` | Snake | Clásico juego de la serpiente |
| `tictactoe` | Tres en Raya | Juega contra un amigo |

---

## 🛠️ Acciones de /utilities

| Action | Descripción | Parámetros |
|--------|-------------|------------|
| `currency` | Conversor de monedas | `value`, `options.from`, `options.to`, `options.trm` |
| `validate-cedula` | Validar cédula colombiana | `value` |
| `password` | Generar contraseña segura | `options.length`, `options.symbols` |
| `uuid` | Generar UUID v4 | — |
| `text-transform` | Transformar texto | `value` |

---

## 🎨 Acciones de /image-tools

Requiere imagen en `base64` y Sharp instalado.

| Action | Descripción |
|--------|-------------|
| `resize` | Redimensionar (parámetros: `width`, `height`) |
| `grayscale` | Escala de grises |
| `blur` | Difuminar |
| `sharpen` | Mejorar nitidez |
| `flip` | Voltear vertical |
| `flop` | Voltear horizontal |
| `negate` | Invertir colores |

---

## 📝 Tipos de /content

| type | Descripción |
|------|-------------|
| `blog` | Artículo de blog con estructura SEO |
| `tiktok` | Guión para video TikTok |
| `cuento` | Cuento corto narrativo |
| `email` | Email profesional |

---

## 🔐 Seguridad

- Token único personal: `72141621`
- Defínelo en `.env` como `RAFAEL_TOKEN=72141621`
- Cada request debe incluir `X-Rafael-Token: 72141621`
- CORS abierto (configurable en producción)

---

## 📖 Documentación Swagger

Disponible en: `http://localhost:3000/docs`

---

## 🤝 Créditos

**RAFAEL-BRAIN-API** — Desarrollado por Rafael  
Token personal: `72141621`  
Versión: 1.0.0
