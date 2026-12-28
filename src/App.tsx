import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AdvisorProcessSection } from './components/AdvisorProcessSection';
import { FerrySpotlight } from './components/FerrySpotlight';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PackagesShowcase } from './components/PackagesShowcase';
import { RequirementsChecklist } from './components/RequirementsChecklist';
import { ServiceConfigurator } from './components/ServiceConfigurator';
import { TripPlanDrawer } from './components/TripPlanDrawer';
import type {
  ServiceCategory,
  SubmittedDossier,
  TripPlanItem,
} from './types/travel';
import { createTravelerGroup, type TravelerGroup } from './utils/travelerCount';

const STORAGE_KEYS = {
  planItems: 'gracetours_plan_items_v1',
  checkedReqs: 'gracetours_checked_reqs_v1',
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
  const [activeTab, setActiveTab] = useState<Exclude<ServiceCategory, 'paquetes'>>('boleteria');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [autoEstimatedDate, setAutoEstimatedDate] = useState('');
  const [syncedTravelers, setSyncedTravelers] = useState<TravelerGroup>(() =>
    createTravelerGroup(2, 0, 0),
  );
  const [toastItem, setToastItem] = useState<{ id: number; title: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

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

  function handleSelectService(category: ServiceCategory) {
    if (category === 'paquetes') {
      document.getElementById('paquetes')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    setActiveTab(category);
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
    setSubmittedDossiers((prev) => [dossier, ...prev.slice(0, 9)]);
  }

  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      if (backdropRef.current) {
        backdropRef.current.style.setProperty('--scroll-y', `${window.scrollY}px`);
      }
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };
    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col grace-ambient-canvas text-[#0D2625] overflow-x-clip">
      {/* Living coastal teal & seafoam light caustics + floating Liquid Glass spheres with scroll parallax */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="scroll-parallax-slow absolute inset-0">
          <div className="animate-orb-1 absolute -top-24 -left-20 w-[540px] h-[540px] rounded-full bg-[#00897B]/[0.26] blur-[90px]" />
          <div className="animate-orb-2 absolute top-[20%] -right-24 w-[500px] h-[500px] rounded-full bg-[#00695C]/[0.22] blur-[95px]" />
          <div className="animate-orb-3 absolute top-[56%] left-[10%] w-[460px] h-[460px] rounded-full bg-[#00897B]/[0.20] blur-[100px]" />
          <div className="animate-orb-1 absolute -bottom-28 right-[16%] w-[560px] h-[440px] rounded-full bg-[#004D43]/[0.18] blur-[110px]" />
          <div className="animate-orb-2 absolute top-[38%] left-[44%] w-[380px] h-[380px] rounded-full bg-white/75 blur-[80px]" />
        </div>

        {/* Floating Liquid Glass spheres moving in counter-parallax behind frosted cards */}
        <div className="scroll-parallax-reverse absolute inset-0">
          <div className="liquid-bubble animate-bubble-1 absolute top-[14%] left-[6%] w-16 h-16" />
          <div className="liquid-bubble animate-bubble-2 absolute top-[28%] right-[8%] w-24 h-24" />
          <div className="liquid-bubble animate-bubble-3 absolute top-[62%] left-[4%] w-20 h-20" />
          <div className="liquid-bubble animate-bubble-1 absolute top-[76%] right-[12%] w-16 h-16" />
          <div className="liquid-bubble animate-bubble-2 hidden md:block absolute top-[46%] left-[48%] w-14 h-14" />
        </div>
      </div>

      <Header planCount={planItems.length} onOpenPlan={() => setIsDrawerOpen(true)} />

      <main className="flex-1">
        <HeroSection onSelectService={handleSelectService} />

        <ServiceConfigurator
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onAddItem={handleAddPlanItem}
          onOpenPlan={() => setIsDrawerOpen(true)}
          planCount={planItems.length}
          onDateSummaryChange={setAutoEstimatedDate}
          onTravelerGroupChange={setSyncedTravelers}
        />

        <FerrySpotlight onConfigureFerry={() => handleSelectService('ferry')} />

        <PackagesShowcase
          onAddItem={handleAddPlanItem}
          onOpenPlan={() => setIsDrawerOpen(true)}
          onTravelerGroupChange={setSyncedTravelers}
        />

        <RequirementsChecklist
          checkedIds={checkedReqs}
          onToggleItem={handleToggleRequirement}
          onResetProfile={handleResetRequirementProfile}
          onSelectService={handleSelectService}
        />

        <AdvisorProcessSection
          planCount={planItems.length}
          onOpenPlan={() => setIsDrawerOpen(true)}
        />
      </main>

      <Footer onSelectService={handleSelectService} />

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
      />

      {/* Floating Liquid Glass confirmation toast */}
      {toastItem && !isDrawerOpen && (
        <div
          key={toastItem.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[370px] z-50 liquid-glass-toast animate-toast-in rounded-2xl p-4"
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
