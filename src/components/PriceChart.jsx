import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const PriceChart = ({ history }) => {
    // Prepare data: reverse history to show oldest to newest
    const data = [...history].reverse().map(entry => ({
        month: `Mês ${entry.month}`,
        price: entry.price,
        variation: entry.variation
    }));

    if (data.length === 0) {
        return (
            <div className="h-64 flex items-center justify-center text-gray-500 bg-gray-800/50 rounded-xl border border-gray-700">
                Aguardando dados para gerar o gráfico...
            </div>
        );
    }

    const currentPrice = data[data.length - 1]?.price;
    const previousPrice = data[data.length - 2]?.price || currentPrice;
    const isPositive = currentPrice >= previousPrice;
    const color = isPositive ? "#4ade80" : "#f87171"; // green-400 : red-400

    return (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider">Histórico do Bitcoin</h3>
                <div className={`text-sm font-mono ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                    ${currentPrice?.toLocaleString()}
                </div>
            </div>

            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                        <XAxis
                            dataKey="month"
                            stroke="#9ca3af"
                            tick={{ fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#9ca3af"
                            tick={{ fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                            domain={['auto', 'auto']}
                            tickFormatter={(value) => `$${value / 1000}k`}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
                            itemStyle={{ color: '#fff' }}
                            formatter={(value) => [`$${value.toLocaleString()}`, 'Preço']}
                        />
                        <Area
                            type="monotone"
                            dataKey="price"
                            stroke={color}
                            fillOpacity={1}
                            fill="url(#colorPrice)"
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default PriceChart;
