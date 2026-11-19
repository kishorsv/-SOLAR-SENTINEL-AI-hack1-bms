import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ScientificAssistantModal } from './components/ScientificAssistantModal';
import { LandingPage } from './pages/LandingPage';
import { OverviewDashboard } from './pages/OverviewDashboard';
import { LiveSolarObservatory } from './pages/LiveSolarObservatory';
import { AIForecastCenter } from './pages/AIForecastCenter';
import { SpaceImpactDigitalTwin } from './pages/SpaceImpactDigitalTwin';
import { GlobalImpactMap } from './pages/GlobalImpactMap';
import { SectorRiskEngine } from './pages/SectorRiskEngine';
import { SolarEventIntelligence } from './pages/SolarEventIntelligence';
import { PredictionAuditCenter } from './pages/PredictionAuditCenter';
import { HistoricalAnalytics } from './pages/HistoricalAnalytics';
import { ModelPerformanceLab } from './pages/ModelPerformanceLab';
import { AlertIntelligence } from './pages/AlertIntelligence';
import { DataObservatory } from './pages/DataObservatory';
import { ScientificMethodology } from './pages/ScientificMethodology';
import { SettingsPage } from './pages/SettingsPage';

import {
  fetchLatestObservation,
  fetchObservationHistory,
  fetchCurrentForecast,
  fetchForecastHistory,
  fetchRecentEvents,
  fetchModelMetrics,
  fetchFeatureImportances,
  fetchAlerts,
  fetchHealth,
} from './services/api';

import {
  Observation,
  ForecastPrediction,
  FlareEvent,
  SolarAlert,
  ModelMetrics,
  DataObservatoryHealth,
} from './types';

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<string>('landing');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [assistantOpen, setAssistantOpen] = useState<boolean>(false);

  // App Data States
  const [latestObs, setLatestObs] = useState<Observation | null>(null);
  const [historyObs, setHistoryObs] = useState<Observation[]>([]);
  const [forecast, setForecast] = useState<ForecastPrediction | null>(null);
  const [forecastHistory, setForecastHistory] = useState<ForecastPrediction[]>([]);
  const [recentEvents, setRecentEvents] = useState<FlareEvent[]>([]);
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [featureImportances, setFeatureImportances] = useState<Array<{ feature: string; importance: number; description: string }>>([]);
  const [alerts, setAlerts] = useState<SolarAlert[]>([]);
  const [health, setHealth] = useState<DataObservatoryHealth | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadAllData = async () => {
    try {
      const [
        obs,
        hist,
        fore,
        foreHist,
        events,
        met,
        feats,
        alrts,
        hlth,
      ] = await Promise.all([
        fetchLatestObservation(),
        fetchObservationHistory(24),
        fetchCurrentForecast(),
        fetchForecastHistory(),
        fetchRecentEvents(),
        fetchModelMetrics(),
        fetchFeatureImportances(),
        fetchAlerts(),
        fetchHealth(),
      ]);

      setLatestObs(obs);
      setHistoryObs(hist);
      setForecast(fore);
      setForecastHistory(foreHist);
      setRecentEvents(events);
      setMetrics(met);
      setFeatureImportances(feats);
      setAlerts(alrts);
      setHealth(hlth);
    } catch (e) {
      console.error('Error loading telemetry & model states:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
    // Auto-refresh interval (every 30 seconds for live telemetry)
    const interval = setInterval(loadAllData, 30000);
    return () => clearInterval(interval);
  }, []);

  const unackAlertsCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="min-h-screen bg-space-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-black">
      {/* Top Navigation Bar */}
      <Navbar
        latestObs={latestObs}
        forecast={forecast}
        onOpenAssistant={() => setAssistantOpen(true)}
        onNavigate={(p) => setCurrentPage(p)}
        currentPage={currentPage}
        activeAlertsCount={unackAlertsCount}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation (hidden on landing page for cinematic full-screen view) */}
        {currentPage !== 'landing' && (
          <Sidebar
            currentPage={currentPage}
            onNavigate={(p) => setCurrentPage(p)}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto min-h-[calc(100vh-61px)]">
          {currentPage === 'landing' && (
            <LandingPage
              onEnterCommandCenter={() => setCurrentPage('overview')}
              latestObs={latestObs}
              forecast={forecast}
            />
          )}

          {currentPage === 'overview' && (
            <OverviewDashboard
              latestObs={latestObs}
              historyObs={historyObs}
              forecast={forecast}
              forecastHistory={forecastHistory}
              recentEvents={recentEvents}
              alerts={alerts}
              metrics={metrics}
              onRefresh={loadAllData}
              onNavigate={(p) => setCurrentPage(p)}
              onOpenAssistant={() => setAssistantOpen(true)}
            />
          )}

          {currentPage === 'observatory' && (
            <LiveSolarObservatory
              observations={historyObs}
              latestObs={latestObs}
              onRefresh={loadAllData}
            />
          )}

          {currentPage === 'forecast' && (
            <AIForecastCenter
              forecast={forecast}
              forecastHistory={forecastHistory}
              metrics={metrics}
              onRefresh={loadAllData}
              onOpenAssistant={() => setAssistantOpen(true)}
            />
          )}

          {currentPage === 'digital-twin' && <SpaceImpactDigitalTwin />}

          {currentPage === 'impact-map' && <GlobalImpactMap />}

          {currentPage === 'sectors' && <SectorRiskEngine />}

          {currentPage === 'events' && (
            <SolarEventIntelligence
              events={recentEvents}
              onRefresh={loadAllData}
            />
          )}

          {currentPage === 'audit' && <PredictionAuditCenter />}

          {currentPage === 'analytics' && <HistoricalAnalytics />}

          {currentPage === 'performance' && (
            <ModelPerformanceLab
              metrics={metrics}
              featureImportances={featureImportances}
            />
          )}

          {currentPage === 'alerts' && (
            <AlertIntelligence alerts={alerts} onRefresh={loadAllData} />
          )}

          {currentPage === 'data' && (
            <DataObservatory health={health} onRefresh={loadAllData} />
          )}

          {currentPage === 'methodology' && <ScientificMethodology />}

          {currentPage === 'settings' && <SettingsPage />}
        </main>
      </div>

      {/* Floating Gemini Scientific Assistant Modal */}
      <ScientificAssistantModal
        isOpen={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        latestObs={latestObs}
        forecast={forecast}
      />
    </div>
  );
};
