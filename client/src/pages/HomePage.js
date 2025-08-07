import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useLocation } from '../context/LocationContext';
import { 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  Phone, 
  IndianRupee,
  Users,
  TrendingUp,
  Shield,
  Clock
} from 'lucide-react';
import toast from 'react-hot-toast';

const HomePage = () => {
  const { location, hasLocation, getCurrentLocation } = useLocation();
  const [workers, setWorkers] = useState([]);
  const [workerTypes, setWorkerTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    workerType: 'all',
    search: '',
    maxDistance: 3000,
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalWorkers: 0,
  });

  // Banner statistics
  const [stats, setStats] = useState({
    totalWorkers: 0,
    activeWorkers: 0,
    categories: 0,
  });

  // Fetch worker types
  useEffect(() => {
    const fetchWorkerTypes = async () => {
      try {
        const response = await axios.get('/worker/types');
        if (response.data.success) {
          setWorkerTypes(response.data.workerTypes);
        }
      } catch (error) {
        console.error('Error fetching worker types:', error);
      }
    };

    fetchWorkerTypes();
  }, []);

  // Fetch workers when location or filters change
  useEffect(() => {
    if (hasLocation) {
      fetchWorkers();
    }
  }, [hasLocation, location, filters]);

  // Fetch statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('/worker/admin/stats');
        if (response.data.success) {
          setStats({
            totalWorkers: response.data.stats.totalWorkers || 0,
            activeWorkers: response.data.stats.activeWorkers || 0,
            categories: response.data.workerTypeStats?.length || 0,
          });
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, []);

  const fetchWorkers = async (page = 1) => {
    if (!hasLocation) {
      return;
    }

    setLoading(true);
    try {
      const params = {
        latitude: location.latitude,
        longitude: location.longitude,
        maxDistance: filters.maxDistance,
        page,
        limit: 12,
      };

      if (filters.workerType && filters.workerType !== 'all') {
        params.workerType = filters.workerType;
      }

      let endpoint = '/worker/nearby';
      
      if (filters.search.trim()) {
        endpoint = '/worker/search';
        params.query = filters.search.trim();
      }

      const response = await axios.get(endpoint, { params });
      
      if (response.data.success) {
        setWorkers(response.data.workers);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Error fetching workers:', error);
      toast.error('Failed to load workers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value,
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchWorkers(1);
  };

  const handlePageChange = (newPage) => {
    fetchWorkers(newPage);
  };

  const WorkerCard = ({ worker }) => {
    const distance = location.latitude && worker.location?.coordinates ? 
      calculateDistance(
        location.latitude,
        location.longitude,
        worker.location.coordinates[1],
        worker.location.coordinates[0]
      ) : null;

    return (
      <div className="worker-card">
        <Link to={`/worker/${worker._id}`} className="worker-card-link">
          <div className="worker-photo">
            {worker.photo ? (
              <img src={worker.photo} alt={worker.name} />
            ) : (
              <div className="photo-placeholder">
                {getWorkerTypeIcon(worker.workerType)}
              </div>
            )}
            {worker.isVerified && (
              <div className="verified-badge">
                <Shield size={12} />
              </div>
            )}
          </div>
          
          <div className="worker-info">
            <h3 className="worker-name">{worker.name}</h3>
            <p className="worker-type">{getWorkerTypeLabel(worker.workerType)}</p>
            
            <div className="worker-rating">
              <Star size={14} fill="currentColor" />
              <span>{worker.rating ? worker.rating.toFixed(1) : 'New'}</span>
              {worker.totalRatings > 0 && (
                <span className="rating-count">({worker.totalRatings})</span>
              )}
            </div>

            <div className="worker-location">
              <MapPin size={14} />
              <span>{distance ? `${distance} km away` : 'Location not available'}</span>
            </div>

            <div className="worker-charge">
              <IndianRupee size={14} />
              <span>₹{worker.dailyCharge}/day</span>
            </div>

            <div className="worker-experience">
              <Clock size={14} />
              <span>{worker.experience} years experience</span>
            </div>
          </div>
        </Link>
      </div>
    );
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 100) / 100;
  };

  const getWorkerTypeIcon = (type) => {
    const icons = {
      plumber: '🔧',
      electrician: '⚡',
      carpenter: '🔨',
      painter: '🎨',
      mason: '🧱',
      cleaner: '🧹',
      gardener: '🌱',
      mechanic: '🔧',
      other: '👷',
    };
    return icons[type] || '👷';
  };

  const getWorkerTypeLabel = (type) => {
    const worker = workerTypes.find(w => w.value === type);
    return worker ? worker.label : type;
  };

  if (!hasLocation) {
    return (
      <div className="homepage">
        <div className="location-required">
          <div className="container">
            <div className="location-prompt">
              <MapPin size={48} />
              <h2>Location Required</h2>
              <p>We need your location to show workers in your area</p>
              <button 
                onClick={getCurrentLocation}
                className="btn btn-primary"
              >
                Enable Location
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="homepage">
      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              Find Skilled Workers in Your Area
            </h1>
            <p className="hero-subtitle">
              Connect with trusted professionals for all your home and business needs
            </p>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="hero-search">
              <div className="search-input-group">
                <Search size={20} />
                <input
                  type="text"
                  placeholder="Search for workers, services..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>

            {/* Stats */}
            <div className="hero-stats">
              <div className="stat-item">
                <Users size={24} />
                <div>
                  <span className="stat-number">{stats.activeWorkers}+</span>
                  <span className="stat-label">Active Workers</span>
                </div>
              </div>
              <div className="stat-item">
                <TrendingUp size={24} />
                <div>
                  <span className="stat-number">{stats.categories}+</span>
                  <span className="stat-label">Categories</span>
                </div>
              </div>
              <div className="stat-item">
                <Shield size={24} />
                <div>
                  <span className="stat-number">100%</span>
                  <span className="stat-label">Verified</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters and Results */}
      <section className="workers-section">
        <div className="container">
          {/* Filters */}
          <div className="filters-bar">
            <div className="filter-group">
              <Filter size={16} />
              <select
                value={filters.workerType}
                onChange={(e) => handleFilterChange('workerType', e.target.value)}
                className="filter-select"
              >
                <option value="all">All Categories</option>
                {workerTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.icon} {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <MapPin size={16} />
              <select
                value={filters.maxDistance}
                onChange={(e) => handleFilterChange('maxDistance', parseInt(e.target.value))}
                className="filter-select"
              >
                <option value={1000}>Within 1 km</option>
                <option value={3000}>Within 3 km</option>
                <option value={5000}>Within 5 km</option>
                <option value={10000}>Within 10 km</option>
              </select>
            </div>

            <div className="results-info">
              <span>{pagination.totalWorkers} workers found</span>
            </div>
          </div>

          {/* Workers Grid */}
          {loading ? (
            <div className="loading-grid">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="worker-card-skeleton">
                  <div className="skeleton-photo"></div>
                  <div className="skeleton-content">
                    <div className="skeleton-line"></div>
                    <div className="skeleton-line short"></div>
                    <div className="skeleton-line"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : workers.length > 0 ? (
            <>
              <div className="workers-grid">
                {workers.map(worker => (
                  <WorkerCard key={worker._id} worker={worker} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={!pagination.hasPrevPage}
                    className="btn btn-outline"
                  >
                    Previous
                  </button>
                  
                  <span className="pagination-info">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>
                  
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={!pagination.hasNextPage}
                    className="btn btn-outline"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="no-workers">
              <div className="no-workers-content">
                <Users size={48} />
                <h3>No workers found</h3>
                <p>Try adjusting your filters or search terms</p>
                <button 
                  onClick={() => {
                    setFilters({ workerType: 'all', search: '', maxDistance: 3000 });
                  }}
                  className="btn btn-primary"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;