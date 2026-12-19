import { NextResponse } from "next/server";
import { obtenerCartasRecientesFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const LIMIT_CARTAS_RECIENTES = 20;

export async function GET() {
  try {
    const cartas = await obtenerCartasRecientesFirestore(
      LIMIT_CARTAS_RECIENTES
    );
    return NextResponse.json({ cartas }, { status: 200 });
  } catch (err) {
    console.error("Error al obtener cartas recientes de Firestore:", err);
    return NextResponse.json(
      { error: "No se pudieron obtener las cartas recientes." },
      { status: 500 }
    );
  }
}
