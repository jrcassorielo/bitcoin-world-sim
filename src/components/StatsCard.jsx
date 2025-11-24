import React from 'react';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';

const StatsCard = ({ title, value, subValue, icon: Icon, color = "blue" }) => {
    return (
        <div className={`bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg hover:border-${color}-500 transition-colors`}>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider">{title}</h3>
                <div className={`p-2 bg-${color}-500/10 rounded-lg text-${color}-400`}>
                    <Icon size={20} />
                </div>
            </div>
            <div className="flex flex-col">
                <span className="text-2xl font-bold text-white">{value}</span>
                {subValue && (
                    <span className="text-xs text-gray-500 mt-1">{subValue}</span>
                )}
            </div>
        </div>
    );
};

export default StatsCard;
