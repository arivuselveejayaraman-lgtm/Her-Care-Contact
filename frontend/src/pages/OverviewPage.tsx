import React, { useEffect, useState } from 'react';
import { apiService, OverviewResponse } from '../services/api';
import { Layout } from '../components/Layout';
import { KpiCards } from '../components/KpiCards';
import { WomenHealthSnapshotChart } from '../components/WomenHealthSnapshotChart';
import { TamilNaduDistrictInsights } from '../components/TamilNaduDistrictInsights';
import { AwarenessCards } from '../components/AwarenessCards';
import { ReportsTable } from '../components/ReportsTable';
import { AiAssistantCard } from '../components/AiAssistantCard';

export const OverviewPage: React.FC = () => {
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLiveBackend, setIsLiveBackend] = useState(false);

  useEffect(() => {
    let active = true;
    apiService
      .getDashboardOverview()
      .then(({ data, fromBackend }) => {
        if (!active) return;
        setOverview(data);
        setIsLiveBackend(fromBackend);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load Tamil Nadu dashboard indicators.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Layout
      lastVerifiedDate={overview?.last_verified_date || '14 Dec 2026'}
      isLiveBackend={isLiveBackend}
    >
      {error ? (
        <div className="rounded-2xl bg-rose-50 p-6 text-sm text-rose-800 ring-1 ring-rose-200">
          {error}
        </div>
      ) : (
        <>
          <KpiCards kpis={overview?.kpis || []} loading={loading} />

          {/* Row 2: Snapshot Chart, District Insights, Today's Health Awareness */}
          {overview && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5">
                  <WomenHealthSnapshotChart
                    indicators={overview.state_indicators}
                    districts={overview.districts}
                  />
                </div>
                <div className="lg:col-span-4">
                  <TamilNaduDistrictInsights districts={overview.districts} />
                </div>
                <div className="lg:col-span-3">
                  <AwarenessCards cards={overview.awareness_cards} />
                </div>
              </div>

              {/* Row 3: Latest Reports Table & HER-CARE AI Assistant */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <div className="lg:col-span-7">
                  <ReportsTable reports={overview.reports} compact />
                </div>
                <div className="lg:col-span-5">
                  <AiAssistantCard compact />
                </div>
              </div>
            </>
          )}
        </>
      )}
    </Layout>
  );
};
