# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a cualquier persona escribir una carta dirigida a Santa Claus indicando su nombre, ciudad y mensaje, y recibir al instante una respuesta personalizada en formato de postal oficial del Polo Norte, además de consultar las cartas enviadas recientemente.

La aplicación está desplegada en **Google Cloud Run** e integra **Vertex AI (Gemini)** para la generación de respuestas y **Cloud Firestore** para la persistencia de las cartas.

---

## Estado y enlaces

- **Estado actual:** Entregado (Días 8–12: integración con Gemini + persistencia en Cloud Firestore + despliegue en Cloud Run)
- **URL de producción:** https://correspondencia-santa-4monrrddja-uc.a.run.app
- **Repositorio en GitHub:** https://github.com/JoseLuisArce/correspondencia-santa

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.1` (App Router, `output: "standalone"`)
- **Lenguaje:** TypeScript (`^5`)
- **UI y Estilos:** React `19.3.1`, Tailwind CSS `4.3.3`
- **IA Generativa:** `@google/genai` (`^3.9.0`) con Gemini (`gemini-3.8-flash`) vía Vertex AI usando Application Default Credentials (ADC), sin API keys
- **Base de datos:** `@google-cloud/firestore` (`^9.4.1`), Cloud Firestore en modo Native (colección `cartas`) con ADC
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

### Postal de Santa (`src/app/page.tsx` + `src/app/api/carta/route.ts`)
- Al enviar una carta válida, la pestaña **"Postal de Santa"** muestra la respuesta en formato de postal navideña con borde de correo aéreo, sello decorativo del Polo Norte, nombre del destinatario, ciudad, fecha formateada, respuesta generada y (cuando está disponible) un recuadro con la carta original enviada.
- La respuesta se genera mediante `POST /api/carta` invocando a Gemini (`gemini-3.8-flash`) vía Vertex AI (`@google/genai`) con `systemInstruction` en `src/app/api/carta/route.ts`:
  > *"Eres Santa Claus respondiendo cartas desde el Polo Norte en español. Responde con calidez, magia navideña y alegría (puedes mencionar a los elfos del taller o a Rodolfo el reno de forma natural). Dirígete a la persona por su nombre, menciona su ciudad y responde específicamente a lo que escribió en su carta. Mantén la respuesta en 2 o 3 párrafos breves y cálidos, y firma al final como Santa Claus."*
- Posteriormente, `POST /api/carta` persiste la carta en Cloud Firestore (`cartas`). Si el guardado en Firestore falla, registra el error en logs (`console.error`) y devuelve igualmente la respuesta de Santa al usuario.

### Cartas recientes (`src/app/api/cartas/route.ts` + `src/lib/firestore.ts`)
- La pestaña **"Cartas recientes"** consulta `GET /api/cartas` (`cache: "no-store"`), configurado con `export const dynamic = "force-dynamic"` y `export const runtime = "nodejs"`.
- El endpoint consulta Cloud Firestore (`.orderBy("createdAt", "desc").limit(20)`) para devolver las 20 cartas más recientes persistidas en la colección `cartas` (no en memoria).
- Cada elemento muestra remitente, ciudad, fecha (`createdAt`), un extracto de la respuesta de Santa y el enlace **"Ver postal de respuesta →"** para abrir la postal en la pestaña principal.
- **Contrato de datos y campos expuestos por endpoint:**
  - **Documento en Firestore (`cartas`):**
  ```ts
  {
    nombre: string;
    ciudad: string;
    carta: string;     // máx. 500 caracteres
    respuesta: string;
    createdAt: FieldValue.serverTimestamp();
  }
  ```
  - **`POST /api/carta` (respuesta `201`):** devuelve `{ respuesta, carta: { id, nombre, ciudad, carta, respuesta, fecha } }`.
  - **`GET /api/cartas` (respuesta `200`):** devuelve `{ cartas: [...] }` exponiendo únicamente `id`, `nombre`, `ciudad`, `respuesta` y `createdAt` (ISO 8601 o `null`), sin exponer el texto original `carta`.
  - **`GET /api/carta` (legado):** aún presente en `src/app/api/carta/route.ts` leyendo de `src/lib/store.ts`, aunque la interfaz ya no lo consume.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── .dockerignore              # Excluye node_modules, .next, .git y .env* (excepto .env.example)
├── .env.example               # Plantilla vacía para futuras variables de entorno (IA)
├── .gcloudignore              # Excluye node_modules, .next, .git y .env* (excepto .env.example)
├── .gitignore                 # Reglas de Next.js + exclusión de .env* y credenciales/llaves privadas
├── Dockerfile                 # Build multi-etapa (deps -> builder -> runner) en 0.0.0.0:8080
├── next.config.ts             # Configuración de Next.js con output: "standalone"
├── package.json               # Dependencias y scripts (dev, build, start, lint)
├── SPEC.md                    # Especificación técnica del proyecto
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── carta/
    │   │   │   └── route.ts   # POST /api/carta (Gemini + guardado en Firestore) y GET legado
    │   │   └── cartas/
    │   │       └── route.ts   # GET /api/cartas (20 más recientes desde Firestore)
    │   ├── globals.css        # Estilos globales, variables de tema y borde postal
    │   ├── layout.tsx         # Layout raíz con idioma es y metadatos
    │   └── page.tsx           # Interfaz principal en dos paneles
    └── lib/
        ├── firestore.ts       # Cliente singleton de Firestore (ADC) y helpers de lectura/escritura
        ├── santa.ts           # Histórico (sin uso activo): tipos y plantillas previas a Gemini
        └── store.ts           # Legado (solo usado por GET /api/carta, sin uso en POST ni en la UI)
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

- **Respuestas prediseñadas sin IA *(reemplazada)*:** Se sustituyó `generarRespuesta()` de `src/lib/santa.ts` por la generación real con Gemini (`gemini-3.8-flash`) vía `@google/genai` en `src/app/api/carta/route.ts`.
- **Almacenamiento en memoria *(reemplazada)*:** Se sustituyó `src/lib/store.ts` por persistencia real en Cloud Firestore (`src/lib/firestore.ts`) en la colección `cartas` (`store.ts` solo permanece en el `GET` legado de `/api/carta`).
- **Autenticación con ADC y sin secretos:** Tanto Vertex AI como Cloud Firestore usan Application Default Credentials (ADC), sin API keys ni archivos JSON de credenciales en el repositorio.
- **Timestamp del servidor:** Las cartas se guardan con `FieldValue.serverTimestamp()` en `createdAt` para garantizar ordenamiento cronológico consistente entre instancias de Cloud Run.
- **Degradación elegante (fallback) en Firestore:** Si falla la escritura en Firestore dentro de `POST /api/carta`, el error se registra con `console.error` y la respuesta de Santa igual se entrega al usuario.
- **Permisos IAM de mínimo privilegio:** La cuenta de servicio de Cloud Run utiliza el rol `roles/datastore.user` para operar sobre Cloud Firestore.
- **Rutas API dinámicas explícitas:** `src/app/api/carta/route.ts` y `src/app/api/cartas/route.ts` exportan `dynamic = "force-dynamic"` y `runtime = "nodejs"` asegurando que nunca se cacheen estáticamente en producción.
- **Fuentes del sistema en lugar de descarga remota en build:** `layout.tsx` y `globals.css` usan pilas de fuentes del sistema (`sans` y `serif`) para garantizar compilaciones rápidas y reproducibles incluso en entornos sin acceso externo a Google Fonts.
- **Seguridad de configuración:** `.env.example` se mantiene vacío como plantilla y los tres archivos de exclusión (`.gitignore`, `.dockerignore`, `.gcloudignore`) bloquean `.env*` permitiendo únicamente `!.env.example` (y `.gitignore` excluye además archivos de credenciales y llaves privadas).

---

## 8. Pendientes

- **Pruebas automatizadas:** agregar tests unitarios para validaciones de `/api/carta`, helpers de `src/lib/firestore.ts` y pruebas end-to-end de la interfaz.
- **Error preexistente de ESLint en `src/app/page.tsx`:** corregir la regla `react-hooks/set-state-in-effect` en el `useEffect` inicial (línea 94) y evaluar el warning de `@next/next/no-img-element` en el ícono de Santa (línea 194).
- **Limpieza y mejoras opcionales:** retirar los archivos históricos/legados (`src/lib/santa.ts`, `src/lib/store.ts` y el `GET` legado de `/api/carta`) si ya no se necesitan, y añadir paginación o filtros en «Cartas recientes».
