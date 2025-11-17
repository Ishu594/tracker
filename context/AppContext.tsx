import React, { createContext, useContext, useReducer, useEffect, ReactNode, useCallback } from 'react';
import { Language, UserRole, PlaceWithQueue, User, Place, Queue, Alert } from '../types';
import { getPlaces, updateQueue as apiUpdateQueue, registerPlace as apiRegisterPlace } from '../services/mockApi';
import { useGeolocation } from '../hooks/useGeolocation';

interface AppState {
  role: UserRole;
  language: Language;
  places: PlaceWithQueue[];
  user: User | null;
  businessPlace: PlaceWithQueue | null;
  isLoading: boolean;
  error: string | null;
  favorites: string[];
  alerts: Alert[];
  notification: { message: string } | null;
}

type Action =
  | { type: 'SET_ROLE'; payload: UserRole }
  | { type: 'SET_LANGUAGE'; payload: Language }
  | { type: 'FETCH_PLACES_START' }
  | { type: 'FETCH_PLACES_SUCCESS'; payload: PlaceWithQueue[] }
  | { type: 'FETCH_PLACES_FAILURE'; payload: string }
  | { type: 'UPDATE_QUEUE'; payload: { placeId: string; newCount: number } }
  | { type: 'UPDATE_QUEUE_STATUS'; payload: { placeId: string; status: Queue['status'] } }
  | { type: 'UPDATE_TOKEN_STATUS'; payload: { placeId: string; active: boolean } }
  | { type: 'REGISTER_PLACE_SUCCESS'; payload: PlaceWithQueue }
  | { type: 'TOGGLE_FAVORITE'; payload: string }
  | { type: 'ADD_ALERT'; payload: Alert }
  | { type: 'REMOVE_ALERT'; payload: string /* alertId */ }
  | { type: 'SHOW_NOTIFICATION'; payload: { message: string } }
  | { type: 'HIDE_NOTIFICATION' };

