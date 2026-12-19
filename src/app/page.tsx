"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Snowfall } from "@/components/Snowfall";

const MAX_CARACTERES = 500;
const GARLAND_COUNT = 18;

const SUGERENCIAS_RAPIDAS = [
  {
    etiqueta: "Deseo navideño",
    texto:
      "Querido Santa, este año me gustaría pedir mucha salud, alegría y momentos bonitos junto a mi familia.",
  },
  {
    etiqueta: "Buena acción",
    texto:
      "Hola Santa, me esforcé mucho por ayudar en casa, compartir con mis amigos y ser amable con todos.",
  },
  {
    etiqueta: "Saludo a Rodolfo",
    texto:
      "Querido Santa, por favor dale un abrazo gigante a Rodolfo y a los elfos del taller. ¡Les dejaremos galletas!",
  },
  {
    etiqueta: "Agradecimiento",
    texto:
      "Gracias Santa por todo lo bueno que vivimos este año. Te envío un saludo muy especial hasta el Polo Norte.",
  },
];

type PestanaActiva = "postal" | "recientes";

interface CartaRecienteItem {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string | null;
}

interface PostalVista {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  fecha: string;
  carta?: string;
}

function formatearFecha(iso: string | null): string {
  if (!iso) return "Reciente";
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function Home() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [pestana, setPestana] = useState<PestanaActiva>("postal");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [postalActual, setPostalActual] = useState<PostalVista | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRecienteItem[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  const cargarCartasRecientes = useCallback(async () => {
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaRecienteItem[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso en carga inicial para no bloquear la interfaz
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    void cargarCartasRecientes();
  }, [cargarCartasRecientes]);

  const aplicarSugerencia = (texto: string) => {
    setCarta(texto.slice(0, MAX_CARACTERES));
    if (error) setError(null);
  };

  const manejarEnvio = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa antes de enviarla."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARACTERES) {
      setError(`Tu carta no puede superar los ${MAX_CARACTERES} caracteres.`);
      return;
    }

    setEnviando(true);
    setPestana("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: PostalVista;
        error?: string;
      };

      const respuestaTexto = data.respuesta ?? data.carta?.respuesta;

      if (!res.ok || !respuestaTexto) {
        setError(
          data.error ?? "No pudimos entregar tu carta. Inténtalo de nuevo."
        );
        return;
      }

      setPostalActual(
        data.carta
          ? { ...data.carta, respuesta: respuestaTexto }
          : {
              id: crypto.randomUUID(),
              nombre: nombreLimpio,
              ciudad: ciudadLimpia,
              carta: cartaLimpia,
              respuesta: respuestaTexto,
              fecha: new Date().toISOString(),
            }
      );
      setCarta("");
      await cargarCartasRecientes();
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Intenta nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  };

  const caracteresUsados = carta.length;
  const cercaDelLimite = caracteresUsados >= 450;

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FDF8F2] text-[#1F1916]">
      <Snowfall />

      {/* Encabezado festivo */}
      <header className="relative z-10 border-b border-[#E7D8C5] bg-gradient-to-b from-[#991B1B] to-[#7F1D1D] text-[#FFFDF9] shadow-sm">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FDE68A]">
                  Servicio Postal del Polo Norte
                </p>
                <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight sm:text-3xl">
                  La Correspondencia de Santa
                </h1>
              </div>
              <img
                src="/santa.png"
                alt=""
                aria-hidden="true"
                loading="eager"
                decoding="async"
                className="h-10 w-10 shrink-0 object-contain sm:h-14 sm:w-14"
              />
            </div>
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#FDE68A]/40 bg-[#450A0A]/40 px-3.5 py-1.5 text-xs font-medium text-[#FEF3C7] sm:self-auto">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#4ADE80]"
              />
              Taller abierto • Envíos directos
            </div>
          </div>
        </div>

        {/* Guirnalda decorativa de luces navideñas */}
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto flex max-w-6xl items-center justify-around px-4 pb-2.5 sm:px-6 lg:px-8"
        >
          {Array.from({ length: GARLAND_COUNT }).map((_, index) => (
            <span
              key={index}
              className={`garland-light ${index % 2 === 1 ? "hidden sm:inline-block" : "inline-block"
                }`}
            />
          ))}
        </div>
      </header>

      {/* Contenido principal en dos paneles */}
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Panel izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-[#E7D8C5] bg-[#FFFDF9] p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <h2
                  id="titulo-formulario"
                  className="font-serif text-xl font-bold text-[#7F1D1D]"
                >
                  Escribe tu carta
                </h2>
                <p className="mt-1 text-sm text-[#5C4E46]">
                  Cuéntale a Santa tus deseos y recibe una postal oficial de
                  respuesta.
                </p>
              </div>

              <form onSubmit={manejarEnvio} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="nombre"
                    className="block text-sm font-semibold text-[#2E2520]"
                  >
                    Tu nombre
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    required
                    maxLength={80}
                    value={nombre}
                    onChange={(e) => {
                      setNombre(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Ej. Sofía Martínez"
                    className="mt-1.5 w-full rounded-xl border border-[#D6C3AE] bg-white px-3.5 py-2.5 text-sm text-[#1F1916] placeholder-[#9C8B7E] shadow-xs transition focus:border-[#991B1B] focus:outline-none focus:ring-2 focus:ring-[#991B1B]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ciudad"
                    className="block text-sm font-semibold text-[#2E2520]"
                  >
                    Tu ciudad
                  </label>
                  <input
                    id="ciudad"
                    name="ciudad"
                    type="text"
                    required
                    maxLength={80}
                    value={ciudad}
                    onChange={(e) => {
                      setCiudad(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Ej. Guadalajara"
                    className="mt-1.5 w-full rounded-xl border border-[#D6C3AE] bg-white px-3.5 py-2.5 text-sm text-[#1F1916] placeholder-[#9C8B7E] shadow-xs transition focus:border-[#991B1B] focus:outline-none focus:ring-2 focus:ring-[#991B1B]/20"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="carta"
                      className="block text-sm font-semibold text-[#2E2520]"
                    >
                      Tu carta para Santa
                    </label>
                    <span
                      className={`text-xs font-medium ${cercaDelLimite ? "text-[#B91C1C]" : "text-[#6E5E54]"
                        }`}
                    >
                      {caracteresUsados}/{MAX_CARACTERES}
                    </span>
                  </div>
                  <textarea
                    id="carta"
                    name="carta"
                    required
                    rows={5}
                    maxLength={MAX_CARACTERES}
                    value={carta}
                    onChange={(e) => {
                      setCarta(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Querido Santa, este año me gustaría..."
                    className="mt-1.5 w-full resize-y rounded-xl border border-[#D6C3AE] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1F1916] placeholder-[#9C8B7E] shadow-xs transition focus:border-[#991B1B] focus:outline-none focus:ring-2 focus:ring-[#991B1B]/20"
                  />
                </div>

                {/* Chips de sugerencias rápidas */}
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#6E5E54]">
                    Sugerencias rápidas
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                      <button
                        key={sugerencia.etiqueta}
                        type="button"
                        onClick={() => aplicarSugerencia(sugerencia.texto)}
                        className="rounded-full border border-[#D6C3AE] bg-[#FAF3E8] px-3 py-1.5 text-xs font-medium text-[#4A3D36] transition hover:border-[#991B1B] hover:bg-[#FEE2E2]/50 hover:text-[#7F1D1D] focus:outline-none focus:ring-2 focus:ring-[#991B1B]/30"
                      >
                        + {sugerencia.etiqueta}
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-sm font-medium text-[#991B1B]"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={enviando}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532D] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166534] focus:outline-none focus:ring-2 focus:ring-[#14532D]/40 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {enviando
                    ? "Enviando al Polo Norte..."
                    : "Enviar carta al Polo Norte"}
                </button>
              </form>
            </div>
          </section>

          {/* Panel derecho: Buzón postal navideño */}
          <section
            aria-labelledby="titulo-buzon"
            className="lg:col-span-7 flex flex-col"
          >
            <div className="flex flex-1 flex-col rounded-2xl border border-[#E7D8C5] bg-[#FFFDF9] p-5 shadow-sm sm:p-6">
              <div className="flex flex-col gap-3 border-b border-[#EFE3D3] pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <svg
                    viewBox="0 0 64 52"
                    aria-hidden="true"
                    className="h-12 w-16 shrink-0"
                  >
                    {/* Poste verde pino */}
                    <rect
                      x="29"
                      y="34"
                      width="6"
                      height="14"
                      rx="1.5"
                      fill="#14532D"
                    />
                    <rect
                      x="23"
                      y="46"
                      width="18"
                      height="3"
                      rx="1.5"
                      fill="#14532D"
                    />
                    {/* Cuerpo del buzón */}
                    <path
                      d="M14 35V22a11 11 0 0 1 11-11h16a11 11 0 0 1 11 11v13H14z"
                      fill="#991B1B"
                    />
                    <path
                      d="M14 35V22a11 11 0 0 1 22 0v13H14z"
                      fill="#7F1D1D"
                    />
                    <path
                      d="M16 22a9 9 0 0 1 18 0"
                      fill="none"
                      stroke="#FDE68A"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    {/* Ranura y sobre crema */}
                    <rect
                      x="19"
                      y="21"
                      width="12"
                      height="3"
                      rx="1.5"
                      fill="#450A0A"
                    />
                    <path d="M20 22h10v6H20z" fill="#FFFDF9" />
                    <path
                      d="M20 22l5 3.5L30 22"
                      fill="none"
                      stroke="#991B1B"
                      strokeWidth="1"
                    />
                    {/* Detalle de muérdago */}
                    <ellipse
                      cx="40"
                      cy="28"
                      rx="3"
                      ry="1.5"
                      transform="rotate(-25 40 28)"
                      fill="#14532D"
                    />
                    <ellipse
                      cx="43"
                      cy="29"
                      rx="3"
                      ry="1.5"
                      transform="rotate(20 43 29)"
                      fill="#14532D"
                    />
                    <circle cx="41.5" cy="27.5" r="1.4" fill="#FDE68A" />
                    {/* Banderita animada */}
                    <g
                      className={`mailbox-flag ${enviando ? "mailbox-flag-raised" : ""
                        }`}
                    >
                      <circle cx="46" cy="24" r="2" fill="#FDE68A" />
                      <path d="M46 24V12h8v5h-6v7z" fill="#FDE68A" />
                    </g>
                  </svg>
                  <h2
                    id="titulo-buzon"
                    className="font-serif text-xl font-bold text-[#14532D]"
                  >
                    Buzón postal navideño
                  </h2>
                </div>

                {/* Pestañas */}
                <div
                  role="tablist"
                  aria-label="Vistas del buzón"
                  className="inline-flex rounded-xl border border-[#E7D8C5] bg-[#FAF3E8] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pestana === "postal"}
                    onClick={() => setPestana("postal")}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${pestana === "postal"
                      ? "bg-[#991B1B] text-white shadow-xs"
                      : "text-[#5C4E46] hover:text-[#1F1916]"
                      }`}
                  >
                    Postal de Santa
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pestana === "recientes"}
                    onClick={() => {
                      setPestana("recientes");
                      void cargarCartasRecientes();
                    }}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${pestana === "recientes"
                      ? "bg-[#991B1B] text-white shadow-xs"
                      : "text-[#5C4E46] hover:text-[#1F1916]"
                      }`}
                  >
                    Cartas recientes ({cartasRecientes.length})
                  </button>
                </div>
              </div>

              {/* Contenido de la pestaña Postal de Santa */}
              {pestana === "postal" && (
                <div className="mt-5 flex flex-1 flex-col justify-center">
                  {enviando ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D6C3AE] bg-[#FAF3E8]/70 px-6 py-16 text-center">
                      <div
                        aria-hidden="true"
                        className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#E7D8C5] border-t-[#991B1B]"
                      />
                      <p className="font-serif text-lg font-semibold text-[#7F1D1D]">
                        Los elfos están entregando tu carta...
                      </p>
                      <p className="mt-1 text-sm text-[#5C4E46]">
                        Preparando el sello oficial del Polo Norte.
                      </p>
                    </div>
                  ) : postalActual ? (
                    <article
                      key={postalActual.id}
                      className="postal-golden-card relative overflow-hidden rounded-2xl border-2 border-[#FDE68A] bg-[#FFFDF8]"
                    >
                      {/* Borde superior tipo correo aéreo navideño */}
                      <div className="postal-stripe h-2.5 w-full" />

                      <div className="p-5 sm:p-7">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFE3D3] pb-4">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#991B1B]">
                              Postal Oficial • Polo Norte
                            </p>
                            <h3 className="mt-1 font-serif text-lg font-bold text-[#1F1916]">
                              Para: {postalActual.nombre}
                            </h3>
                            <p className="text-sm text-[#5C4E46]">
                              Destino: {postalActual.ciudad} •{" "}
                              {formatearFecha(postalActual.fecha)}
                            </p>
                          </div>

                          {/* Sello postal decorativo */}
                          <div className="flex h-16 w-20 flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#991B1B]/60 bg-[#FEF2F2] px-2 text-center">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#991B1B]">
                              Correo
                            </span>
                            <span className="font-serif text-xs font-bold text-[#14532D]">
                              Polo Norte
                            </span>
                            <span className="text-[10px] text-[#6E5E54]">
                              25 DIC
                            </span>
                          </div>
                        </div>

                        <div className="mt-5 font-serif text-[15px] leading-relaxed whitespace-pre-line text-[#2B231F] sm:text-base">
                          {postalActual.respuesta}
                        </div>

                        {postalActual.carta && (
                          <div className="mt-6 rounded-xl border border-[#EFE3D3] bg-[#FAF3E8] p-3.5">
                            <p className="text-xs font-semibold uppercase tracking-wide text-[#6E5E54]">
                              Tu carta enviada
                            </p>
                            <p className="mt-1 text-sm italic text-[#4A3D36]">
                              “{postalActual.carta}”
                            </p>
                          </div>
                        )}
                      </div>
                    </article>
                  ) : (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D6C3AE] bg-[#FAF3E8]/60 px-6 py-16 text-center">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B45309]">
                        Buzón listo para recibir deseos
                      </p>
                      <h3 className="mt-2 font-serif text-xl font-bold text-[#1F1916]">
                        Tu postal aparecerá aquí
                      </h3>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5C4E46]">
                        Completa el formulario de la izquierda y envíalo al Polo
                        Norte. Santa leerá tu mensaje y te responderá al
                        instante en formato de postal.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Contenido de la pestaña Cartas recientes */}
              {pestana === "recientes" && (
                <div className="mt-5 flex-1">
                  {cargandoRecientes ? (
                    <p className="py-10 text-center text-sm text-[#5C4E46]">
                      Revisando el archivo del buzón...
                    </p>
                  ) : cartasRecientes.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#D6C3AE] bg-[#FAF3E8]/60 px-6 py-12 text-center">
                      <p className="font-serif text-base font-semibold text-[#1F1916]">
                        Aún no hay cartas en el buzón
                      </p>
                      <p className="mt-1 text-sm text-[#5C4E46]">
                        Sé la primera persona en enviar una carta al Polo Norte.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {cartasRecientes.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-xl border border-[#E7D8C5] bg-[#FAF3E8]/55 p-4 transition hover:border-[#D6C3AE] hover:bg-[#FAF3E8]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-bold text-[#1F1916]">
                              {item.nombre}{" "}
                              <span className="font-normal text-[#5C4E46]">
                                desde {item.ciudad}
                              </span>
                            </p>
                            <span className="text-xs text-[#6E5E54]">
                              {formatearFecha(item.createdAt)}
                            </span>
                          </div>
                          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#3A302A]">
                            {item.respuesta}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setPostalActual({
                                id: item.id,
                                nombre: item.nombre,
                                ciudad: item.ciudad,
                                respuesta: item.respuesta,
                                fecha: item.createdAt ?? "",
                              });
                              setPestana("postal");
                            }}
                            className="mt-2.5 text-xs font-semibold text-[#991B1B] hover:underline"
                          >
                            Ver postal de respuesta →
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
