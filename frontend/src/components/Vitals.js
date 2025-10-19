import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { Link } from 'react-router-dom';
import axios from 'axios';

// Enhanced chart component
const VitalChart = ({ data, color, title, unit }) => {
  const maxValue = Math.max(...data.map(d => d.value), 10);
  
  return (
    <div style={{ padding: '15px 0' }}>
      <h4 style={{ marginBottom: '15px', color: '#374151', fontSize: '14px', fontWeight: '600' }}>
        {title}
      </h4>
      <div style={{ display: 'flex', alignItems: 'end', gap: '6px', height: '100px' }}>
        {data.map((item, index) => (
          <div key={index} style={{ 
            flex: 1, 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center' 
          }}>
            <div style={{
              width: '16px',
              height: `${(item.value / maxValue) * 80}px`,
              background: color,
              borderRadius: '4px 4px 0 0',
              transition: 'height 0.3s ease',
              position: 'relative'
            }}>
              <div style={{
                position: 'absolute',
                top: '-25px',
                left: '50%',
                transform: 'translateX(-50%)',
                fontSize: '10px',
                fontWeight: '600',
                color: '#374151',
                background: 'white',
                padding: '2px 4px',
                borderRadius: '4px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                whiteSpace: 'nowrap'
              }}>
                {item.value}{unit}
              </div>
            </div>
            <span style={{ fontSize: '9px', color: '#64748b', marginTop: '8px' }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const Vitals = () => {
  const { user, logout } = useAuth();
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    bloodPressure: { systolic: '', diastolic: '' },
    bloodSugar: { fasting: '', postMeal: '' },
    weight: '',
    height: '',
    heartRate: '',
    temperature: '',
    notes: ''
  });

  useEffect(() => {
    fetchVitals();
  }, []);

  const fetchVitals = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/vitals`);
      setVitals(response.data);
    } catch (error) {
      console.error('Error fetching vitals:', error);
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/vitals`, formData);
      setFormData({
        bloodPressure: { systolic: '', diastolic: '' },
        bloodSugar: { fasting: '', postMeal: '' },
        weight: '',
        height: '',
        heartRate: '',
        temperature: '',
        notes: ''
      });
      setShowForm(false);
      fetchVitals();
    } catch (error) {
      console.error('Error adding vitals:', error);
    }
  };

  const deleteVital = async (vitalId) => {
    if (window.confirm('Are you sure you want to delete this vital record?')) {
      try {
        await axios.delete(`${process.env.REACT_APP_API_URL}/vitals/${vitalId}`);
        setVitals(vitals.filter(v => v._id !== vitalId));
      } catch (error) {
        console.error('Error deleting vital:', error);
      }
    }
  };

  // Prepare chart data
  const recentVitals = vitals.slice(0, 7).reverse();
  
  const bpData = recentVitals.map((v, index) => ({
    value: v.bloodPressure?.systolic || 0,
    label: `${index + 1}`
  }));

  const sugarData = recentVitals.map((v, index) => ({
    value: v.bloodSugar?.fasting || 0,
    label: `${index + 1}`
  }));

  const weightData = recentVitals.map((v, index) => ({
    value: v.weight || 0,
    label: `${index + 1}`
  }));

  const heartRateData = recentVitals.map((v, index) => ({
    value: v.heartRate || 0,
    label: `${index + 1}`
  }));

  return (
    <div>
      <nav className="navbar">
        <Link to="/dashboard" className="nav-brand">
          🏥 HealthMate
        </Link>
        <div className="nav-links">
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
          <Link to="/reports" className="nav-link">Reports</Link>
          <Link to="/vitals" className="nav-link active">Vitals</Link>
        </div>
        <div className="user-menu">
          <span className="user-greeting">Hello, {user?.name}!</span>
          <button 
            onClick={logout}
            className="btn btn-outline"
            style={{ padding: '8px 16px', fontSize: '14px' }}
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="vitals-container">
        <div className="reports-header">
          <div>
            <h1 className="dashboard-title">Health Vitals</h1>
            <p className="dashboard-subtitle">Track and monitor your daily health metrics</p>
          </div>
          <button 
            onClick={() => setShowForm(true)}
            className="btn btn-primary"
          >
            💓 Add New Vitals
          </button>
        </div>

        {/* Charts Section */}
        {vitals.length > 0 && (
          <div className="charts-grid mb-20">
            <div className="chart-card fade-in">
              <div className="chart-header">
                <h3 className="chart-title">Blood Pressure Trend</h3>
              </div>
              <VitalChart 
                data={bpData} 
                color="#2563eb" 
                title="Systolic Blood Pressure" 
                unit=""
              />
            </div>

            <div className="chart-card fade-in">
              <div className="chart-header">
                <h3 className="chart-title">Blood Sugar Trend</h3>
              </div>
              <VitalChart 
                data={sugarData} 
                color="#10b981" 
                title="Fasting Blood Sugar" 
                unit="mg/dL"
              />
            </div>
          </div>
        )}

        {vitals.length > 0 && (
          <div className="charts-grid mb-20">
            <div className="chart-card fade-in">
              <div className="chart-header">
                <h3 className="chart-title">Weight Trend</h3>
              </div>
              <VitalChart 
                data={weightData} 
                color="#f59e0b" 
                title="Weight" 
                unit="kg"
              />
            </div>

            <div className="chart-card fade-in">
              <div className="chart-header">
                <h3 className="chart-title">Heart Rate Trend</h3>
              </div>
              <VitalChart 
                data={heartRateData} 
                color="#ef4444" 
                title="Heart Rate" 
                unit="bpm"
              />
            </div>
          </div>
        )}

        {/* Add Vitals Form */}
        {showForm && (
          <div className="vitals-form fade-in">
            <div className="chart-header">
              <h3 className="chart-title">Add New Vitals</h3>
              <button 
                onClick={() => setShowForm(false)}
                className="btn btn-outline"
                style={{ padding: '6px 12px', fontSize: '12px' }}
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Blood Pressure (Systolic)</label>
                  <input
                    type="number"
                    name="bloodPressure.systolic"
                    value={formData.bloodPressure.systolic}
                    onChange={handleChange}
                    placeholder="e.g., 120"
                    min="70"
                    max="200"
                  />
                </div>
                <div className="form-group">
                  <label>Blood Pressure (Diastolic)</label>
                  <input
                    type="number"
                    name="bloodPressure.diastolic"
                    value={formData.bloodPressure.diastolic}
                    onChange={handleChange}
                    placeholder="e.g., 80"
                    min="40"
                    max="130"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Fasting Blood Sugar (mg/dL)</label>
                  <input
                    type="number"
                    name="bloodSugar.fasting"
                    value={formData.bloodSugar.fasting}
                    onChange={handleChange}
                    placeholder="e.g., 95"
                    min="50"
                    max="300"
                  />
                </div>
                <div className="form-group">
                  <label>Post-Meal Blood Sugar (mg/dL)</label>
                  <input
                    type="number"
                    name="bloodSugar.postMeal"
                    value={formData.bloodSugar.postMeal}
                    onChange={handleChange}
                    placeholder="e.g., 140"
                    min="50"
                    max="400"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Weight (kg)</label>
                  <input
                    type="number"
                    name="weight"
                    value={formData.weight}
                    onChange={handleChange}
                    placeholder="e.g., 70"
                    min="20"
                    max="200"
                    step="0.1"
                  />
                </div>
                <div className="form-group">
                  <label>Height (cm)</label>
                  <input
                    type="number"
                    name="height"
                    value={formData.height}
                    onChange={handleChange}
                    placeholder="e.g., 175"
                    min="100"
                    max="220"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Heart Rate (bpm)</label>
                  <input
                    type="number"
                    name="heartRate"
                    value={formData.heartRate}
                    onChange={handleChange}
                    placeholder="e.g., 72"
                    min="40"
                    max="200"
                  />
                </div>
                <div className="form-group">
                  <label>Temperature (°C)</label>
                  <input
                    type="number"
                    name="temperature"
                    value={formData.temperature}
                    onChange={handleChange}
                    step="0.1"
                    placeholder="e.g., 36.6"
                    min="35"
                    max="42"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="How are you feeling today? Any symptoms or concerns?"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '10px',
                    fontSize: '16px',
                    minHeight: '80px',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div className="flex gap-10">
                <button 
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowForm(false)}
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  💾 Save Vitals
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Vitals History */}
        <div className="vitals-history fade-in">
          <div className="chart-header">
            <h3 className="chart-title">Vitals History</h3>
            <div style={{ fontSize: '14px', color: '#64748b' }}>
              {vitals.length} records found
            </div>
          </div>

          {loading ? (
            <div className="loading-screen" style={{ height: '200px' }}>
              <div className="spinner"></div>
              <p>Loading your vitals...</p>
            </div>
          ) : vitals.length === 0 ? (
            <div className="text-center" style={{ padding: '60px 0', color: '#64748b' }}>
              <div style={{ fontSize: '4rem', marginBottom: '20px' }}>💓</div>
              <h3 style={{ marginBottom: '10px' }}>No Vitals Recorded Yet</h3>
              <p style={{ marginBottom: '30px' }}>Start tracking your health metrics to see trends and insights</p>
              <button 
                onClick={() => setShowForm(true)}
                className="btn btn-primary"
                style={{ width: 'auto' }}
              >
                💓 Record Your First Vitals
              </button>
            </div>
          ) : (
            <div>
              {vitals.map(vital => (
                <div key={vital._id} className="vital-item fade-in">
                  <div className="vital-data">
                    <div className="vital-metric">
                      <div className="vital-value">
                        {vital.bloodPressure?.systolic || '-'}/{vital.bloodPressure?.diastolic || '-'}
                      </div>
                      <div className="vital-label">BP</div>
                    </div>
                    
                    <div className="vital-metric">
                      <div className="vital-value">{vital.bloodSugar?.fasting || '-'}</div>
                      <div className="vital-label">Sugar</div>
                    </div>
                    
                    <div className="vital-metric">
                      <div className="vital-value">{vital.weight || '-'}</div>
                      <div className="vital-label">Weight</div>
                    </div>
                    
                    <div className="vital-metric">
                      <div className="vital-value">{vital.heartRate || '-'}</div>
                      <div className="vital-label">Heart Rate</div>
                    </div>
                    
                    <div className="vital-metric">
                      <div className="vital-value">{vital.temperature || '-'}</div>
                      <div className="vital-label">Temp</div>
                    </div>

                    {vital.bmi && (
                      <div className="vital-metric">
                        <div className="vital-value">{vital.bmi}</div>
                        <div className="vital-label">BMI</div>
                      </div>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: '600', fontSize: '14px' }}>
                        {new Date(vital.date).toLocaleDateString()}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        {new Date(vital.date).toLocaleTimeString()}
                      </div>
                      {vital.notes && (
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                          📝 {vital.notes.substring(0, 30)}...
                        </div>
                      )}
                    </div>
                    <button 
                      onClick={() => deleteVital(vital._id)}
                      className="btn btn-danger"
                      style={{ padding: '4px 8px', fontSize: '12px' }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Vitals;