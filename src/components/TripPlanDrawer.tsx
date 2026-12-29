import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useBackToClose } from '../utils/backStack';
import { BUDGET_PREFERENCE_OPTIONS, GRACE_BRAND } from '../data/catalog';
import type {
  AdvisoryFormData,
  AdvisoryValidationErrors,
  BudgetPreference,
  SubmittedDossier,
  TripPlanItem,
} from '../types/travel';
import {
  calculatePlanSummary,
  formatTripDossierText,
  generateReferenceCode,
  validateAdvisoryForm,
} from '../utils/tripCalculator';
import { LiquidSelect } from './LiquidSelect';
import { PhoneCountryInput } from './PhoneCountryInput';
import { TravelerCountSelector } from './TravelerCountSelector';
import type { TravelerGroup } from '../utils/travelerCount';
import { getBriefLines, getBriefProgress, type TripBrief } from '../utils/tripBrief';

interface TripPlanDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: TripPlanItem[];
  onRemoveItem: (id: string) => void;
  onClearPlan: () => void;
  submittedDossiers: SubmittedDossier[];
  onSaveDossier: (dossier: SubmittedDossier) => void;
  autoEstimatedDate?: string;
  syncedTravelers?: TravelerGroup;
  /** Respuestas del asistente, para no pedirlas dos veces */
  brief: TripBrief;
  checkedReqs: string[];
  onOpenAssistant: () => void;
}

const INITIAL_FORM: AdvisoryFormData = {
  fullName: '',
  phone: '',
  email: '',
  adults: 2,
  childrenCount: 0,
  babiesCount: 0,
  childAges: [],
  babyAgesMonths: [],
  preferredMonth: '',
  budgetPreference: 'abierto',
  contactChannel: 'whatsapp',
  notes: '',
};

