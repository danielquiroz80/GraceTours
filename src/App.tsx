import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InstagramSection } from './components/InstagramSection';
import { LocalZone, type LocalTab } from './components/LocalZone';
import { PackagesShowcase } from './components/PackagesShowcase';
import { ProcessSection } from './components/ProcessSection';
import { RequirementsChecklist } from './components/RequirementsChecklist';
import { SceneBackdrop, type Scene } from './components/SceneBackdrop';
import {
  ServiceConfigurator,
  type ConfigurableService,
  type RouteSeed,
} from './components/ServiceConfigurator';
import { SummaryDock } from './components/SummaryDock';
import { TripAssistant } from './components/TripAssistant';
import { TripPlanDrawer } from './components/TripPlanDrawer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { TRAVEL_PACKAGES } from './data/catalog';
import {
  FEATURED_DESTINATIONS,
  FERRY_SCENE,
  type FeaturedDestination,
} from './data/destinations';
import type {
  ServiceCategory,
  SubmittedDossier,
  TripPlanItem,
} from './types/travel';
import {
  BRIEF_STEPS,
  EMPTY_BRIEF,
  getBriefDateLabel,
  getBriefProgress,
  SUGGEST_DESTINATION,
  getRequirementProfile,
  getBriefLines,
  getSuggestedServices,
  isFerryRoute,
  type TripBrief,
} from './utils/tripBrief';
import { createTravelerGroup, type TravelerGroup } from './utils/travelerCount';

