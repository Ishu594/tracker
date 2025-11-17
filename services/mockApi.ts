
import { Place, Queue, PlaceWithQueue, PlaceCategory, QueueHistory, PlaceAnalytics } from '../types';

// Haversine formula to calculate distance
const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

let places: Place[] = [
  { id: 'p1', ownerId: 'business1', name: 'SBI Main Branch', category: PlaceCategory.Bank, address: '123 MG Road, Pune', latitude: 18.5204, longitude: 73.8567, openingTime: '09:00', closingTime: '17:00', avgServiceTimeMinutes: 5 },
  { id: 'p2', ownerId: 'business2', name: 'Ruby Hall Clinic', category: PlaceCategory.Hospital, address: '456 Sassoon Road, Pune', latitude: 18.5323, longitude: 73.8741, openingTime: '00:00', closingTime: '23:59', avgServiceTimeMinutes: 15 },
  { id: 'p3', ownerId: 'business3', name: 'Pune RTO Office', category: PlaceCategory.Office, address: '789 Alandi Road, Pune', latitude: 18.5645, longitude: 73.8752, openingTime: '10:00', closingTime: '18:00', avgServiceTimeMinutes: 10 },
  { id: 'p4', ownerId: 'business4', name: 'Shree Ration Shop', category: PlaceCategory.Ration, address: '101 Kothrud, Pune', latitude: 18.5074, longitude: 73.8095, openingTime: '08:00', closingTime: '20:00', avgServiceTimeMinutes: 3 },
];

let queues: Queue[] = [
  { placeId: 'p1', currentCount: 12, status: 'OPEN', tokensActive: true, lastUpdated: new Date().toISOString() },
  { placeId: 'p2', currentCount: 5, status: 'OPEN', tokensActive: true, lastUpdated: new Date().toISOString() },
  { placeId: 'p3', currentCount: 35, status: 'OPEN', tokensActive: true, lastUpdated: new Date().toISOString() },
  { placeId: 'p4', currentCount: 2, status: 'OPEN', tokensActive: true, lastUpdated: new Date().toISOString() },
];

let analytics: PlaceAnalytics[] = [
    { placeId: 'p1', history: [
        { timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), count: 5 },
        { timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), count: 15 },
        { timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), count: 10 },
        { timestamp: new Date().toISOString(), count: 12 },
    ]},
];

export const getPlaces = (userLat: number, userLon: number): Promise<PlaceWithQueue[]> => {
  return new Promise(resolve => {
    setTimeout(() => {
      const placesWithQueues: PlaceWithQueue[] = places.map(place => {
        const queue = queues.find(q => q.placeId === place.id)!;
        const distance = getDistance(userLat, userLon, place.latitude, place.longitude);
        return { ...place, queue, distance };
      }).sort((a, b) => a.distance - b.distance);
      resolve(placesWithQueues);
    }, 500);
  });
};

export const updateQueue = (placeId: string, newCount: number): Promise<Queue> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const queueIndex = queues.findIndex(q => q.placeId === placeId);
            if (queueIndex !== -1) {
                queues[queueIndex].currentCount = newCount;
                queues[queueIndex].lastUpdated = new Date().toISOString();

                // Log for analytics
                let placeAnalytics = analytics.find(a => a.placeId === placeId);
                if (!placeAnalytics) {
                    placeAnalytics = { placeId, history: [] };
                    analytics.push(placeAnalytics);
                }
                placeAnalytics.history.push({ timestamp: new Date().toISOString(), count: newCount });

                resolve(queues[queueIndex]);
            }
        }, 200);
    });
};

export const registerPlace = (placeData: Omit<Place, 'id' | 'ownerId'>): Promise<PlaceWithQueue> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const newPlace: Place = {
                ...placeData,
                id: `p${places.length + 1}`,
                ownerId: 'business1', // hardcoded for this demo
            };
            const newQueue: Queue = {
                placeId: newPlace.id,
                currentCount: 0,
                status: 'OPEN',
                tokensActive: true,
                lastUpdated: new Date().toISOString()
            };
            places.push(newPlace);
            queues.push(newQueue);

            const newPlaceWithQueue: PlaceWithQueue = {
                ...newPlace,
                queue: newQueue,
                distance: 0 // assuming registration happens at the place
            };
            resolve(newPlaceWithQueue);
        }, 500);
    });
};

export const getAnalytics = (placeId: string): Promise<PlaceAnalytics | undefined> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve(analytics.find(a => a.placeId === placeId));
        }, 300);
    });
};
