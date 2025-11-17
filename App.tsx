import React, { useState, useMemo } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import CustomerView from './components/customer/CustomerView';
import BusinessView from './components/business/BusinessView';
import { translations } from './constants';
import { Language, UserRole } from './types';
import Notification from './components/common/Notification';

const Header = () => {
  const { state: { role, language }, setRole, setLanguage } = useApp();
  const t = translations[language];

  return (
    <header className="bg-white shadow-md sticky top-0 z-20">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <h1 className="text-xl md:text-2xl font-bold text-blue-600">
            {t.appName}
          </h1>
          <div className="flex items-center space-x-2 md:space-x-4">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-gray-100 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
            </select>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => setRole('customer')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${role === 'customer' ? 'bg-blue-600 text-white shadow' : 'bg-gray-200 text-gray-700'}`}
          >
            {t.customer}
          </button>
          <button
            onClick={() => setRole('business')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${role === 'business' ? 'bg-indigo-600 text-white shadow' : 'bg-gray-200 text-gray-700'}`}
          >
            {t.businessOwner}
          </button>
        </div>
      </div>
    </header>
  );
};

const MainApp = () => {
  const { state: { role, isLoading, notification } } = useApp();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-center">
          <svg className="animate-spin h-10 w-10 text-blue-600 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {notification && <Notification message={notification.message} />}
      <Header />
      <main className="container mx-auto p-4">
        {role === 'customer' ? <CustomerView /> : <BusinessView />}
      </main>
    </div>
  );
};


const App = () => {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
};

export default App;