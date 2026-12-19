import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { guardarCartaEnFirestore } from "@/lib/firestore";
import { obtenerCartasRecientes } from "@/lib/store";

const MODEL_ID = "gemini-3.8-flash";
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-jjsqr5";
const LOCATION = "global";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_CARTA_LENGTH = 500;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

export async function GET(request: NextRequest) {
  const limitParam = request.nextUrl.searchParams.get("limit");
  let limit = DEFAULT_LIMIT;

  if (limitParam !== null) {
    const parsed = Number.parseInt(limitParam, 10);
    if (!Number.isNaN(parsed) && parsed > 0) {
      limit = Math.min(parsed, MAX_LIMIT);
    }
  }

  const cartas = obtenerCartasRecientes(limit);
  return NextResponse.json({ cartas }, { status: 200 });
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la petición debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Datos inválidos para enviar la carta." },
      { status: 400 }
    );
  }

  const { nombre, ciudad, carta } = body as Record<string, unknown>;

  const nombreLimpio = typeof nombre === "string" ? nombre.trim() : "";
  const ciudadLimpia = typeof ciudad === "string" ? ciudad.trim() : "";
  const cartaLimpia = typeof carta === "string" ? carta.trim() : "";

  if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Santa antes de enviar.",
      },
      { status: 400 }
    );
  }

  if (cartaLimpia.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres (actual: ${cartaLimpia.length}).`,
      },
      { status: 400 }
    );
  }

  let respuesta = "";
  const projectId = PROJECT_ID;

  try {
    const ai = new GoogleGenAI({
      vertexai: true,
      project: projectId,
      location: LOCATION,
    });

    const aiResponse = await ai.models.generateContent({
      model: MODEL_ID,
      contents: `Nombre: ${nombreLimpio}\nCiudad: ${ciudadLimpia}\nCarta:\n${cartaLimpia}`,
      config: {
        maxOutputTokens: 1024,
        systemInstruction:
          "Eres Santa Claus respondiendo cartas desde el Polo Norte en español. " +
          "Responde con calidez, magia navideña y alegría (puedes mencionar a los elfos del taller o a Rodolfo el reno de forma natural). " +
          "Dirígete a la persona por su nombre, menciona su ciudad y responde específicamente a lo que escribió en su carta. " +
          "Mantén la respuesta en 2 o 3 párrafos breves y cálidos, y firma al final como Santa Claus.",
      },
    });

    respuesta = aiResponse.text?.trim() ?? "";
  } catch (err) {
    console.error("Error al generar respuesta con Vertex AI:", err);
    return NextResponse.json(
      {
        error:
          "El buzón del Polo Norte está saturado en este momento. Inténtalo de nuevo en unos segundos.",
      },
      { status: 502 }
    );
  }

  if (!respuesta) {
    return NextResponse.json(
      {
        error:
          "Santa no pudo escribir su respuesta en este momento. Inténtalo de nuevo.",
      },
      { status: 502 }
    );
  }

  let cartaId: string = crypto.randomUUID();
  let fecha = new Date().toISOString();

  try {
    const guardado = await guardarCartaEnFirestore({
      nombre: nombreLimpio,
      ciudad: ciudadLimpia,
      carta: cartaLimpia,
      respuesta,
    });
    cartaId = guardado.id;
    fecha = guardado.createdAt;
  } catch (err) {
    console.error("Error al guardar la carta en Firestore:", err);
  }

  return NextResponse.json(
    {
      respuesta,
      carta: {
        id: cartaId,
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        carta: cartaLimpia,
        respuesta,
        fecha,
      },
    },
    { status: 201 }
  );
}
