import { FieldValue, Firestore, type Timestamp } from "@google-cloud/firestore";

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-jjsqr5";
const COLECCION_CARTAS = "cartas";

interface GlobalFirestore {
  __correspondenciaSantaFirestore?: Firestore;
}

const globalForFirestore = globalThis as unknown as GlobalFirestore;

export function getFirestore(): Firestore {
  if (!globalForFirestore.__correspondenciaSantaFirestore) {
    globalForFirestore.__correspondenciaSantaFirestore = new Firestore({
      projectId: PROJECT_ID,
    });
  }
  return globalForFirestore.__correspondenciaSantaFirestore;
}

export interface CartaFirestoreInput {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
}

export interface CartaRecienteResumen {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string | null;
}

function serializarTimestamp(valor: unknown): string | null {
  if (
    valor &&
    typeof valor === "object" &&
    "toDate" in valor &&
    typeof (valor as Timestamp).toDate === "function"
  ) {
    return (valor as Timestamp).toDate().toISOString();
  }
  if (typeof valor === "string") {
    return valor;
  }
  return null;
}

export async function guardarCartaEnFirestore(
  datos: CartaFirestoreInput
): Promise<{ id: string; createdAt: string }> {
  const db = getFirestore();
  const docRef = await db.collection(COLECCION_CARTAS).add({
    nombre: datos.nombre,
    ciudad: datos.ciudad,
    carta: datos.carta,
    respuesta: datos.respuesta,
    createdAt: FieldValue.serverTimestamp(),
  });

  return {
    id: docRef.id,
    createdAt: new Date().toISOString(),
  };
}

export async function obtenerCartasRecientesFirestore(
  limit = 20
): Promise<CartaRecienteResumen[]> {
  const db = getFirestore();
  const snapshot = await db
    .collection(COLECCION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
      createdAt: serializarTimestamp(data.createdAt),
    };
  });
}
