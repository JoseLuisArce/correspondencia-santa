import type { CartaInput, CartaRegistro } from "./santa";

const MAX_CARTAS_EN_MEMORIA = 100;

interface GlobalStore {
  __correspondenciaSantaCartas?: CartaRegistro[];
}

const globalForStore = globalThis as unknown as GlobalStore;

function getCartasStore(): CartaRegistro[] {
  if (!globalForStore.__correspondenciaSantaCartas) {
    globalForStore.__correspondenciaSantaCartas = [];
  }
  return globalForStore.__correspondenciaSantaCartas;
}

export function agregarCarta(
  datos: CartaInput & { respuesta: string }
): CartaRegistro {
  const registro: CartaRegistro = {
    id: crypto.randomUUID(),
    nombre: datos.nombre.trim(),
    ciudad: datos.ciudad.trim(),
    carta: datos.carta.trim(),
    respuesta: datos.respuesta,
    fecha: new Date().toISOString(),
  };

  const store = getCartasStore();
  store.unshift(registro);

  if (store.length > MAX_CARTAS_EN_MEMORIA) {
    store.length = MAX_CARTAS_EN_MEMORIA;
  }

  return registro;
}

export function obtenerCartasRecientes(limit = 10): CartaRegistro[] {
  const limiteSeguro = Math.min(Math.max(Math.trunc(limit) || 10, 1), 50);
  return getCartasStore().slice(0, limiteSeguro);
}
