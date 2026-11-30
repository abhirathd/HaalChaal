import { PageGrid } from "@/components/layout/PageGrid";
import { PageHeader } from "@/components/layout/PageHeader";
import { LoadError } from "@/components/states/LoadError";
import { PageSkeleton } from "@/components/states/PageSkeleton";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiQuery } from "@/lib/api/hooks";
import { SectionIndex } from "./components/SectionIndex";
import { BillingSection } from "./sections/BillingSection";
import { FactsSection } from "./sections/FactsSection";
import { FeaturesSection } from "./sections/FeaturesSection";
import { MayaSection } from "./sections/MayaSection";
import { MedicinesSection } from "./sections/MedicinesSection";
import { OrderingSection } from "./sections/OrderingSection";
import { ProfileSection } from "./sections/ProfileSection";
import { ScheduleSection } from "./sections/ScheduleSection";
import { SoundsSection } from "./sections/SoundsSection";
import { TopicsSection } from "./sections/TopicsSection";
import { TourSection } from "./sections/TourSection";
import { UrgentAlertsSection } from "./sections/UrgentAlertsSection";

/** Settings: her profile, medicines, Maya, schedule, rules and billing, each saved on its own. */
export function SettingsPage() {
  const parentId = useParentId();
  const parentQuery = useApiQuery("parents.get", { params: { parentId } });

  if (parentQuery.isPending) return <PageSkeleton label="Loading settings" blocks={4} />;
  if (parentQuery.isError) {
    return (
      <LoadError
        title="Settings could not load"
        error={parentQuery.error}
        onRetry={() => void parentQuery.refetch()}
      />
    );
  }

  const parent = parentQuery.data;

  return (
    <>
      <PageHeader
        title="Settings"
        description={`Everything about how Maya looks after ${parent.addressAs}. Each section saves on its own.`}
      />
      <PageGrid>
        <SectionIndex />
        <div key={parent.id} className="space-y-8 md:col-span-9 md:space-y-10">
          <ProfileSection parent={parent} />
          <UrgentAlertsSection parent={parent} />
          <MedicinesSection parentId={parentId} />
          <MayaSection parent={parent} />
          <ScheduleSection parent={parent} />
          <TopicsSection parentId={parentId} />
          <FeaturesSection parent={parent} />
          <SoundsSection />
          <OrderingSection parentId={parentId} />
          <FactsSection parentId={parentId} />
          <BillingSection />
          <TourSection parentId={parentId} />
        </div>
      </PageGrid>
    </>
  );
}
