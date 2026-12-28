import { useState } from 'react';
import { LiquidGlass } from './LiquidGlass';
import { RevealOnScroll } from './RevealOnScroll';

const STEPS = [
  {
    title: 'Armas tu viaje aquí',
    detail: 'Respondes seis preguntas y tu resumen sale ordenado, sin repetir datos por chat.',
    chat: [
      { me: true, text: 'Hola Grace, soy María. Este es el resumen de mi viaje:\nRuta: Puerto La Cruz → Margarita\nFechas: agosto, 4 a 6 noches\nViajeros: 2 adultos, 1 niño (6 años)\nNecesito: ferry con vehículo y hotel 4★' },
      { me: false, text: 'Hola María, ya tengo todo lo que necesito para empezar a buscar.' },
    ],
  },
  {
    title: 'Grace verifica cupos y tarifas',
    detail: 'Consulta disponibilidad vigente en aerolíneas, navieras y hoteles, y te envía opciones comparadas.',
    chat: [
      { me: false, text: 'Revisé la naviera y tres hoteles para tus fechas. Te envío las opciones con lo que incluye cada una.' },
      { me: true, text: 'Me gusta la segunda, ¿incluye desayuno?' },
      { me: false, text: 'Sí, desayuno y traslado desde Punta de Piedras.' },
    ],
  },
  {
    title: 'Compras acompañado',
    detail: 'Antes de pagar te explica equipaje, cambios, tasas y documentos.',
    chat: [
      { me: false, text: 'Antes de pagar, revisemos la política de cambios y los papeles del carro.' },
      { me: true, text: '¿El niño necesita algún permiso?' },
      { me: false, text: 'Lleva su partida de nacimiento. Si viaja con uno solo de sus padres, también el permiso.' },
    ],
  },
  {
    title: 'Te acompaña hasta el regreso',
    detail: 'Seguimiento del check-in, avisos de embarque y contacto directo si algo cambia.',
    chat: [
      { me: false, text: 'Mañana sales temprano. Con vehículo, llega al terminal 3 horas antes.' },
      { me: true, text: 'Ya estamos en el hotel, todo perfecto.' },
      { me: false, text: 'Qué bueno. Te escribo antes del retorno para confirmar el horario.' },
    ],
  },
];

export function ProcessSection() {
  const [step, setStep] = useState(0);

  return (
    <section id="proceso" data-section className="on-photo py-24 lg:py-28 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-10 lg:gap-16 lg:grid-cols-[minmax(0,1fr)_400px] items-center">
        <div>
          <RevealOnScroll variant="blur-rise">
            <h2 className="font-display font-bold text-balance text-4xl sm:text-5xl leading-[1.05] tracking-tight">
              Una sola persona cuida todo tu viaje
            </h2>
            <p className="mt-4 text-lg text-white/85 max-w-xl leading-relaxed">
              Grace atiende su agencia directamente desde Puerto La Cruz. Sin call centers ni
              respuestas automáticas. Toca cada etapa para ver cómo trabaja.
            </p>
          </RevealOnScroll>
          <ol className="mt-8 space-y-2.5">
            {STEPS.map((item, index) => {
              const active = index === step;
              return (
                <li key={item.title}>
                  <button
                    type="button"
                    aria-expanded={active}
                    onClick={() => setStep(index)}
                    className={`w-full text-left rounded-3xl px-5 py-4 cursor-pointer transition-colors duration-300 ${
                      active ? 'bg-white/18 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35),inset_1px_1.5px_0_rgba(255,255,255,0.5)]' : 'hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-4">
                      <span className={`w-9 h-9 shrink-0 grid place-items-center rounded-full font-display font-bold transition-colors duration-300 ${active ? 'bg-[#FFC27D] text-[#06302D]' : 'bg-white/15'}`}>
                        {index + 1}
                      </span>
                      <span className="font-display font-bold text-xl">{item.title}</span>
                    </span>
                    <span className={`grid transition-[grid-template-rows] duration-400 ease-out ${active ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                      <span className="overflow-hidden">
                        <span className="block pt-2 pl-[52px] text-white/90 leading-relaxed">{item.detail}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <LiquidGlass className="w-full max-w-[400px] mx-auto rounded-[44px] p-3">
          <div className="rounded-[34px] overflow-hidden bg-[#EFE8DD] text-[#0D2625] h-[520px] flex flex-col">
            <div className="flex items-center gap-3 px-5 py-4 bg-[#00695C] text-white">
              <span className="w-10 h-10 grid place-items-center rounded-full bg-white/20 font-display font-bold text-lg">G</span>
              <span>
                <span className="block font-bold leading-tight">Grace Tours</span>
                <span className="block text-[13px] text-white/85">Conversación de ejemplo</span>
              </span>
            </div>
            <div key={step} className="flex-1 p-4 flex flex-col justify-end gap-2.5" aria-live="polite">
              {STEPS[step].chat.map((bubble, index) => (
                <p
                  key={index}
                  style={{ animationDelay: `${index * 650}ms` }}
                  className={`chat-bubble max-w-[85%] px-4 py-2.5 rounded-2xl text-[15px] leading-snug whitespace-pre-line shadow-[0_1px_1px_rgba(0,0,0,0.12)] ${
                    bubble.me ? 'self-end bg-[#DCF5D6] rounded-br-md' : 'self-start bg-white rounded-bl-md'
                  }`}
                >
                  {bubble.text}
                </p>
              ))}
            </div>
          </div>
        </LiquidGlass>
      </div>
    </section>
  );
}