const initialState: AppState = {
  role: 'customer',
  language: 'en',
  places: [],
  user: { id: 'customer1', role: 'customer', phone: '', language: 'en', favorites: [] },
  businessPlace: null,
  isLoading: true,
  error: null,
  favorites: [],
  alerts: [],
  notification: null,
};

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'SET_ROLE':
      return { ...state, role: action.payload, isLoading: true }; // Set loading true when role changes to refetch data
    case 'SET_LANGUAGE':
      return { ...state, language: action.payload };
    case 'FETCH_PLACES_START':
      return { ...state, isLoading: true, error: null };
    case 'FETCH_PLACES_SUCCESS':
      const businessPlace = action.payload.find(p => p.ownerId === 'business1') || null;
      return { ...state, isLoading: false, places: action.payload, businessPlace };
    case 'FETCH_PLACES_FAILURE':
      return { ...state, isLoading: false, error: action.payload };
    case 'UPDATE_QUEUE': {
      const { placeId, newCount } = action.payload;
      const updatePlaces = (places: PlaceWithQueue[]) => places.map(p => 
        p.id === placeId 
        ? { ...p, queue: { ...p.queue, currentCount: newCount, lastUpdated: new Date().toISOString() } }
        : p
      );
      return {
          ...state,
          places: updatePlaces(state.places),
          businessPlace: state.businessPlace && state.businessPlace.id === placeId 
              ? { ...state.businessPlace, queue: { ...state.businessPlace.queue, currentCount: newCount, lastUpdated: new Date().toISOString() } } 
              : state.businessPlace
      };
    }
     case 'UPDATE_QUEUE_STATUS': {
        const { placeId, status } = action.payload;
        const updatePlaces = (places: PlaceWithQueue[]) => places.map(p => 
            p.id === placeId ? { ...p, queue: { ...p.queue, status } } : p
        );
        return {
            ...state,
            places: updatePlaces(state.places),
            businessPlace: state.businessPlace && state.businessPlace.id === placeId 
                ? { ...state.businessPlace, queue: { ...state.businessPlace.queue, status } }
                : state.businessPlace
        };
    }
    case 'UPDATE_TOKEN_STATUS': {
        const { placeId, active } = action.payload;
        const updatePlaces = (places: PlaceWithQueue[]) => places.map(p => 
            p.id === placeId ? { ...p, queue: { ...p.queue, tokensActive: active } } : p
        );
        return {
            ...state,
            places: updatePlaces(state.places),
            businessPlace: state.businessPlace && state.businessPlace.id === placeId
                ? { ...state.businessPlace, queue: { ...state.businessPlace.queue, tokensActive: active } }
                : state.businessPlace
        };
    }
    case 'REGISTER_PLACE_SUCCESS':
      return {
        ...state,
        places: [...state.places, action.payload],
        businessPlace: action.payload
      }
    case 'TOGGLE_FAVORITE':
      const newFavorites = state.favorites.includes(action.payload)
        ? state.favorites.filter(id => id !== action.payload)
        : [...state.favorites, action.payload];
      return { ...state, favorites: newFavorites };
    case 'ADD_ALERT':
      const filteredAlerts = state.alerts.filter(a => a.placeId !== action.payload.placeId);
      return { ...state, alerts: [...filteredAlerts, action.payload] };
    case 'REMOVE_ALERT':
      return { ...state, alerts: state.alerts.filter(a => a.id !== action.payload) };
    case 'SHOW_NOTIFICATION':
      return { ...state, notification: action.payload };
    case 'HIDE_NOTIFICATION':
      return { ...state, notification: null };
    default:
      return state;
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
  setRole: (role: UserRole) => void;
  setLanguage: (language: Language) => void;
  updateQueue: (placeId: string, newCount: number) => Promise<void>;
  updateQueueStatus: (placeId: string, status: Queue['status']) => Promise<void>;
  updateTokenStatus: (placeId: string, active: boolean) => Promise<void>;
  registerPlace: (placeData: Omit<Place, 'id' | 'ownerId'>) => Promise<void>;
  toggleFavorite: (placeId: string) => void;
  addAlert: (alertData: Omit<Alert, 'id' | 'userId' | 'isActive'>) => void;
  removeAlert: (alertId: string) => void;
  hideNotification: () => void;
}>({
  state: initialState,
  dispatch: () => null,
  setRole: () => {},
  setLanguage: () => {},
  updateQueue: async () => {},
  updateQueueStatus: async () => {},
  updateTokenStatus: async () => {},
  registerPlace: async () => {},
  toggleFavorite: () => {},
  addAlert: () => {},
  removeAlert: () => {},
  hideNotification: () => {},
});

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { location } = useGeolocation();

  const fetchPlacesData = useCallback(async () => {
    if (location) {
      dispatch({ type: 'FETCH_PLACES_START' });
      try {
        const placesData = await getPlaces(location.latitude, location.longitude);
        dispatch({ type: 'FETCH_PLACES_SUCCESS', payload: placesData });
      } catch (err) {
        dispatch({ type: 'FETCH_PLACES_FAILURE', payload: 'Failed to fetch places.' });
      }
    }
  }, [location]);

  useEffect(() => {
    fetchPlacesData();
  }, [fetchPlacesData, state.role]);


  const setRole = (role: UserRole) => dispatch({ type: 'SET_ROLE', payload: role });
  const setLanguage = (language: Language) => dispatch({ type: 'SET_LANGUAGE', payload: language });

  const updateQueue = async (placeId: string, newCount: number) => {
      const alert = state.alerts.find(a => a.placeId === placeId && a.isActive);
      if (alert) {
          if (alert.type === 'queue_below' && newCount < alert.value) {
              const place = state.places.find(p => p.id === placeId);
              const message = `Queue at ${place?.name || 'a place'} is now ${newCount} people!`;
              dispatch({ type: 'SHOW_NOTIFICATION', payload: { message } });
              dispatch({ type: 'REMOVE_ALERT', payload: alert.id });
          }
      }
    await apiUpdateQueue(placeId, newCount);
    dispatch({ type: 'UPDATE_QUEUE', payload: { placeId, newCount } });
  };
  
  const updateQueueStatus = async (placeId: string, status: Queue['status']) => {
    dispatch({ type: 'UPDATE_QUEUE_STATUS', payload: { placeId, status } });
  };

  const updateTokenStatus = async (placeId: string, active: boolean) => {
    dispatch({ type: 'UPDATE_TOKEN_STATUS', payload: { placeId, active } });
  };

  const registerPlace = async (placeData: Omit<Place, 'id' | 'ownerId'>) => {
      const newPlace = await apiRegisterPlace(placeData);
      dispatch({ type: 'REGISTER_PLACE_SUCCESS', payload: newPlace });
  };
  
  const toggleFavorite = (placeId: string) => {
    dispatch({ type: 'TOGGLE_FAVORITE', payload: placeId });
  };

  const addAlert = (alertData: Omit<Alert, 'id' | 'userId' | 'isActive'>) => {
    const newAlert: Alert = {
      ...alertData,
      id: `alert-${Date.now()}`,
      userId: state.user!.id,
      isActive: true,
    };
    dispatch({ type: 'ADD_ALERT', payload: newAlert });
  };
  
  const removeAlert = (alertId: string) => {
    dispatch({ type: 'REMOVE_ALERT', payload: alertId });
  };

  const hideNotification = () => dispatch({ type: 'HIDE_NOTIFICATION' });

  return (
    <AppContext.Provider value={{ state, dispatch, setRole, setLanguage, updateQueue, registerPlace, toggleFavorite, updateQueueStatus, updateTokenStatus, addAlert, removeAlert, hideNotification }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);