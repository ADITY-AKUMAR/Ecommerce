import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState({
    latitude: null,
    longitude: null,
    address: null,
    loading: true,
    error: null,
  });

  // Get user's current location
  const getCurrentLocation = () => {
    setLocation(prev => ({ ...prev, loading: true, error: null }));

    if (!navigator.geolocation) {
      const error = 'Geolocation is not supported by this browser';
      setLocation(prev => ({ ...prev, loading: false, error }));
      toast.error(error);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        
        try {
          // Get address from coordinates (using a reverse geocoding service)
          const address = await getAddressFromCoordinates(latitude, longitude);
          
          setLocation({
            latitude,
            longitude,
            address,
            loading: false,
            error: null,
          });
          
          // Store in localStorage for persistence
          localStorage.setItem('userLocation', JSON.stringify({
            latitude,
            longitude,
            address,
          }));
          
          toast.success('Location detected successfully!');
        } catch (error) {
          console.error('Error getting address:', error);
          setLocation({
            latitude,
            longitude,
            address: null,
            loading: false,
            error: null,
          });
          
          localStorage.setItem('userLocation', JSON.stringify({
            latitude,
            longitude,
            address: null,
          }));
        }
      },
      (error) => {
        let errorMessage = 'Unable to retrieve location';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied by user';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out';
            break;
          default:
            errorMessage = 'An unknown error occurred';
        }
        
        setLocation(prev => ({ ...prev, loading: false, error: errorMessage }));
        toast.error(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 300000, // 5 minutes
      }
    );
  };

  // Get address from coordinates using a reverse geocoding service
  const getAddressFromCoordinates = async (latitude, longitude) => {
    try {
      // Using OpenStreetMap Nominatim service (free)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch address');
      }
      
      const data = await response.json();
      return data.display_name || 'Address not found';
    } catch (error) {
      console.error('Error fetching address:', error);
      return null;
    }
  };

  // Set manual location
  const setManualLocation = async (latitude, longitude) => {
    setLocation(prev => ({ ...prev, loading: true }));
    
    try {
      const address = await getAddressFromCoordinates(latitude, longitude);
      
      setLocation({
        latitude,
        longitude,
        address,
        loading: false,
        error: null,
      });
      
      localStorage.setItem('userLocation', JSON.stringify({
        latitude,
        longitude,
        address,
      }));
      
      toast.success('Location updated successfully!');
    } catch (error) {
      setLocation({
        latitude,
        longitude,
        address: null,
        loading: false,
        error: null,
      });
      
      localStorage.setItem('userLocation', JSON.stringify({
        latitude,
        longitude,
        address: null,
      }));
    }
  };

  // Calculate distance between two points
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in kilometers
    return Math.round(distance * 100) / 100; // Round to 2 decimal places
  };

  // Load location from localStorage on mount
  useEffect(() => {
    const savedLocation = localStorage.getItem('userLocation');
    if (savedLocation) {
      try {
        const parsedLocation = JSON.parse(savedLocation);
        setLocation({
          ...parsedLocation,
          loading: false,
          error: null,
        });
      } catch (error) {
        console.error('Error parsing saved location:', error);
        setLocation(prev => ({ ...prev, loading: false }));
      }
    } else {
      // Try to get current location if not saved
      getCurrentLocation();
    }
  }, []);

  const value = {
    location,
    getCurrentLocation,
    setManualLocation,
    calculateDistance,
    hasLocation: location.latitude !== null && location.longitude !== null,
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};