export function TripPlanDrawer({
  isOpen,
  onClose,
  items,
  onRemoveItem,
  onClearPlan,
  submittedDossiers,
  onSaveDossier,
  autoEstimatedDate = '',
  syncedTravelers,
  brief,
  checkedReqs,
  onOpenAssistant,
}: TripPlanDrawerProps) {
  const [formData, setFormData] = useState<AdvisoryFormData>(INITIAL_FORM);
  const [phoneCountryIso, setPhoneCountryIso] = useState('VE');
  const [phoneLocalNumber, setPhoneLocalNumber] = useState('');
  const [hasManualMonthEdit, setHasManualMonthEdit] = useState(false);
  const [hasManualTravelerEdit, setHasManualTravelerEdit] = useState(false);
  const [errors, setErrors] = useState<AdvisoryValidationErrors>({});
  const [activeConfirmation, setActiveConfirmation] = useState<SubmittedDossier | null>(null);
  const [copied, setCopied] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const planSummary = calculatePlanSummary(items);

  // Automatically populate or clear "Fecha o mes estimado" when dates are changed in the configurator
  useEffect(() => {
    if (hasManualMonthEdit) return;
    setFormData((prev) =>
      prev.preferredMonth === autoEstimatedDate
        ? prev
        : { ...prev, preferredMonth: autoEstimatedDate },
    );
  }, [autoEstimatedDate, hasManualMonthEdit]);

  // Keep traveler counts & exact ages synced from configurator until manually adjusted in drawer
  useEffect(() => {
    if (!syncedTravelers || hasManualTravelerEdit) return;
    setFormData((prev) => ({
      ...prev,
      adults: syncedTravelers.adults,
      childrenCount: syncedTravelers.children,
      babiesCount: syncedTravelers.babies,
      childAges: [...syncedTravelers.childAges],
      babyAgesMonths: [...syncedTravelers.babyAgesMonths],
    }));
  }, [syncedTravelers, hasManualTravelerEdit]);

  // El nombre y el presupuesto dados en el asistente llegan ya escritos al formulario
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      fullName: prev.fullName || brief.name,
      budgetPreference:
        brief.budget && prev.budgetPreference === 'abierto' ? brief.budget : prev.budgetPreference,
    }));
  }, [isOpen]);

  useEffect(() => {
    if (activeConfirmation && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [activeConfirmation]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useBackToClose(isOpen, onClose);

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationErrors = validateAdvisoryForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const refCode = generateReferenceCode();
    const formattedSummary = formatTripDossierText(
      items,
      formData,
      refCode,
      getBriefLines({ ...brief, travelersConfirmed: false, dateMode: '', budget: '' }, checkedReqs),
    );
    const dossier: SubmittedDossier = {
      referenceCode: refCode,
      submittedAt: new Date().toISOString(),
      formData: { ...formData },
      items: [...items],
      formattedSummary,
    };

    onSaveDossier(dossier);
    setActiveConfirmation(dossier);
    setCopied(false);
  }

  async function handleCopySummary(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0D2625]/35 backdrop-blur-[5px] animate-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-plan-title"
    >
      {/* Backdrop click area */}
      <button
        type="button"
        aria-label="Cerrar panel Mi Plan de Viaje"
        onClick={onClose}
        className="flex-1 cursor-default"
      />

      {/* Liquid Glass Drawer Content */}
      <div className="w-full max-w-xl liquid-glass-drawer animate-drawer-in h-full flex flex-col">
        {/* Drawer Header */}
        <div className="px-5 sm:px-6 py-3 sm:py-5 border-b border-[#0D2625]/10 flex items-center justify-between gap-4">
          <div>
            <h2 id="drawer-plan-title" className="font-display text-2xl font-semibold text-[#0D2625]">
              Mi Plan de Viaje
            </h2>
            <p className="text-xs sm:text-sm text-[#486361] mt-0.5">
              {items.length === 0
                ? 'Agrega servicios o envía una consulta directa a Grace.'
                : `${items.length} servicio(s) listo(s) para cotización real`}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar Mi Plan de Viaje"
            className="w-12 h-12 shrink-0 inline-flex items-center justify-center rounded-full text-[#486361] hover:text-[#0D2625] hover:bg-[#EFF4F4] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Scrollable Body */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          {/* Confirmation Banner when submitted */}
          {activeConfirmation ? (
            <div className="space-y-5 animate-glass-panel">
              <div className="p-5 rounded-xl liquid-glass-tint">
                <p className="text-xs font-semibold text-[#00695C]">
                  Solicitud preparada · Referencia {activeConfirmation.referenceCode}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#0D2625] mt-1">
                  Tu resumen está listo para Grace
                </h3>
                <p className="text-sm text-[#486361] mt-2 leading-relaxed">
                  Envía este resumen por WhatsApp o cópialo para recibir precio y horarios
                  vigentes, disponibilidad real y opciones de compra segura.
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href={`https://wa.me/${GRACE_BRAND.whatsappNumber}?text=${encodeURIComponent(activeConfirmation.formattedSummary)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="liquid-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-xl whitespace-nowrap"
                  >
                    <span>Enviar por WhatsApp a Grace</span>
                    <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopySummary(activeConfirmation.formattedSummary)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#00695C] bg-white/85 border border-[#00695C]/30 hover:bg-white rounded-xl transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Resumen copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Copiar resumen</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#486361] mb-2">
                  Vista previa del dossier generado
                </p>
                <pre className="p-4 rounded-xl bg-[#F7FAFA] border border-[#0D2625]/10 text-xs text-[#0D2625] whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto">
                  {activeConfirmation.formattedSummary}
                </pre>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setActiveConfirmation(null)}
                  className="text-sm font-semibold text-[#00695C] hover:text-[#004D43] underline underline-offset-4 cursor-pointer"
                >
                  Editar mi plan o crear otra consulta
                </button>
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onClearPlan();
                      setActiveConfirmation(null);
                    }}
                    className="text-xs font-medium text-[#486361] hover:text-[#A63A2B] cursor-pointer"
                  >
                    Vaciar lista actual
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Resumen del asistente */}
              <button
                type="button"
                onClick={onOpenAssistant}
                className="choice w-full p-4 flex items-center justify-between gap-4"
              >
                <span>
                  <span className="block font-semibold text-[#0D2625]">
                    {getBriefProgress(brief) > 0 ? 'Continuar con el asistente' : 'Prefiero que me guíen'}
                  </span>
                  <span className="block text-sm text-[#486361]">
                    {getBriefProgress(brief) > 0
                      ? `Tu resumen va al ${getBriefProgress(brief)}% e incluye los servicios de este plan.`
                      : 'Seis preguntas y tu resumen sale listo para WhatsApp.'}
                  </span>
                </span>
                <ArrowRight className="w-5 h-5 shrink-0 text-[#00695C]" aria-hidden="true" />
              </button>

              {/* Section 1: Added Services */}
              <div>
                <div className="flex items-center justify-between gap-4 mb-3">
                  <h3 className="text-sm font-semibold text-[#0D2625]">
                    Servicios seleccionados ({items.length})
                  </h3>
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearPlan}
                      className="text-xs font-medium text-[#486361] hover:text-[#A63A2B] transition-colors cursor-pointer"
                    >
                      Vaciar plan
                    </button>
                  )}
                </div>

                {items.length === 0 ? (
                  <div className="p-5 rounded-xl bg-[#F7FAFA] border border-[#0D2625]/10 text-sm text-[#486361]">
                    <p className="font-medium text-[#0D2625]">
                      Aún no has agregado servicios a tu plan.
                    </p>
                    <p className="mt-1 leading-relaxed">
                      Puedes usar el planificador para configurar vuelos, ferris desde Puerto La
                      Cruz, hoteles, traslados o seguros — o completar el formulario abajo para una
                      asesoría directa desde cero.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <ul className="divide-y divide-[#0D2625]/10 border border-[#0D2625]/10 rounded-xl bg-[#F7FAFA]">
                      {items.map((item) => (
                        <li key={item.id} className="p-4 flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#00695C]">
                              {item.categoryLabel}
                            </p>
                            <p className="text-sm font-semibold text-[#0D2625] mt-0.5">
                              {item.title}
                            </p>
                            <ul className="mt-1.5 space-y-0.5 text-xs text-[#486361]">
                              {item.details.map((line, i) => (
                                <li key={i}>{line}</li>
                              ))}
                            </ul>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={`Eliminar ${item.title} de Mi Plan`}
                            className="p-2 rounded-lg text-[#486361] hover:text-[#A63A2B] hover:bg-white transition-colors shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>

                    <div className="p-4 rounded-xl liquid-glass-tint flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[#004D43]">
                          Resumen de tu plan
                        </p>
                        <p className="text-xs text-[#486361] mt-0.5">
                          Listo para cotización real · Sin pagos en línea
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-[#0D2625] tabular-nums whitespace-nowrap">
                        {planSummary.itemCount}{' '}
                        {planSummary.itemCount === 1 ? 'servicio' : 'servicios'} en{' '}
                        {planSummary.uniqueCategories}{' '}
                        {planSummary.uniqueCategories === 1 ? 'categoría' : 'categorías'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Section 2: Validated Advisory Request Form */}
              <form onSubmit={handleSubmit} noValidate className="space-y-4 pt-6 border-t border-[#0D2625]/10">
                <div>
                  <h3 className="text-base font-semibold text-[#0D2625]">
                    Tus datos para la asesoría personalizada
                  </h3>
                  <p className="text-xs sm:text-sm text-[#486361] mt-0.5">
                    Generamos tu dossier organizado para enviarlo a Grace sin repetir información.
                  </p>
                </div>

                <div>
                  <label htmlFor="adv-name" className="block text-sm font-medium text-[#0D2625] mb-1">
                    Nombre y apellido *
                  </label>
                  <input
                    id="adv-name"
                    type="text"
                    required
                    placeholder="Ej. María Fernanda Rojas"
                    value={formData.fullName}
                    onChange={(e) => {
                      setFormData((f) => ({ ...f, fullName: e.target.value }));
                      if (errors.fullName) setErrors((err) => ({ ...err, fullName: undefined }));
                    }}
                    aria-invalid={Boolean(errors.fullName)}
                    className={`w-full h-11 px-3 rounded-lg border text-sm text-[#0D2625] focus:outline-none ${
                      errors.fullName
                        ? 'border-[#A63A2B] bg-[#FDF6F5]'
                        : 'border-[#0D2625]/15 bg-white focus:border-[#00695C]'
                    }`}
                  />
                  {errors.fullName && (
                    <p role="alert" className="text-xs text-[#A63A2B] mt-1 font-medium">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <PhoneCountryInput
                  id="adv-phone"
                  label="WhatsApp / Teléfono *"
                  error={errors.phone}
                  countryIso={phoneCountryIso}
                  localNumber={phoneLocalNumber}
                  onCountryIsoChange={setPhoneCountryIso}
                  onLocalNumberChange={setPhoneLocalNumber}
                  onPhoneChange={(fullPhone) => {
                    setFormData((f) => ({ ...f, phone: fullPhone }));
                    if (errors.phone) setErrors((err) => ({ ...err, phone: undefined }));
                  }}
                />

                <div>
                  <label htmlFor="adv-email" className="block text-sm font-medium text-[#0D2625] mb-1">
                    Correo electrónico *
                  </label>
                  <input
                    id="adv-email"
                    type="email"
                    required
                    placeholder="tu@correo.com"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData((f) => ({ ...f, email: e.target.value }));
                      if (errors.email) setErrors((err) => ({ ...err, email: undefined }));
                    }}
                    aria-invalid={Boolean(errors.email)}
                    className={`w-full h-11 px-3 rounded-lg border text-sm text-[#0D2625] focus:outline-none ${
                      errors.email
                        ? 'border-[#A63A2B] bg-[#FDF6F5]'
                        : 'border-[#0D2625]/15 bg-white focus:border-[#00695C]'
                    }`}
                  />
                  {errors.email && (
                    <p role="alert" className="text-xs text-[#A63A2B] mt-1 font-medium">
                      {errors.email}
                    </p>
                  )}
                </div>

                <TravelerCountSelector
                  idPrefix="adv"
                  value={{
                    adults: formData.adults,
                    children: formData.childrenCount,
                    babies: formData.babiesCount,
                    childAges: formData.childAges,
                    babyAgesMonths: formData.babyAgesMonths,
                  }}
                  maxTotalPeople={20}
                  stacked
                  onChange={(next) => {
                    setHasManualTravelerEdit(true);
                    setFormData((f) => ({
                      ...f,
                      adults: next.adults,
                      childrenCount: next.children,
                      babiesCount: next.babies,
                      childAges: next.childAges,
                      babyAgesMonths: next.babyAgesMonths,
                    }));
                  }}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="adv-month" className="block text-sm font-medium text-[#0D2625] mb-1">
                      Fecha o mes estimado
                    </label>
                    <input
                      id="adv-month"
                      type="text"
                      placeholder="Ej. Agosto 2026 o Semana Santa"
                      value={formData.preferredMonth}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHasManualMonthEdit(val.trim().length > 0);
                        setFormData((f) => ({ ...f, preferredMonth: val }));
                      }}
                      className="w-full h-11 px-3 rounded-lg border border-[#0D2625]/15 bg-white text-sm text-[#0D2625] focus:border-[#00695C] focus:outline-none"
                    />
                    {autoEstimatedDate && !hasManualMonthEdit && formData.preferredMonth === autoEstimatedDate && (
                      <p className="text-[11px] text-[#00695C] mt-1 font-medium">
                        Completado automáticamente desde las fechas seleccionadas.
                      </p>
                    )}
                  </div>

                  <LiquidSelect<AdvisoryFormData['contactChannel']>
                    id="adv-channel"
                    label="¿Cómo prefieres que te contacte?"
                    align="right"
                    className="w-full min-w-0"
                    value={formData.contactChannel}
                    onChange={(val) =>
                      setFormData((f) => ({
                        ...f,
                        contactChannel: val,
                      }))
                    }
                    options={[
                      {
                        value: 'whatsapp',
                        label: 'WhatsApp',
                        description: 'Respuesta ágil directa con Grace',
                      },
                      {
                        value: 'correo',
                        label: 'Correo electrónico',
                        description: 'Propuesta detallada por email',
                      },
                      {
                        value: 'llamada',
                        label: 'Llamada telefónica',
                        description: 'Conversación personalizada por voz',
                      },
                    ]}
                  />
                </div>

                <LiquidSelect<BudgetPreference>
                  id="adv-budget"
                  label="Enfoque de presupuesto (opcional)"
                  className="w-full min-w-0"
                  value={formData.budgetPreference ?? 'abierto'}
                  onChange={(val) =>
                    setFormData((f) => ({
                      ...f,
                      budgetPreference: val,
                    }))
                  }
                  options={BUDGET_PREFERENCE_OPTIONS.map((opt) => ({
                    value: opt.id,
                    label: opt.label,
                  }))}
                />

                <div>
                  <label htmlFor="adv-notes" className="block text-sm font-medium text-[#0D2625] mb-1">
                    Detalles adicionales (opcional)
                  </label>
                  <textarea
                    id="adv-notes"
                    rows={3}
                    placeholder="Ej. Viajamos con niños, flexibilidad de fechas, presupuesto tope o dudas de pasaporte."
                    value={formData.notes}
                    onChange={(e) => setFormData((f) => ({ ...f, notes: e.target.value }))}
                    className="w-full p-3 rounded-lg border border-[#0D2625]/15 bg-white text-sm text-[#0D2625] focus:border-[#00695C] focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="liquid-btn-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm sm:text-base font-semibold text-white rounded-xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                >
                  <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Generar resumen y solicitar asesoría</span>
                </button>
              </form>

              {/* Saved Dossiers History */}
              {submittedDossiers.length > 0 && (
                <div className="pt-6 border-t border-[#0D2625]/10">
                  <h3 className="text-sm font-semibold text-[#0D2625] mb-3">
                    Solicitudes guardadas recientemente ({submittedDossiers.length})
                  </h3>
                  <ul className="space-y-2">
                    {submittedDossiers.slice(0, 3).map((d) => (
                      <li
                        key={d.referenceCode}
                        className="p-3.5 rounded-xl bg-[#F7FAFA] border border-[#0D2625]/10 flex items-center justify-between gap-3 text-xs sm:text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-mono-tabular font-semibold text-[#00695C]">
                            {d.referenceCode}
                          </p>
                          <p className="text-[#486361] truncate">
                            {d.formData.fullName} · {d.items.length} servicio(s)
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveConfirmation(d)}
                          className="text-xs font-semibold text-[#00695C] hover:text-[#004D43] underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Ver resumen
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
