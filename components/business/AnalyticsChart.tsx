
import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getAnalytics } from '../../services/mockApi';
import { PlaceAnalytics } from '../../types';
import { useApp } from '../../context/AppContext';
import { translations } from '../../constants';

interface AnalyticsChartProps {
    placeId: string;
}

const AnalyticsChart = ({ placeId }: AnalyticsChartProps) => {
    const [data, setData] = useState<PlaceAnalytics | null>(null);
    const [loading, setLoading] = useState(true);
    const { state } = useApp();
    const t = translations[state.language];

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const analyticsData = await getAnalytics(placeId);
            setData(analyticsData || null);
            setLoading(false);
        };
        fetchData();
    }, [placeId]);
    
    const chartData = data?.history.map(h => ({
        time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        queueLength: h.count
    }));

    if (loading) {
        return <div className="text-center py-10">Loading analytics...</div>;
    }

    if (!data || data.history.length < 2) {
        return <div className="text-center py-10 text-gray-500">Not enough data to display analytics. Please manage your queue to see data here.</div>;
    }

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-center text-gray-700">{t.queueLengthOverTime}</h3>
            <div style={{ width: '100%', height: 300 }}>
                 <ResponsiveContainer>
                    <LineChart
                        data={chartData}
                        margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="queueLength" name={t.queueLength} stroke="#4f46e5" strokeWidth={2} activeDot={{ r: 8 }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default AnalyticsChart;
