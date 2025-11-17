import React, { useState } from 'react';
import { PlaceWithQueue, CrowdStatus } from '../../types';
import { useApp } from '../../context/AppContext';
import { translations } from '../../constants';
import { ClockIcon, HeartIcon, LocationIcon, PeopleIcon } from '../common/Icons';
import { formatDistanceToNow } from 'date-fns';
import AlertModal from './AlertModal';

const getCrowdStatus = (queueCount: number, avgServiceTime: number): CrowdStatus => {
    const waitTime = queueCount * avgServiceTime;
    if (waitTime > 45) return CrowdStatus.High;
    if (waitTime > 15) return CrowdStatus.Normal;
    return CrowdStatus.Low;
};

const CrowdIndicator = ({ status, t }: { status: CrowdStatus, t: any }) => {
    const statusMap = {
        [CrowdStatus.Low]: { text: t.low, color: 'text-green-600' },
        [CrowdStatus.Normal]: { text: t.normal, color: 'text-yellow-600' },
        [CrowdStatus.High]: { text: t.high, color: 'text-red-600' },
    };
    return (
        <span className={`font-bold ${statusMap[status].color}`}>
            {statusMap[status].text}
        </span>
    );
};

interface PlaceDetailProps {
    place: PlaceWithQueue;
    onBack: () => void;
}

const PlaceDetail = ({ place, onBack }: PlaceDetailProps) => {
    const { state, toggleFavorite } = useApp();
    const { language, favorites, alerts } = state;
    const t = translations[language];

    const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);

    const waitTime = place.queue.currentCount * place.avgServiceTimeMinutes;
    const crowdStatus = getCrowdStatus(place.queue.currentCount, place.avgServiceTimeMinutes);
    const lastUpdated = formatDistanceToNow(new Date(place.queue.lastUpdated), { addSuffix: true });
    const isFavorite = favorites.includes(place.id);
    const existingAlert = alerts.find(a => a.placeId === place.id && a.isActive);

    return (
        <div className="bg-white p-4 rounded-lg shadow-lg animate-fade-in">
            <div className="flex justify-between items-center mb-4">
                <button onClick={onBack} className="text-blue-600 font-semibold">&larr; Back</button>
                 <button onClick={() => toggleFavorite(place.id)} className={`p-2 rounded-full transition-colors ${isFavorite ? 'text-red-500 bg-red-100' : 'text-gray-500 bg-gray-100'}`}>
                    <HeartIcon className="h-6 w-6" filled={isFavorite} />
                </button>
            </div>

            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">{place.name}</h2>
                <p className="text-md text-gray-500">{place.category}</p>
            </div>
            
            <div className="space-y-4">
                <div className="flex items-center space-x-3 text-gray-700">
                    <LocationIcon className="h-6 w-6 text-gray-400"/>
                    <span>{place.address}</span>
                </div>
                <div className="flex items-center space-x-3 text-gray-700">
                    <ClockIcon className="h-6 w-6 text-gray-400"/>
                    <span>{t.openingHours}: {place.openingTime} - {place.closingTime}</span>
                </div>
            </div>

            <div className="my-6 p-4 bg-blue-50 rounded-lg border border-blue-200 text-center">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-sm text-blue-800">{t.peopleInLine}</p>
                        <p className="text-3xl font-bold text-blue-900">{place.queue.currentCount}</p>
                    </div>
                    <div>
                        <p className="text-sm text-blue-800">{t.waitTime}</p>
                        <p className="text-3xl font-bold text-blue-900">~{waitTime} <span className="text-lg">{t.minutes}</span></p>
                    </div>
                </div>
                <div className="mt-4">
                    <p className="text-sm text-blue-800">{t.crowdStatus}: <CrowdIndicator status={crowdStatus} t={t}/></p>
                </div>
                 {place.queue.status === 'PAUSED' && <p className="mt-4 text-sm font-semibold text-yellow-700">{t.queuePaused}</p>}
                 {!place.queue.tokensActive && place.queue.status === 'OPEN' && <p className="mt-4 text-sm font-semibold text-red-700">{t.tokensStopped}</p>}
            </div>

            <p className="text-center text-xs text-gray-400 mb-6">{`${t.lastUpdated} ${lastUpdated}`}</p>

            <div className="grid grid-cols-2 gap-4">
                <a 
                  href={`https://maps.google.com/?q=${place.latitude},${place.longitude}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full bg-green-500 text-white text-center font-bold py-3 px-4 rounded-lg hover:bg-green-600 transition-colors"
                >
                    {t.navigate}
                </a>
                <button 
                    onClick={() => setIsAlertModalOpen(true)}
                    className={`w-full font-bold py-3 px-4 rounded-lg transition-colors ${existingAlert ? 'bg-teal-500 hover:bg-teal-600 text-white' : 'bg-orange-500 hover:bg-orange-600 text-white'}`}
                >
                    {existingAlert ? 'Update Alert' : t.setAlert}
                </button>
            </div>

            {isAlertModalOpen && (
                <AlertModal place={place} onClose={() => setIsAlertModalOpen(false)} />
            )}
        </div>
    );
};

export default PlaceDetail;