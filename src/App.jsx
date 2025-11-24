import React, { useState, useEffect } from 'react';
import { Users, Heart, Zap, DollarSign, Activity, Globe, FastForward, TrendingUp, AlertTriangle, X } from 'lucide-react';
import StatsCard from './components/StatsCard';
import EventLog from './components/EventLog';
import PriceChart from './components/PriceChart';
import GodModePanel from './components/GodModePanel';
import { INITIAL_STATE, fetchBitcoinPrice, updateWorld, processCatchUp, applyIntervention } from './lib/simulation';

const SIMULATION_INTERVAL = 25 * 60 * 1000; // 25 minutes

function App() {
  const [worldState, setWorldState] = useState(() => {
    const saved = localStorage.getItem('bitcoin_world_state');
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  const [loading, setLoading] = useState(false);
  const [nextUpdate, setNextUpdate] = useState(null);
  const [catchUpSummary, setCatchUpSummary] = useState(null);

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('bitcoin_world_state', JSON.stringify(worldState));
  }, [worldState]);

  // Initial Catch-up Check
  useEffect(() => {
    const checkOfflineProgress = async () => {
      const now = Date.now();
      const timeSinceLast = now - worldState.lastUpdated;
      const missedCycles = Math.floor(timeSinceLast / SIMULATION_INTERVAL);

      if (missedCycles > 0) {
        setLoading(true);
        try {
          const currentPrice = await fetchBitcoinPrice();
          if (currentPrice) {
            const { newState, summaryEvent } = processCatchUp(worldState, currentPrice, missedCycles);
            setWorldState(newState);
            setCatchUpSummary({
              missedCycles,
              summaryEvent
            });
          }
        } catch (error) {
          console.error("Catch-up failed:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    checkOfflineProgress();
  }, []); // Run once on mount

  // Timer logic
  useEffect(() => {
    const calculateNextUpdate = () => {
      const now = Date.now();
      const timeSinceLast = now - worldState.lastUpdated;
      if (timeSinceLast >= SIMULATION_INTERVAL) {
        return now; // Due now
      }
      return worldState.lastUpdated + SIMULATION_INTERVAL;
    };

    setNextUpdate(calculateNextUpdate());

    const interval = setInterval(() => {
      const next = calculateNextUpdate();
      setNextUpdate(next);

      if (Date.now() >= next) {
        runSimulationStep();
      }
    }, 1000); // Check every second

    return () => clearInterval(interval);
  }, [worldState.lastUpdated]);

  const runSimulationStep = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const currentPrice = await fetchBitcoinPrice();
      if (currentPrice) {
        const newState = updateWorld(worldState, currentPrice);
        setWorldState(newState);
      }
    } catch (error) {
      console.error("Simulation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleIntervention = (actionType) => {
    const newState = applyIntervention(worldState, actionType);
    setWorldState(newState);
  };

  const formatTimeRemaining = () => {
    if (!nextUpdate) return "--:--";
    const diff = Math.max(0, nextUpdate - Date.now());
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const latestEvent = worldState.history[0];

  // --- OBSERVATION DECK HELPERS ---

  // 1. In-Game Date
  const startYear = 2024;
  const currentYear = startYear + Math.floor(worldState.month / 12);
  const currentMonthName = new Date(0, (worldState.month % 12)).toLocaleString('pt-BR', { month: 'long' });

  // 2. Real-Time Duration
  const [uptime, setUptime] = useState("");

  useEffect(() => {
    const updateUptime = () => {
      const start = worldState.createdAt || Date.now(); // Fallback if missing
      const diff = Date.now() - start;
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      setUptime(`${days}d ${hours}h ${minutes}m`);
    };

    updateUptime();
    const interval = setInterval(updateUptime, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [worldState.createdAt]);

  // 3. Dynamic Background
  const getBackgroundClass = () => {
    if (worldState.happiness < 30) return "bg-red-950"; // Crisis Mode
    if (worldState.era === "STELLAR") return "bg-black"; // Space
    if (worldState.era === "CYBER") return "bg-slate-900"; // Cyberpunk
    return "bg-gray-900"; // Modern (Default)
  };

  return (
    <div className={`min-h-screen text-gray-100 font-sans pb-8 relative transition-colors duration-1000 ${getBackgroundClass()}`}>

      {/* Welcome Back Modal */}
      {catchUpSummary && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-gray-600 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Globe className="text-blue-400" />
                Bem-vindo de volta!
              </h2>
              <button
                onClick={() => setCatchUpSummary(null)}
                className="text-gray-400 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4 text-gray-300">
              <p>
                Enquanto você estava fora, o mundo continuou girando.
                Passaram-se <span className="text-yellow-400 font-bold">{catchUpSummary.missedCycles} meses</span> na simulação.
              </p>

              <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                <h3 className="text-sm font-bold text-gray-400 uppercase mb-2">Resumo dos Acontecimentos</h3>
                <p className="text-white italic">"{catchUpSummary.summaryEvent.event}"</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-gray-700/30 p-2 rounded">
                  <span className="block text-gray-500">População</span>
                  <span className="text-green-400">Cresceu</span>
                </div>
                <div className="bg-gray-700/30 p-2 rounded">
                  <span className="block text-gray-500">Recursos</span>
                  <span className="text-red-400">Consumidos</span>
                </div>
              </div>

              <button
                onClick={() => setCatchUpSummary(null)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-colors"
              >
                Retomar Controle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* News Ticker */}
      {latestEvent && (
        <div className={`w-full py-2 px-4 flex items-center justify-center gap-3 text-sm font-medium
          ${latestEvent.intensity === 'EPIC' || latestEvent.intensity === 'LARGE'
            ? 'bg-red-900/50 text-red-200 border-b border-red-800'
            : 'bg-blue-900/30 text-blue-200 border-b border-blue-800'}`}>
          <span className="uppercase tracking-wider font-bold text-xs px-2 py-0.5 bg-white/10 rounded">
            BREAKING NEWS
          </span>
          <span>{latestEvent.event}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto p-8 space-y-8">

        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-gray-700 pb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                Bitcoin World Sim
              </h1>
              <span className="px-2 py-0.5 bg-gray-800 border border-gray-600 rounded text-xs text-gray-400 font-mono">
                ERA: {worldState.era || "MODERN"}
              </span>
            </div>
            <p className="text-gray-300 text-lg flex items-center gap-2">
              <span className="capitalize font-bold text-white">{currentMonthName} de {currentYear}</span>
              <span className="text-gray-500 text-sm">•</span>
              <span className="text-sm text-gray-400">População: {(worldState.population / 1000000000).toFixed(3)}B</span>
            </p>
            <p className="text-xs text-gray-500 mt-1 font-mono">
              Tempo de Simulação: {uptime}
            </p>
          </div>

          <div className="flex items-center gap-4 bg-gray-800/80 p-3 rounded-lg border border-gray-700 backdrop-blur-sm">
            <div className="text-right">
              <div className="text-xs text-gray-500 uppercase font-bold">Próximo Ciclo</div>
              <div className="text-xl font-mono text-yellow-400">{formatTimeRemaining()}</div>
            </div>
            <button
              onClick={runSimulationStep}
              disabled={loading}
              className="p-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Avançar 1 Mês (Simular Agora)"
            >
              <FastForward size={24} />
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Felicidade Global"
            value={`${worldState.happiness.toFixed(1)}/100`}
            icon={Heart}
            color={worldState.happiness < 30 ? "red" : "pink"}
            subValue={worldState.happiness < 30 ? "CRÍTICO" : "Estável"}
          />
          <StatsCard
            title="Recursos (Alimento)"
            value={`${worldState.resources.food.toFixed(1)}%`}
            icon={Users}
            color="green"
            subValue="Estoque Global"
          />
          <StatsCard
            title="Economia (Dinheiro)"
            value={worldState.resources.money.toFixed(1)}
            icon={DollarSign}
            color="yellow"
            subValue="Índice Econômico"
          />
          <StatsCard
            title="Tecnologia"
            value={worldState.technology.toFixed(2)}
            icon={Zap}
            color="purple"
            subValue="Nível de Desenvolvimento"
          />
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column: Chart & Status */}
          <div className="lg:col-span-2 space-y-6">
            <PriceChart history={worldState.history} />

            {/* God Mode Panel */}
            <GodModePanel worldState={worldState} onIntervention={handleIntervention} />

            <div className="bg-gray-800/80 rounded-xl p-6 border border-gray-700 backdrop-blur-sm">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Globe size={20} className="text-blue-400" />
                Estado do Mundo
              </h2>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Energia Disponível</span>
                    <span className="text-gray-200">{worldState.resources.energy.toFixed(1)}%</span>
                  </div>
                  <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all duration-500"
                      style={{ width: `${Math.min(100, worldState.resources.energy)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Event Log */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800/80 rounded-xl p-6 border border-gray-700 min-h-[400px] max-h-[600px] overflow-y-auto backdrop-blur-sm">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Activity size={20} className="text-green-400" />
                Histórico de Eventos
              </h2>
              <EventLog history={worldState.history} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
