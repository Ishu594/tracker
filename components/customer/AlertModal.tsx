import React, { useState } from 'react';
import { PlaceWithQueue } from '../../types';
import { useApp } from '../../context/AppContext';
import { translations } from '../../constants';

interface AlertModalProps {
  place: PlaceWithQueue;
  onClose: () => void;
}

const AlertModal = ({ place, onClose }: AlertModalProps) => {
  const { state, addAlert, removeAlert } = useApp();
  const { language, alerts } = state;
  const t = translations[language];

  const existingAlert = alerts.find(a => a.placeId === place.id && a.isActive);

  const [queueValue, setQueueValue] = useState(existingAlert?.value || 10);

  const handleSetAlert = () => {
    if (queueValue > 0) {
        addAlert({
          placeId: place.id,
          type: 'queue_below',
          value: queueValue,
        });
        onClose();
    }
  };

  const handleRemoveAlert = () => {
    if (existingAlert) {
      removeAlert(existingAlert.id);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-30 animate-fade-in" onClick={onClose}>
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-sm mx-4" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-bold mb-4 text-gray-800">Set Alert for {place.name}</h3>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="queueValue" className="block text-sm font-medium text-gray-700">
              Notify me when queue is less than:
            </label>
            <div className="mt-1 flex items-center">
              <input
                type="number"
                id="queueValue"
                value={queueValue}
                onChange={e => setQueueValue(parseInt(e.target.value, 10))}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                min="1"
              />
               <span className="ml-2 text-gray-600">people</span>
            </div>
          </div>
          {existingAlert && (
            <p className="text-sm text-green-700 bg-green-100 p-2 rounded-md">
              Alert is active for when the queue is less than {existingAlert.value} people.
            </p>
          )}
        </div>
        
        <div className="mt-6 flex flex-col space-y-2">
            <button
              onClick={handleSetAlert}
              className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {existingAlert ? 'Update Alert' : 'Set Alert'}
            </button>
            {existingAlert && (
               <button
                  onClick={handleRemoveAlert}
                  className="w-full bg-red-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-600 transition-colors"
               >
                  Remove Alert
               </button>
            )}
            <button
              onClick={onClose}
              className="w-full bg-gray-200 text-gray-700 font-bold py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
        </div>
      </div>
    </div>
  );
};

export default AlertModal;