const STORAGE_KEYS = {
  planItems: 'gracetours_plan_items_v1',
  checkedReqs: 'gracetours_checked_reqs_v1',
  brief: 'gracetours_trip_brief_v2',
  dossiers: 'gracetours_submitted_dossiers_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [worldTab, setWorldTab] = useState<ConfigurableService | null>(null);
  const [localTab, setLocalTab] = useState<LocalTab>('ferry');
  const [routeSeed, setRouteSeed] = useState<RouteSeed | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [autoEstimatedDate, setAutoEstimatedDate] = useState('');
  const [syncedTravelers, setSyncedTravelers] = useState<TravelerGroup>(() =>
    createTravelerGroup(2, 0, 0),
  );
  const [toastItem, setToastItem] = useState<{ id: number; title: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [brief, setBrief] = useState<TripBrief>(() => ({
    ...EMPTY_BRIEF,
    ...readStorage<Partial<TripBrief>>(STORAGE_KEYS.brief, {}),
  }));
  const [assistantStep, setAssistantStep] = useState(0);
  const [heroDestination, setHeroDestination] = useState<FeaturedDestination>(
    FEATURED_DESTINATIONS[0],
  );
  const [packageImage, setPackageImage] = useState(
    TRAVEL_PACKAGES.find((p) => p.scope === 'internacional')?.imageUrl ?? '',
  );
  const [getawayImage, setGetawayImage] = useState(TRAVEL_PACKAGES[0].imageUrl);
  const [activeSection, setActiveSection] = useState('inicio');

  const [planItems, setPlanItems] = useState<TripPlanItem[]>(() =>
    readStorage<TripPlanItem[]>(STORAGE_KEYS.planItems, []),
  );
  const [checkedReqs, setCheckedReqs] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.checkedReqs, []),
  );
  const [submittedDossiers, setSubmittedDossiers] = useState<SubmittedDossier[]>(() =>
    readStorage<SubmittedDossier[]>(STORAGE_KEYS.dossiers, []),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.planItems, JSON.stringify(planItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [planItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.checkedReqs, JSON.stringify(checkedReqs));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedReqs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.dossiers, JSON.stringify(submittedDossiers));
    } catch {
      // Ignore storage quota errors
    }
  }, [submittedDossiers]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  function openLocal(tab: LocalTab = localTab) {
    setLocalTab(tab);
    document.getElementById('local')?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleSendRoute(seed: RouteSeed) {
    setRouteSeed(seed);
    handleSelectService(
      seed.mode === 'vuelo' ? 'boleteria' : seed.mode === 'ferry' ? 'ferry' : 'traslados',
    );
  }

  function handleSelectService(category: ServiceCategory) {
    if (category === 'paquetes') {
      document.getElementById('paquetes')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (category === 'ferry' || category === 'traslados') {
      openLocal(category);
      return;
    }
    setWorldTab(category);
    document.getElementById('planificador')?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleAddPlanItem(item: Omit<TripPlanItem, 'id' | 'createdAt'>) {
    const newItem: TripPlanItem = {
      ...item,
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    setPlanItems((prev) => [newItem, ...prev]);

    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastItem({ id: Date.now(), title: item.title });
    toastTimerRef.current = window.setTimeout(() => {
      setToastItem(null);
    }, 4500);
  }

  function handleRemovePlanItem(id: string) {
    setPlanItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleClearPlan() {
    setPlanItems([]);
  }

  function handleToggleRequirement(itemId: string) {
    setCheckedReqs((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId],
    );
  }

  function handleResetRequirementProfile(itemIds: string[]) {
    setCheckedReqs((prev) => prev.filter((id) => !itemIds.includes(id)));
  }

  function handleSaveDossier(dossier: SubmittedDossier) {
    setSubmittedDossiers((prev) => [
      dossier,
      ...prev.filter((d) => d.referenceCode !== dossier.referenceCode).slice(0, 9),
    ]);
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.brief, JSON.stringify(brief));
    } catch {
      // Ignore storage quota errors
    }
  }, [brief]);

  // La sección que cruza el centro de la pantalla decide el fondo y el menú activo
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    document.querySelectorAll('[data-section]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleBriefChange = useCallback((patch: Partial<TripBrief>) => {
    setBrief((prev) => ({ ...prev, ...patch }));
    if (patch.travelers) setSyncedTravelers(patch.travelers);
  }, []);

  const briefDateLabel = getBriefDateLabel(brief);
  useEffect(() => {
    if (briefDateLabel) setAutoEstimatedDate(briefDateLabel);
  }, [briefDateLabel]);

  function handleRouteChange({ origin, destination }: { origin: string; destination: string }) {
    setBrief((prev) => ({
      ...prev,
      originCityId: origin,
      destination,
      services: prev.servicesTouched
        ? prev.services.filter((s) => s !== 'ferry' || isFerryRoute(origin, destination))
        : getSuggestedServices(destination, origin),
    }));
  }

  function scrollToAssistant() {
    document.getElementById('asistente')?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleStartAssistant(cityId?: string) {
    const destination = cityId ?? brief.destination;
    if (cityId) handleRouteChange({ origin: brief.originCityId, destination: cityId });
    setAssistantStep(brief.originCityId && destination ? 1 : 0);
    scrollToAssistant();
  }

  function handleContinueAssistant() {
    setIsDrawerOpen(false);
    if (getBriefProgress(brief) === 100) setAssistantStep(BRIEF_STEPS.length);
    scrollToAssistant();
  }

  const scene = useMemo<Scene>(() => {
    if (activeSection === 'inicio') return { image: heroDestination.imageUrl };
    if (activeSection === 'paquetes') return { image: packageImage };
    if (activeSection === 'local') {
      return { image: localTab === 'escapadas' ? getawayImage : FERRY_SCENE };
    }
    const chosen = FEATURED_DESTINATIONS.find((d) => d.cityId === brief.destination);
    return { image: (chosen ?? heroDestination).imageUrl };
  }, [activeSection, heroDestination, packageImage, localTab, getawayImage, brief.destination]);

  return (
    <div className="relative min-h-screen flex flex-col text-[#0D2625] overflow-x-clip">
      <SceneBackdrop scene={scene} dimmed={activeSection !== 'inicio'} />

      <Header
        planCount={planItems.length}
        activeSection={activeSection}
        whatsAppMessage={[
            'Hola Grace, estoy viendo tu página y quiero hacerte una consulta.',
            ...getBriefLines(brief),
          ].join('\n')}
        onOpenPlan={() => setIsDrawerOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          selected={heroDestination}
          isActive={activeSection === 'inicio'}
          origin={brief.originCityId}
          destination={brief.destination === SUGGEST_DESTINATION ? '' : brief.destination}
          onSelect={setHeroDestination}
          onRouteChange={handleRouteChange}
          onStart={() => handleStartAssistant()}
          onSelectService={handleSelectService}
          onOpenLocal={() => openLocal()}
        />

        <TripAssistant
          brief={brief}
          step={assistantStep}
          isActive={activeSection === 'asistente'}
          onStepChange={setAssistantStep}
          onChange={handleBriefChange}
          onRouteChange={handleRouteChange}
          onOpenLocal={() => openLocal()}
          onReset={() => setBrief({ ...EMPTY_BRIEF, name: brief.name })}
          items={planItems}
          checkedReqs={checkedReqs}
          onSaveDossier={handleSaveDossier}
          onDetailService={handleSelectService}
        />

        <ServiceConfigurator
          area="mundo"
          activeTab={worldTab}
          onTabChange={setWorldTab}
          onSendRoute={handleSendRoute}
          routeSeed={routeSeed}
          onOpenLocal={() => openLocal('traslados')}
          briefOrigin={brief.originCityId}
          briefDestination={brief.destination === SUGGEST_DESTINATION ? '' : brief.destination}
          onAddItem={handleAddPlanItem}
          onOpenPlan={() => setIsDrawerOpen(true)}
          planCount={planItems.length}
          onDateSummaryChange={setAutoEstimatedDate}
          onTravelerGroupChange={setSyncedTravelers}
        />

        <PackagesShowcase
          scope="internacional"
          onAddItem={handleAddPlanItem}
          onOpenPlan={() => setIsDrawerOpen(true)}
          onTravelerGroupChange={setSyncedTravelers}
          onSceneChange={setPackageImage}
          onStart={handleStartAssistant}
        />

        <InstagramSection />

        <LocalZone
          tab={localTab}
          onTabChange={setLocalTab}
          services={
            <ServiceConfigurator
              area="local"
              activeTab={localTab === 'traslados' ? 'traslados' : 'ferry'}
              onTabChange={handleSelectService}
              onSendRoute={handleSendRoute}
              routeSeed={routeSeed}
              onAddItem={handleAddPlanItem}
              onOpenPlan={() => setIsDrawerOpen(true)}
              planCount={planItems.length}
              onDateSummaryChange={setAutoEstimatedDate}
              onTravelerGroupChange={setSyncedTravelers}
            />
          }
          getaways={
            <PackagesShowcase
              scope="nacional"
              onAddItem={handleAddPlanItem}
              onOpenPlan={() => setIsDrawerOpen(true)}
              onTravelerGroupChange={setSyncedTravelers}
              onSceneChange={setGetawayImage}
              onStart={handleStartAssistant}
            />
          }
        />

        <ProcessSection />

        <RequirementsChecklist
          checkedIds={checkedReqs}
          onToggleItem={handleToggleRequirement}
          onResetProfile={handleResetRequirementProfile}
          onSelectService={handleSelectService}
          suggestedProfileId={getRequirementProfile(brief.destination)?.id}
        />

        <ContactSection progress={getBriefProgress(brief)} onStart={handleContinueAssistant} />
      </main>

      <Footer onSelectService={handleSelectService} />

      {!isDrawerOpen && !toastItem && !['inicio', 'asistente', 'contacto'].includes(activeSection) && (
        <SummaryDock brief={brief} onContinue={handleContinueAssistant} />
      )}

      {!isDrawerOpen && (
        <WhatsAppButton
          message={[
            'Hola Grace, estoy viendo tu página y quiero hacerte una consulta.',
            ...getBriefLines(brief),
          ].join('\n')}
        />
      )}

      <TripPlanDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        items={planItems}
        onRemoveItem={handleRemovePlanItem}
        onClearPlan={handleClearPlan}
        submittedDossiers={submittedDossiers}
        onSaveDossier={handleSaveDossier}
        autoEstimatedDate={autoEstimatedDate}
        syncedTravelers={syncedTravelers}
        brief={brief}
        checkedReqs={checkedReqs}
        onOpenAssistant={handleContinueAssistant}
      />

      {/* Floating Liquid Glass confirmation toast */}
      {toastItem && !isDrawerOpen && (
        <div
          key={toastItem.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-24 right-4 left-4 sm:left-auto sm:right-6 sm:w-[370px] z-50 liquid-glass-toast animate-toast-in rounded-2xl p-4"
        >
          <div className="flex items-start gap-3">
            <span className="liquid-glass-icon w-9 h-9 rounded-xl flex items-center justify-center text-[#00695C] shrink-0">
              <CheckCircle2 className="w-5 h-5 animate-check-pop" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#00695C]">Agregado a Mi Plan</p>
              <p className="text-sm font-semibold text-[#0D2625] truncate mt-0.5">
                {toastItem.title}
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setToastItem(null);
                    setIsDrawerOpen(true);
                  }}
                  className="liquid-btn-primary px-3 py-1.5 text-xs font-semibold text-white rounded-lg cursor-pointer"
                >
                  Ver Mi Plan ({planItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setToastItem(null)}
                  className="px-2.5 py-1.5 text-xs font-medium text-[#486361] hover:text-[#0D2625] cursor-pointer"
                >
                  Seguir armando
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToastItem(null)}
              aria-label="Cerrar notificación"
              className="p-1 text-[#486361] hover:text-[#0D2625] rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
