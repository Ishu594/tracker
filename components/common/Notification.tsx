import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';

interface NotificationProps {
  message: string;
  duration?: number;
}

const Notification = ({ message, duration = 7000 }: NotificationProps) => {
    const { hideNotification } = useApp();

    useEffect(() => {
        const timer = setTimeout(() => {
            hideNotification();
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, hideNotification]);

    return (
        <div className="fixed top-5 right-5 bg-green-500 text-white p-4 rounded-lg shadow-lg z-50 animate-fade-in-down w-11/12 max-w-sm">
            <div className="flex items-start">
                <svg className="w-6 h-6 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <p className="flex-grow">{message}</p>
                <button onClick={hideNotification} className="ml-4 -mr-2 -mt-2 p-2 text-white font-bold">
                    &times;
                </button>
            </div>
        </div>
    );
};

export default Notification;
