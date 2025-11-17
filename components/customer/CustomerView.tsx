
import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { PlaceWithQueue, PlaceCategory } from '../../types';
import { translations, PLACE_CATEGORIES } from '../../constants';
import PlaceListItem from './PlaceListItem';
import PlaceDetail from './PlaceDetail';

const CustomerView = () => {
  const { state } = useApp();
  const { places, language, favorites } = state;
  const t = translations[language];

  const [activeTab, setActiveTab] = useState<'nearby' | 'favorites'>('nearby');
  const [selectedPlace, setSelectedPlace] = useState<PlaceWithQueue | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<PlaceCategory>(PlaceCategory.All);

  const filteredPlaces = useMemo(() => {
    let placesToFilter: PlaceWithQueue[] = [];
    if (activeTab === 'nearby') {
        placesToFilter = places;
    } else {
        placesToFilter = places.filter(p => favorites.includes(p.id));
    }
    
    return placesToFilter.filter(place => {
      const nameMatch = place.name.toLowerCase().includes(searchTerm.toLowerCase());
      const categoryMatch = filter === PlaceCategory.All || place.category === filter;
      return nameMatch && categoryMatch;
    });
  }, [places, searchTerm, filter, activeTab, favorites]);

  if (selectedPlace) {
    return <PlaceDetail place={selectedPlace} onBack={() => setSelectedPlace(null)} />;
  }
  
  const hasContent = activeTab === 'nearby' ? places.length > 0 : favorites.length > 0;
  const noContentMessage = activeTab === 'nearby' ? t.noNearbyPlaces : t.noFavorites;

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex border-b">
            <button 
                onClick={() => setActiveTab('nearby')}
                className={`flex-1 py-2 text-center font-semibold ${activeTab === 'nearby' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
            >
                {t.nearbyPlaces}
            </button>
            <button 
                onClick={() => setActiveTab('favorites')}
                className={`flex-1 py-2 text-center font-semibold ${activeTab === 'favorites' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
            >
                {t.favorites}
            </button>
        </div>

        <div className="mt-4">
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div className="mt-2">
            <label className="text-sm font-medium text-gray-700">{t.filterByType}</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as PlaceCategory)}
              className="w-full mt-1 p-2 bg-gray-100 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            >
              {PLACE_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
        </div>
      </div>

      {hasContent ? (
        filteredPlaces.length > 0 ? (
          <div className="space-y-3">
            {filteredPlaces.map(place => (
              <PlaceListItem key={place.id} place={place} onSelect={() => setSelectedPlace(place)} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
              <p className="text-gray-500">No places match your search/filter.</p>
          </div>
        )
      ) : (
          <div className="text-center py-10">
              <p className="text-gray-500">{noContentMessage}</p>
          </div>
      )}
    </div>
  );
};

export default CustomerView;
