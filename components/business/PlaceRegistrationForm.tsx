
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { translations, PLACE_CATEGORIES } from '../../constants';
import { Place, PlaceCategory } from '../../types';

const PlaceRegistrationForm = () => {
    const { state, registerPlace } = useApp();
    const { language } = state;
    const t = translations[language];

    const [formData, setFormData] = useState({
        name: '',
        category: PlaceCategory.Bank,
        address: '',
        openingTime: '09:00',
        closingTime: '17:00',
        avgServiceTimeMinutes: 5,
        // Mocking lat/long for this demo
        latitude: 18.5204,
        longitude: 73.8567,
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'avgServiceTimeMinutes' ? parseInt(value) : value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await registerPlace(formData);
        } catch (error) {
            console.error("Registration failed", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md max-w-lg mx-auto">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">{t.registerYourPlace}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">{t.placeName}</label>
                    <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"/>
                </div>
                 <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700">{t.category}</label>
                    <select name="category" id="category" value={formData.category} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                        {PLACE_CATEGORIES.filter(c => c !== PlaceCategory.All).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="address" className="block text-sm font-medium text-gray-700">{t.address}</label>
                    <input type="text" name="address" id="address" value={formData.address} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"/>
                </div>
                <div>
                    <label htmlFor="avgServiceTimeMinutes" className="block text-sm font-medium text-gray-700">{t.avgServiceTime}</label>
                    <input type="number" name="avgServiceTimeMinutes" id="avgServiceTimeMinutes" value={formData.avgServiceTimeMinutes} onChange={handleChange} required min="1" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"/>
                </div>

                <button type="submit" disabled={isSubmitting} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300">
                    {isSubmitting ? 'Registering...' : t.register}
                </button>
            </form>
        </div>
    );
};

export default PlaceRegistrationForm;
