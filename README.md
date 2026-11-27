<div align="center">

# ⚖️ LexPeru AI

### Inteligencia jurídica para todos. Derecho peruano, explicado con claridad.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Node](https://img.shields.io/badge/Node-%3E%3D20-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)

**PWA full-stack** de orientación legal automatizada basada en el **Código Civil**, el **Código Penal** y normas laborales del Perú.

</div>

---

> **Aviso importante:** LexPeru AI ofrece **orientación informativa**. No constituye asesoría legal formal ni reemplaza a un abogado habilitado. Verifica siempre la normativa vigente y sus fuentes oficiales antes de tomar decisiones legales.

---

## ✨ Qué hace

LexPeru AI convierte un relato en lenguaje natural en una **ruta jurídica accionable**:

1. **Admisión del caso** — el usuario describe su situación en lenguaje cotidiano.
2. **Detección del área** — civil, penal, laboral, familia, constitucional o administrativo.
3. **RAG léxico** — recupera artículos reales de la base legal y evita citar normas inventadas.
4. **Análisis con IA** — Gemini estructura resumen, entidades, riesgo, vía procesal y recomendaciones.
5. **Motor local de respaldo** — si no hay API key o Gemini falla, la app sigue funcionando.
6. **Ruta procesal interactiva** — pasos, plazos, autoridades y estado.
7. **Borradores descargables** — cartas, demandas, denuncias y solicitudes en PDF.
8. **PWA instalable** — tema claro/oscuro, cache offline y experiencia móvil.

---

## 🧩 Highlights

| Capacidad | Detalle |
| --- | --- |
| **IA con control** | Prompt con IDs permitidos y validación de artículos para reducir alucinaciones. |
| **Fallback inteligente** | Gemini → modelos de respaldo → motor local determinista. Sin key también funciona. |
| **Auth robusta** | JWT de acceso en cookie `httpOnly` + refresh token opaco hasheado con rotación. |
| **Aislamiento de datos** | Casos y documentos filtrados por `userId` en cada consulta. |
| **Base legal sembrada** | 8 categorías, 51 artículos y 47 plantillas de pasos procesales. |
| **PDF serverless** | PDFKit directo en la función, sin Chromium. |
| **PWA real** | Manifest, service worker, iconos, shortcuts y navegación offline del shell. |
| **Deploy simple** | Frontend estático + API serverless en Vercel desde un solo repositorio. |

---

## 🏗️ Arquitectura

```mermaid
flowchart LR
    U[Usuario] --> W[React + Vite PWA]
    W -->|/api/*| F[Vercel Function / Express]
    F --> A[Auth JWT + cookies]
    F --> R[RAG léxico]
    F --> G[Gemini API]
    F --> M[Motor local]
    F --> P[Prisma]
    P --> D[(Neon PostgreSQL)]
    F --> PDF[PDFKit]
```

### Stack

| Capa | Tecnologías |
| --- | --- |
| Frontend | React 18, Vite 6, Tailwind CSS 3, Zustand, React Router, Recharts, Lucide |
| Backend | Node.js 20+, Express 4 (ESM), Zod, Helmet, CORS, express-rate-limit |
| Datos | Prisma 5 + PostgreSQL serverless (Neon) |
| IA | Gemini API (`gemini-3.8-flash`) con fallback local |
| Documentos | PDFKit en servidor |
| Auth | JWT access + refresh tokens hasheados en base de datos |
| Deploy | Vercel: `client/dist` + `api/index.js` |

---

## 🚀 Inicio rápido

### 1. Requisitos

