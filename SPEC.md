# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a cualquier persona escribir una carta dirigida a Santa Claus indicando su nombre, ciudad y mensaje, y recibir al instante una respuesta personalizada en formato de postal oficial del Polo Norte, además de consultar las cartas enviadas recientemente.

La aplicación está diseñada con una arquitectura limpia y desacoplada para que pueda desplegarse directamente en **Google Cloud Run** y evolucionar fácilmente hacia respuestas generadas con inteligencia artificial y persistencia en base de datos.

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.1` (App Router, `output: "standalone"`)
- **Lenguaje:** TypeScript (`^5`)
- **UI y Estilos:** React `19.3.1`, Tailwind CSS `4.3.3`
- **Backend:** Next.js Route Handlers (`runtime = "nodejs"`, `dynamic = "force-dynamic"`)
- **Contenedorización y despliegue:** Docker multi-etapa (`node:22-alpine`) preparado para Google Cloud Run en `0.0.0.0:8080`

---

## 3. Funcionalidades

### Formulario de envío (`src/app/page.tsx`)
- Diseño responsivo en dos paneles (panel izquierdo para el formulario, panel derecho para el buzón).
- Tres campos obligatorios:
  - **Tu nombre** (máximo 80 caracteres)
  - **Tu ciudad** (máximo 80 caracteres)
  - **Tu carta para Santa** (máximo 500 caracteres, con contador en tiempo real `0/500`)
- **Chips de sugerencias rápidas** (*Deseo navideño*, *Buena acción*, *Saludo a Rodolfo*, *Agradecimiento*) que rellenan el campo de la carta con un texto inicial editable.
- Validación tanto en cliente como en servidor (campos no vacíos y límite de 500 caracteres).
- Botón **"Enviar carta al Polo Norte"** con estado de carga **"Los elfos están entregando tu carta..."**.

### Postal de Santa (`src/app/page.tsx` + `src/lib/santa.ts`)
- Al enviar una carta válida, la pestaña **"Postal de Santa"** muestra la respuesta en formato de postal navideña con borde de correo aéreo, sello decorativo del Polo Norte, nombre del destinatario, ciudad, fecha formateada, respuesta generada y un recuadro con la carta original enviada.
- La respuesta se genera mediante `generarRespuesta({ nombre, ciudad, carta })`, que selecciona una de 5 plantillas cálidas y festivas en español personalizadas con el remitente, su ciudad, un extracto de la carta y menciones a los elfos, Rodolfo y el trineo.

### Cartas recientes (`src/app/api/carta/route.ts` + `src/lib/store.ts`)
- La pestaña **"Cartas recientes"** consulta `GET /api/carta?limit=10` (acepta `limit` entre `1` y `50`, por defecto `10`) y muestra las cartas ordenadas de la más reciente a la más antigua.
- Cada elemento incluye remitente, ciudad, fecha, texto de la carta y un enlace **"Ver postal de respuesta →"** para abrir su postal en la pestaña principal.
- Contrato de datos `CartaRegistro`:
  ```ts
  {
    id: string;        // crypto.randomUUID()
    nombre: string;
    ciudad: string;
    carta: string;     // máx. 500 caracteres
    respuesta: string;
    fecha: string;     // ISO 8601
  }
  ```

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── .dockerignore              # Excluye node_modules, .next, .git y .env* (excepto .env.example)
├── .env.example               # Plantilla vacía para futuras variables de entorno (IA)
├── .gcloudignore              # Excluye node_modules, .next, .git y .env* (excepto .env.example)
├── .gitignore                 # Reglas estándar de Next.js + exclusión de .env* (excepto .env.example)
├── Dockerfile                 # Build multi-etapa (deps -> builder -> runner) en 0.0.0.0:8080
├── next.config.ts             # Configuración de Next.js con output: "standalone"
├── package.json               # Dependencias y scripts (dev, build, start, lint)
├── SPEC.md                    # Especificación técnica del proyecto
└── src/
    ├── app/
    │   ├── api/
    │   │   └── carta/
    │   │       └── route.ts   # Endpoints GET y POST /api/carta
    │   ├── globals.css        # Estilos globales, variables de tema y borde postal
    │   ├── layout.tsx         # Layout raíz con idioma es y metadatos
    │   └── page.tsx           # Interfaz principal en dos paneles
    └── lib/
        ├── santa.ts           # Tipos (CartaInput, CartaRegistro) y generarRespuesta()
        └── store.ts           # Almacenamiento en memoria (agregarCarta, obtenerCartasRecientes)
```

