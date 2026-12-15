import { AmplifyProvider } from './providers/AmplifyProvider';
import { Header } from '../shared/Header';
import { Footer } from '../shared/Footer';
import { Hero } from '../features/marketing/Hero';
import { BlueprintsSection } from '../features/marketing/BlueprintsSection';
import { RoiCalculator } from '../features/roi-calculator/RoiCalculator';
import { PricingSection } from '../features/marketing/PricingSection';
import { FaqSection } from '../features/marketing/FaqSection';
import { DiagnosticDialog } from '../features/leads/DiagnosticDialog';
import { LeadsCloudPanel } from '../features/leads/LeadsCloudPanel';
import { useState } from 'react';

export function App() {
  const [selectedPlan, setSelectedPlan] = useState<string>('Implementación Core (2.900 €)');
  const [openRequestId, setOpenRequestId] = useState<number>(0);
  const [leadsRefreshKey, setLeadsRefreshKey] = useState<number>(0);

  function handleOpenDialog(plan: string) {
    setSelectedPlan(plan);
    setOpenRequestId((prev) => prev + 1);
  }

  function handleLeadCreated() {
    setLeadsRefreshKey((prev) => prev + 1);
  }

  return (
    <AmplifyProvider>
      <>
        <a className="skip-link" href="#contenido-principal">
          Saltar al contenido principal
        </a>
        <Header onOpenDialog={handleOpenDialog} />
        <main id="contenido-principal">
          <Hero onOpenDialog={handleOpenDialog} />
          <BlueprintsSection />
          <RoiCalculator onOpenDialog={handleOpenDialog} />
          <PricingSection onOpenDialog={handleOpenDialog} />
          <FaqSection />
          <LeadsCloudPanel refreshKey={leadsRefreshKey} />
        </main>
        <Footer />
        <DiagnosticDialog
          openRequestId={openRequestId}
          selectedPlan={selectedPlan}
          onPlanChange={setSelectedPlan}
          onLeadCreated={handleLeadCreated}
        />
      </>
    </AmplifyProvider>
  );
}

export default App;