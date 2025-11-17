
import React from 'react';
import { useApp } from '../../context/AppContext';
import BusinessDashboard from './BusinessDashboard';
import PlaceRegistrationForm from './PlaceRegistrationForm';

const BusinessView = () => {
    const { state } = useApp();
    const { businessPlace } = state;

    if (businessPlace) {
        return <BusinessDashboard place={businessPlace} />;
    } else {
        return <PlaceRegistrationForm />;
    }
};

export default BusinessView;
