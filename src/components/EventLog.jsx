import React from 'react';
import { Clock, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

const EventLog = ({ history }) => {
    if (!history || history.length === 0) {
        return (
            <div className="text-center text-gray-500 py-10">
                Nenhum evento registrado ainda. O mundo está aguardando o primeiro ciclo.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {history.map((entry, index) => (
                <div key={index} className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 flex items-start gap-4">
                    <div className="mt-1">
                        {entry.intensity === 'EPIC' || entry.intensity === 'LARGE' ? (
                            <AlertCircle className="text-red-400" size={20} />
                        ) : parseFloat(entry.variation) >= 0 ? (
                            <TrendingUp className="text-green-400" size={20} />
                        ) : (
                            <TrendingDown className="text-red-400" size={20} />
                        )}
                    </div>
                    <div className="flex-1">
                        <div className="flex justify-between items-start">
                            <h4 className="font-medium text-white">{entry.event}</h4>
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Clock size={12} /> Mês {entry.month}
                            </span>
                        </div>
                        <div className="mt-2 flex items-center gap-3 text-sm text-gray-400">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${parseFloat(entry.variation) >= 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                                }`}>
                                BTC {entry.variation > 0 ? '+' : ''}{entry.variation}%
                            </span>
                            <span>Preço: ${entry.price.toLocaleString()}</span>
                            <span className="text-xs uppercase tracking-wide opacity-70 border border-gray-600 px-1 rounded">
                                {entry.intensity}
                            </span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default EventLog;