---

## 5. Cómo correr en local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Modo desarrollo:**
   ```bash
   npm run dev
   ```
   Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

3. **Compilar y probar el servidor standalone de producción:**
   ```bash
   npm run build
   PORT=8080 HOSTNAME=0.0.0.0 node .next/standalone/server.js
   ```
   *(En Windows PowerShell: `$env:PORT="8080"; $env:HOSTNAME="0.0.0.0"; node .next/standalone/server.js`)*

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `Dockerfile`, `.dockerignore`, `.gcloudignore` y `output: "standalone"` en `next.config.ts`.

1. **Despliegue directo desde el código fuente con `gcloud`:**
   ```bash
   gcloud run deploy correspondencia-santa \
     --source . \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --port 8080
   ```

2. **Alternativa construyendo la imagen con Docker / Cloud Build:**
   ```bash
   gcloud builds submit --tag gcr.io/TU_PROYECTO/correspondencia-santa
   gcloud run deploy correspondencia-santa \
     --image gcr.io/TU_PROYECTO/correspondencia-santa \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --port 8080
   ```

---

## 7. Decisiones tomadas

- **Respuestas prediseñadas sin IA por ahora:** `generarRespuesta()` en `src/lib/santa.ts` utiliza plantillas locales en español para entregar una experiencia completa sin requerir claves de API ni latencia externa, manteniendo una firma simple fácil de reemplazar por una llamada asíncrona a un modelo generativo.
- **Almacenamiento en memoria:** `src/lib/store.ts` guarda hasta 100 cartas recientes en `globalThis` para evitar dependencias de base de datos en esta primera versión. Al reiniciar el servidor o escalar instancias en Cloud Run, el historial en memoria se reinicia.
- **Ruta API dinámica explícita:** `src/app/api/carta/route.ts` exporta `dynamic = "force-dynamic"` y `runtime = "nodejs"` (y `next.config.ts` omite `cacheComponents` para mantener compatibilidad) asegurando que `GET /api/carta` nunca se cachee estáticamente en producción.
- **Fuentes del sistema en lugar de descarga remota en build:** `layout.tsx` y `globals.css` usan pilas de fuentes del sistema (`sans` y `serif`) para garantizar compilaciones rápidas y reproducibles incluso en entornos sin acceso externo a Google Fonts.
- **Seguridad de configuración:** `.env.example` se mantiene vacío como plantilla y los tres archivos de exclusión (`.gitignore`, `.dockerignore`, `.gcloudignore`) bloquean `.env*` permitiendo únicamente `!.env.example`.

---

## 8. Pendientes

- **Conectar un modelo de IA (ej. Gemini API):** reemplazar el cuerpo de `generarRespuesta()` en `src/lib/santa.ts` por una llamada al modelo usando credenciales configuradas mediante `.env.local` / variables de entorno en Cloud Run.
- **Persistencia permanente:** migrar `src/lib/store.ts` a una base de datos persistente (como Cloud Firestore, Cloud SQL o Redis) para conservar las cartas entre reinicios y múltiples réplicas de Cloud Run.
- **Pruebas automatizadas:** agregar tests unitarios para `generarRespuesta()`, validaciones de `/api/carta` y pruebas end-to-end de la interfaz.
