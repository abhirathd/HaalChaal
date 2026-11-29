import { LoadError } from "@/components/states/LoadError";
import { MoneyCard } from "@/components/ui/money-card";
import { Progress } from "@/components/ui/progress";
import { useApiQuery } from "@/lib/api/hooks";
import { formatDate, formatRupees } from "@/lib/format";
import { SectionSkeleton } from "../components/SectionSkeleton";
import { SettingsSection } from "../components/SettingsSection";
import { minutesUsedPercent } from "../logic/billing";

const ADDING_CREDIT_UNAVAILABLE = "Adding credit is not available yet. Please try again later.";

/** The plan, this month's call minutes and the credit left. */
export function BillingSection() {
  const query = useApiQuery("billing.get", {});

  return (
    <SettingsSection
      id="billing"
      title="Billing"
      description="Calls are billed by the minute. Your plan includes some every month; credit covers the rest."
    >
      {query.isPending && <SectionSkeleton label="Loading billing" rows={2} />}
      {query.isError && (
        <LoadError
          title="Billing could not load"
          error={query.error}
          onRetry={() => void query.refetch()}
        />
      )}
      {query.data && (
        <div className="grid max-w-3xl gap-6 md:grid-cols-[minmax(0,22rem)_1fr]">
          <MoneyCard
            balance={query.data.creditsPaise / 100}
            currency="INR"
            locale="en-IN"
            contacts={[]}
            transactions={[]}
            onSend={() => Promise.reject(new Error(ADDING_CREDIT_UNAVAILABLE))}
            onRequest={() => Promise.reject(new Error(ADDING_CREDIT_UNAVAILABLE))}
          />
          <dl className="space-y-4">
            <div>
              <dt className="text-ink-soft">Plan</dt>
              <dd className="text-lg font-semibold">
                {query.data.planName}, {formatRupees(query.data.monthlyPricePaise)} a month
              </dd>
            </div>
            <div>
              <dt className="text-ink-soft">This billing period</dt>
              <dd className="font-semibold">
                {formatDate(query.data.periodStart)} to {formatDate(query.data.periodEnd)}
              </dd>
            </div>
            <div className="space-y-2">
              <dt className="text-ink-soft">Call minutes used</dt>
              <dd className="space-y-2">
                <p className="font-semibold">
                  {query.data.minutesUsed} of {query.data.minutesIncluded} minutes
                </p>
                <Progress
                  aria-label="Share of included call minutes used"
                  value={minutesUsedPercent(query.data.minutesUsed, query.data.minutesIncluded)}
                />
              </dd>
            </div>
            <div>
              <dt className="text-ink-soft">Credit left</dt>
              <dd className="text-lg font-semibold">{formatRupees(query.data.creditsPaise)}</dd>
            </div>
          </dl>
        </div>
      )}
    </SettingsSection>
  );
}
