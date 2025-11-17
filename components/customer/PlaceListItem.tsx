
import React from 'react';
import { PlaceWithQueue, CrowdStatus } from '../../types';
import { useApp } from '../../context/AppContext';
import { translations } from '../../constants';
import { PeopleIcon, ClockIcon } from '../common/Icons';

const getCrowdStatus = (queueCount: number, avgServiceTime: number): CrowdStatus => {
    const waitTime = queueCount * avgServiceTime;
    if (waitTime > 45) return CrowdStatus.High;
    if (waitTime > 15) return CrowdStatus.Normal;
    return CrowdStatus.Low;
};

const CrowdIndicator = ({ status }: { status: CrowdStatus }) => {
    const statusMap = {
        [CrowdStatus.Low]: { text: '😀 LOW', color: 'bg-green-100 text-green-800' },
        [CrowdStatus.Normal]: { text: '😐 NORMAL', color: 'bg-yellow-100 text-yellow-800' },
        [CrowdStatus.High]: { text: '😣 HIGH', color: 'bg-red-100 text-red-800' },
    };
    return (
        <span className={`px-2 py-1 text-xs font-bold rounded-full ${statusMap[status].color}`}>
            {statusMap[status].text}
        </span>
    );
};

interface PlaceListItemProps {
    place: PlaceWithQueue;
    onSelect: (place: PlaceWithQueue) => void;
}

const PlaceListItem = ({ place, onSelect }: PlaceListItemProps) => {
    const { state } = useApp();
    const { language } = state;
    const t = translations[language];

    const waitTime = place.queue.currentCount * place.avgServiceTimeMinutes;
    const crowdStatus = getCrowdStatus(place.queue.currentCount, place.avgServiceTimeMinutes);

    return (
        <div onClick={() => onSelect(place)} className="bg-white p-4 rounded-lg shadow-sm cursor-pointer hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-lg font-bold text-gray-800">{place.name}</h3>
                    <p className="text-sm text-gray-500">{place.category}</p>
                </div>
                <CrowdIndicator status={crowdStatus} />
            </div>
            <div className="mt-3 flex justify-between items-center text-sm text-gray-700">
                <div className="flex items-center space-x-2">
                    <PeopleIcon className="h-5 w-5 text-blue-500" />
                    <span>{`${place.queue.currentCount} ${t.peopleInQueue}`}</span>
                </div>
                <div className="flex items-center space-x-2">
                    <ClockIcon className="h-5 w-5 text-orange-500" />
                    <span>~{waitTime} {t.minutes}</span>
                </div>
            </div>
             {place.queue.status === 'PAUSED' && <p className="text-center mt-2 text-sm font-semibold text-yellow-600 bg-yellow-100 p-2 rounded-md">{t.queuePaused}</p>}
             {!place.queue.tokensActive && place.queue.status === 'OPEN' && <p className="text-center mt-2 text-sm font-semibold text-red-600 bg-red-100 p-2 rounded-md">{t.tokensStopped}</p>}
        </div>
    );
};

export default PlaceListItem;
