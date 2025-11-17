
import React, { useState } from 'react';
import { PlaceWithQueue } from '../../types';
import { useApp } from '../../context/AppContext';
import { translations } from '../../constants';
import AnalyticsChart from './AnalyticsChart';
import { ChartBarIcon, PeopleIcon } from '../common/Icons';

interface BusinessDashboardProps {
  place: PlaceWithQueue;
}

const BusinessDashboard = ({ place }: BusinessDashboardProps) => {
  const { state, updateQueue, updateQueueStatus, updateTokenStatus } = useApp();
  const { language } = state;
  const t = translations[language];

  const [activeTab, setActiveTab] = useState<'dashboard' | 'analytics'>('dashboard');

  const handleAdd = () => {
    updateQueue(place.id, place.queue.currentCount + 1);
  };

  const handleServe = () => {
    if (place.queue.currentCount > 0) {
      updateQueue(place.id, place.queue.currentCount - 1);
    }
  };
  
  const handleTogglePause = () => {
    const newStatus = place.queue.status === 'PAUSED' ? 'OPEN' : 'PAUSED';
    updateQueueStatus(place.id, newStatus);
  };
  
  const handleToggleTokens = () => {
    updateTokenStatus(place.id, !place.queue.tokensActive);
  };

  const waitTime = place.queue.currentCount * place.avgServiceTimeMinutes;

  return (
    <div className="bg-white p-4 rounded-lg shadow-lg max-w-lg mx-auto">
      <h2 className="text-xl md:text-2xl font-bold text-center text-indigo-700 mb-2">{place.name}</h2>
      <p className="text-center text-gray-500 mb-4">{t.businessDashboard}</p>

      <div className="flex border-b mb-4">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex-1 py-2 text-center font-semibold flex justify-center items-center gap-2 ${activeTab === 'dashboard' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500'}`}
        >
          <PeopleIcon className="h-5 w-5" /> {t.queueManagement}
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex-1 py-2 text-center font-semibold flex justify-center items-center gap-2 ${activeTab === 'analytics' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500'}`}
        >
          <ChartBarIcon className="h-5 w-5" /> {t.analytics}
        </button>
      </div>

      {activeTab === 'dashboard' ? (
        <div className="space-y-4">
          <div className="bg-indigo-50 p-6 rounded-lg text-center">
              <div className="grid grid-cols-2 divide-x divide-indigo-200">
                  <div>
                    <p className="text-sm text-indigo-800">{t.currentQueue}</p>
                    <p className="text-5xl font-extrabold text-indigo-900">{place.queue.currentCount}</p>
                  </div>
                  <div>
                    <p className="text-sm text-indigo-800">{t.estWaitTime}</p>
                    <p className="text-5xl font-extrabold text-indigo-900">~{waitTime}<span className="text-2xl align-baseline">{t.minutes}</span></p>
                  </div>
              </div>
               {place.queue.status === 'PAUSED' && <p className="text-center mt-4 text-sm font-semibold text-yellow-700 p-2 bg-yellow-100 rounded-md">{t.queuePaused}</p>}
               {!place.queue.tokensActive && place.queue.status === 'OPEN' && <p className="text-center mt-4 text-sm font-semibold text-red-700 p-2 bg-red-100 rounded-md">{t.tokensStopped}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button onClick={handleAdd} className="w-full bg-blue-600 text-white font-bold py-4 px-4 rounded-lg hover:bg-blue-700 transition-colors text-lg disabled:bg-blue-300" disabled={place.queue.status === 'PAUSED' || !place.queue.tokensActive}>{t.addPerson}</button>
            <button onClick={handleServe} className="w-full bg-green-600 text-white font-bold py-4 px-4 rounded-lg hover:bg-green-700 transition-colors text-lg disabled:bg-gray-400" disabled={place.queue.currentCount === 0}>{t.personServed}</button>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
              <button onClick={handleTogglePause} className={`w-full font-bold py-3 px-4 rounded-lg transition-colors ${place.queue.status === 'PAUSED' ? 'bg-yellow-500 text-white hover:bg-yellow-600' : 'bg-yellow-200 text-yellow-800 hover:bg-yellow-300'}`}>
                {place.queue.status === 'PAUSED' ? t.resumeQueue : t.pauseQueue}
              </button>
              <button onClick={handleToggleTokens} className={`w-full font-bold py-3 px-4 rounded-lg transition-colors ${!place.queue.tokensActive ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-red-200 text-red-800 hover:bg-red-300'}`}>
                {!place.queue.tokensActive ? t.allowTokens : t.stopTokens}
              </button>
          </div>
        </div>
      ) : (
        <AnalyticsChart placeId={place.id} />
      )}
    </div>
  );
};

export default BusinessDashboard;
