export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  fecha: string;
}

type PlantillaRespuesta = (datos: {
  nombre: string;
  ciudad: string;
  extracto: string;
}) => string;

const PLANTILLAS_SANTA: PlantillaRespuesta[] = [
  ({ nombre, ciudad, extracto }) =>
    `Querido/a ${nombre},

¡Jo, jo, jo! Acabo de recibir tu hermosa carta desde ${ciudad} junto a la chimenea del Polo Norte, y me llenó el corazón de alegría leer tus palabras ("${extracto}").

Los elfos del taller ya están revisando tu mensaje con muchísimo cariño entre risas y villancicos. Mientras tanto, Rodolfo y todo el equipo de renos están practicando sus vuelos nocturnos para que el trineo llegue puntual a ${ciudad} esta Navidad.

Gracias por tomarte el tiempo de escribirme y por mantener viva la magia navideña. ¡Sigue contagiando esa luz a quienes te rodean!

Con todo mi cariño desde el Polo Norte,
Santa Claus`,

  ({ nombre, ciudad, extracto }) =>
    `Hola, ${nombre} de ${ciudad}:

¡Qué alegría tan grande encontrar tu sobre en el buzón nevado del taller! Muchas gracias por tu carta y por compartir conmigo lo que llevas en el corazón ("${extracto}").

En cuanto la leí, llamé a los elfos para contarles que tenemos un mensaje muy especial desde ${ciudad}. Rodolfo movió su nariz roja de emoción al escucharlo, y ya estamos preparando el trineo y ajustando los cascabeles para el gran viaje de Nochebuena.

No olvides dejar un poquito de espacio para la ilusión esta temporada. ¡Nos vemos muy pronto bajo las estrellas!

Un abrazo cálido y festivo,
Santa Claus`,

  ({ nombre, ciudad, extracto }) =>
    `Estimado/a ${nombre}:

Desde las tierras nevadas del Polo Norte te envío un saludo gigante hasta ${ciudad}. Tu carta llegó volando con el viento invernal y quiero agradecerte de todo corazón por cada palabra que me escribiste ("${extracto}").

Aquí en el taller, los elfos trabajan sin descanso envolviendo buenos deseos, mientras Rodolfo ilumina la pista para las pruebas del trineo. Saber que en ${ciudad} nos recuerdan con tanta ilusión nos da energía para toda la noche de Navidad.

Gracias por tu amabilidad y por creer en la magia de estas fechas. ¡Te deseo una Navidad llena de paz, abrazos y momentos inolvidables!

Con mucho afecto,
Santa Claus`,

  ({ nombre, ciudad, extracto }) =>
    `¡Jo, jo, jo! Querido/a ${nombre}:

¡Tu carta desde ${ciudad} acaba de aterrizar directamente en mi escritorio de madera! Muchas gracias por escribirme con tanto entusiasmo ("${extracto}").

Leí tu mensaje en voz alta frente a los elfos mientras tomábamos chocolate caliente con malvaviscos. Hasta Rodolfo asomó la cabeza por la ventana del establo para escuchar, y ya tiene todo listo junto al trineo para sobrevolar los tejados de ${ciudad} en Nochebuena.

Agradezco muchísimo tu carta y tu buen corazón. Sigue soñando en grande y compartiendo alegría con tu familia y amigos.

Tu amigo del Polo Norte,
Santa Claus`,

  ({ nombre, ciudad, extracto }) =>
    `Querido/a ${nombre} en ${ciudad}:

Hoy nevó con más fuerza en el Polo Norte, pero tu carta trajo un calor muy especial a nuestra cabaña. Gracias por enviarme tus pensamientos y deseos ("${extracto}").

Los elfos ya guardaron tu carta en el archivo dorado de ${ciudad}, justo al lado del mapa de ruta del trineo. Rodolfo está descansando y comiendo zanahorias mágicas para guiar el camino sin perderse ni una sola calle de tu ciudad.

Gracias por hacer que esta Navidad sea aún más especial. ¡Que la alegría y la esperanza iluminen tu hogar!

Con cariño navideño,
Santa Claus`,
];

function crearExtracto(carta: string, maxLongitud = 70): string {
  const limpia = carta.replace(/\s+/g, " ").trim();
  if (limpia.length <= maxLongitud) {
    return limpia;
  }
  const recorte = limpia.slice(0, maxLongitud - 1);
  const ultimoEspacio = recorte.lastIndexOf(" ");
  const base = ultimoEspacio > 0 ? recorte.slice(0, ultimoEspacio) : recorte;
  return `${base.trimEnd()}…`;
}

/**
 * Genera una respuesta cálida y festiva de Santa Claus a partir de plantillas en español.
 * Diseñada para poder reemplazarse fácilmente en el futuro por una llamada a un modelo de IA.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const extracto = crearExtracto(carta);

  const indice = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  const plantilla = PLANTILLAS_SANTA[indice];

  return plantilla({
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    extracto,
  });
}