- Node.js **20+** (recomendado 22)
- npm **9+**
- Cuenta en [Neon](https://neon.tech/) para PostgreSQL
- Opcional: API key de [Google AI Studio](https://aistudio.google.com/apikey)

### 2. Clonar e instalar

```bash
git clone https://github.com/ihvalverde/LexPeru-AI.git
cd LexPeru-AI
npm install
```

### 3. Configurar entorno

```bash
cp .env.example .env
cp server/.env.example server/.env
```

Completa `DATABASE_URL`, `DIRECT_URL`, `JWT_ACCESS_SECRET` y `JWT_REFRESH_SECRET`.

> Genera secretos con: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### 4. Base de datos

```bash
npm run db:push
npm run db:seed
```

Para crear el **usuario demo solo en local**:

```bash
SEED_DEMO_USER=true npm run db:seed
```

La contraseña se genera automáticamente y se imprime en la terminal. Puedes fijarla con `DEMO_PASSWORD="..."` si lo prefieres. **Nunca actives el demo en producción.**

### 5. Ejecutar

```bash
npm run dev
```

- Web: `http://localhost:5173`
- API: `http://localhost:4000/api`
- Health: `http://localhost:4000/api/health`

---

## 🔐 Variables de entorno

| Variable | Requerida | Uso |
| --- | --- | --- |
| `DATABASE_URL` | Sí | Conexión pooled de Neon para runtime. |
| `DIRECT_URL` | Recomendada | Conexión directa para `db push`, migraciones y seed. |
| `JWT_ACCESS_SECRET` | Sí | Firma del token de acceso (mínimo 32 caracteres en producción). |
| `JWT_REFRESH_SECRET` | Sí | Validación adicional del esquema de sesiones. |
| `ACCESS_TOKEN_TTL` | No | Duración del access token. Default: `15m`. |
| `REFRESH_TOKEN_DAYS` | No | Duración del refresh token. Default: `7`. |
| `GEMINI_API_KEY` | No | Si falta, se usa el motor local. |
| `GEMINI_MODEL` | No | Default: `gemini-3.8-flash`. |
| `GEMINI_FALLBACK_MODELS` | No | Default: `gemini-3.6-flash,gemini-3.5-flash-lite`. |
| `AI_TIMEOUT_MS` | No | Timeout de Gemini. Default: `45000`. |
| `CLIENT_URL` | Sí en producción | Origen permitido por CORS y cookies. |
| `NODE_ENV` | Recomendado en producción | Activa validaciones estrictas; también se detecta `VERCEL_ENV=production`. |
| `SEED_DEMO_USER` | No | `true` crea el usuario demo **solo en local**. |
| `DEMO_PASSWORD` | No | Password opcional para el usuario demo local. |
| `VITE_API_URL` | No | Solo si el frontend consume una API externa; en Vercel usa `/api`. |

---

## 📜 Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | API + web en paralelo. |
| `npm run dev:server` | Solo Express con nodemon. |
| `npm run dev:client` | Solo Vite. |
| `npm run build` | Genera Prisma Client y compila el frontend. |
| `npm start` | Servidor Express en producción. |
| `npm test` | Pruebas unitarias del backend (`node:test`). |
| `npm run prisma:generate` | Regenera Prisma Client. |
| `npm run db:push` | Sincroniza el schema con Neon. |
| `npm run db:migrate` | Migración de desarrollo. |
| `npm run db:seed` | Carga categorías, artículos y plantillas. |
| `npm run db:studio` | Prisma Studio. |

---

## 🧪 Verificación

```bash
npm test
npm run build
```

Las pruebas cubren detección de área, generación de PDF, fallback de Gemini, generación de documentos y progreso de pasos procesales.

---

## 🌐 API

Base: `/api`

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/health` | Estado de API, base de datos y motor IA. |
| `POST` | `/auth/register` | Registro y sesión. |
| `POST` | `/auth/login` | Login con cookies `httpOnly`. |
| `POST` | `/auth/refresh` | Rotación de refresh token. |
| `POST` | `/auth/logout` | Cierre de sesión y revocación. |
| `GET` / `PATCH` | `/auth/me` | Perfil del usuario. |
| `GET` | `/legal/categories` | Categorías con conteo de artículos. |
| `GET` | `/legal/articles` | Búsqueda, filtros y paginación. |
| `GET` | `/legal/stats` | Estadísticas de la base legal. |
| `POST` | `/cases` | Admisión y análisis del caso. |
| `GET` | `/cases` | Listado del usuario. |
| `GET` | `/cases/stats` | Métricas del panel. |
| `GET` / `PATCH` / `DELETE` | `/cases/:id` | Detalle, estado y eliminación. |
| `POST` | `/cases/:id/analyze` | Reanalizar caso. |
| `PATCH` | `/cases/:id/steps/:stepId` | Actualizar paso procesal. |
| `POST` | `/cases/:id/messages` | Chat legal del caso. |
| `POST` | `/cases/:id/documents` | Generar borrador. |
| `GET` | `/documents` | Documentos del usuario. |
| `GET` | `/documents/:id/pdf` | Descargar PDF. |

Todas las rutas excepto `health`, `legal` y `auth` requieren sesión.

---

## 🛡️ Seguridad

- Contraseñas con **bcrypt**.
- Access token JWT de corta duración y refresh token **opaco hasheado (SHA-256)** con rotación y detección de reuso.
- Cookies `httpOnly`, `secure` en producción y `SameSite=Lax`.
- Validación de entrada con **Zod** y errores centralizados.
- Respuestas `/api` con `Cache-Control: no-store`; el service worker nunca cachea la API.
- Aislamiento estricto de casos y documentos por usuario.
- Rate limiting en login, registro y análisis.

> Para un despliegue con usuarios reales, añade CSP, token CSRF y rate limiting distribuido. La versión actual está pensada para demo/portafolio y uso controlado.

---

## ☁️ Despliegue en Vercel

1. Importa este repositorio en Vercel: **Add New → Project → Import**.
2. Deja la configuración detectada desde `vercel.json`.
   > En **Project Settings → Root Directory** debe quedar en la raíz del repositorio, no en `client`. Si Vercel detecta `client` como raíz, `npm run prisma:generate` se ejecuta en el workspace equivocado y el build falla.
3. Agrega estas **Environment Variables**:

```text
DATABASE_URL
DIRECT_URL
JWT_ACCESS_SECRET
JWT_REFRESH_SECRET
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_DAYS=7
GEMINI_API_KEY
GEMINI_MODEL=gemini-3.8-flash
GEMINI_FALLBACK_MODELS=gemini-3.6-flash,gemini-3.5-flash-lite
NODE_ENV=production
CLIENT_URL=https://TU-DOMINIO.vercel.app
```

> Las herramientas de build están en `dependencies` para que `npm install` las instale aunque `NODE_ENV=production`. La app también interpreta `VERCEL_ENV=production`.

4. Despliega. El build ejecuta `prisma generate` y compila `client/dist`.
5. Si la base está vacía, ejecuta desde tu máquina apuntando a la BD de producción:

```bash
npm run db:push
npm run db:seed
```

> No configuremos `SEED_DEMO_USER=true` en Vercel. El seed de producción solo cargará el contenido legal.

### Cómo funciona el routing

- `/api/(.*)` se reescribe a `api/index.js` conservando la ruta interna.
- El resto de rutas sirven `index.html` para que React Router funcione.
- `/sw.js` se sirve con `must-revalidate` para actualizar la PWA.

---

## 🧯 Solución de problemas

| Síntoma | Solución |
| --- | --- |
| `P1001: Can't reach database server` | Revisa `DATABASE_URL`, `sslmode=require` y que Neon no esté suspendido. |
| `Environment variable not found: DIRECT_URL` | Define la cadena directa en `.env` y en Vercel. |
| Error de Prisma engine en Vercel | Confirma `binaryTargets` y que `npm run prisma:generate` corra en build. |
| Cookies no se guardan | Usa el proxy de Vite o configura `VITE_API_URL` como mismo sitio. |
| Gemini no responde | Revisa la key y el modelo; la app cae al motor local automáticamente. |
| PDF sin tildes | El generador usa fuentes WinAnsi; evita emojis en los textos. |
| La PWA no actualiza | Cierra la app o usa “Actualizar” en el service worker; `sw.js` no se cachea. |

---

## 📁 Estructura

```text
LexPeru-AI/
├── api/
│   └── index.js                 # Entrada serverless de Vercel
├── client/
│   ├── public/                  # Manifest, iconos y service worker
│   └── src/
│       ├── components/          # Shell, UI y tema
│       ├── lib/                 # Cliente API y utilidades
│       ├── pages/               # Landing, Auth, Dashboard, Casos, Biblioteca...
│       └── store/               # Zustand: auth y tema
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js              # Contenido legal + demo local opcional
│   └── src/
│       ├── config/              # Validación de entorno
│       ├── middleware/          # Auth, Zod y errores
│       ├── routes/              # auth, cases, legal, documents
│       ├── services/            # IA, RAG, documentos y PDF
│       ├── app.js
│       └── index.js
├── .env.example
├── package.json                 # npm workspaces
├── vercel.json
└── LICENSE
```

---

## 🗺️ Roadmap

- [ ] Migración y versionado formal de Prisma en producción.
- [ ] CSP + CSRF para endurecimiento enterprise.
- [ ] Rate limiting distribuido.
- [ ] Fuentes oficiales y fechas de vigencia por artículo.
- [ ] Tests de integración HTTP y E2E del flujo completo.

---

<div align="center">

Hecho con **React**, **Express** y **Prisma** para acercar el derecho peruano a más personas.

**LexPeru AI — orienta, no sustituye a un abogado.**

</div>
