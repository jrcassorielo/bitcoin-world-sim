import React from 'react';
import { Zap, DollarSign, Heart, ShieldAlert, TrendingUp } from 'lucide-react';

const ACTIONS = [
    {
        id: 'STIMULUS',
        label: 'Auxílio Emergencial',
        description: 'Distribui dinheiro para aumentar a felicidade.',
        cost: { money: 20 },
        benefit: { happiness: 10 },
        icon: Heart,
        color: 'text-pink-400',
        bg: 'bg-pink-900/30 border-pink-700'
    },
    {
        id: 'RATIONING',
        label: 'Racionamento',
        description: 'Sacrifica felicidade para estocar comida.',
        cost: { happiness: 15 },
        benefit: { food: 25 },
        icon: ShieldAlert,
        color: 'text-orange-400',
        bg: 'bg-orange-900/30 border-orange-700'
    },
    {
        id: 'MINING',
        label: 'Mineração Estatal',
        description: 'Usa energia para gerar caixa rápido.',
        cost: { energy: 30 },
        benefit: { money: 15 },
        icon: DollarSign,
        color: 'text-yellow-400',
        bg: 'bg-yellow-900/30 border-yellow-700'
    },
    {
        id: 'TECH_SUMMIT',
        label: 'Cúpula Tecnológica',
        description: 'Investimento pesado para avançar de Era.',
        cost: { money: 50, energy: 20 },
        benefit: { technology: 5 },
        icon: Zap,
        color: 'text-purple-400',
        bg: 'bg-purple-900/30 border-purple-700'
    }
];

const GodModePanel = ({ worldState, onIntervention }) => {
    const canAfford = (cost) => {
        if (cost.money && worldState.resources.money < cost.money) return false;
        if (cost.energy && worldState.resources.energy < cost.energy) return false;
        if (cost.happiness && worldState.happiness < cost.happiness) return false;
        return true;
    };

    return (
        <div className="bg-gray-800/90 backdrop-blur-sm rounded-xl p-6 border border-gray-700 shadow-xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
                <TrendingUp className="text-blue-400" />
                Painel de Controle (Modo Deus)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ACTIONS.map((action) => {
                    const affordable = canAfford(action.cost);
                    const Icon = action.icon;

                    return (
                        <button
                            key={action.id}
                            onClick={() => onIntervention(action.id)}
                            disabled={!affordable}
                            className={`relative p-4 rounded-lg border text-left transition-all duration-200 group
                ${action.bg} ${affordable ? 'hover:scale-[1.02] hover:bg-opacity-50 cursor-pointer' : 'opacity-50 cursor-not-allowed grayscale'}
              `}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <div className={`p-2 rounded-full bg-black/20 ${action.color}`}>
                                    <Icon size={20} />
                                </div>
                                {!affordable && (
                                    <span className="text-xs font-bold text-red-400 bg-red-900/50 px-2 py-1 rounded">
                                        Insuficiente
                                    </span>
                                )}
                            </div>

                            <h3 className="font-bold text-gray-100 mb-1">{action.label}</h3>
                            <p className="text-xs text-gray-400 mb-3 min-h-[32px]">{action.description}</p>

                            <div className="flex justify-between items-center text-xs font-mono border-t border-white/10 pt-2">
                                <div className="text-red-300">
                                    {Object.entries(action.cost).map(([k, v]) => `-${v} ${k.toUpperCase()}`).join(' ')}
                                </div>
                                <div className="text-green-300 font-bold">
                                    {Object.entries(action.benefit).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join(' ')}
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default GodModePanel;
