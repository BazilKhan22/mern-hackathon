import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { Link } from 'react-router-dom';
import axios from 'axios';

// Simple chart component
const SimpleChart = ({ data, color }) => {
  const maxValue = Math.max(...data, 10);
  
  return (
    <div style={{ display: 'flex', alignItems: 'end', gap: '8px', height: '120px', padding: '20px 0' }}>
      {data.map((value, index) => (
        <div key={index} style={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center' 
        }}>
          <div style={{
            width: '20px',
            height: `${(value / maxValue) * 100}px`,
            background: color,
            borderRadius: '4px 4px 0 0',
            transition: 'height 0.3s ease'
          }} />
          <span style={{ fontSize: '10px', color: '#64748b', marginTop: '5px' }}>
            {index + 1}
          </span>
        </div>
      ))}
    </div>
  );
};

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [reports, setReports] = useState([]);
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [reportsRes, vitalsRes] = await Promise.all([
        axios.get(`${process.env.REACT_APP_API_URL}/reports`),
        axios.get(`${process.env.REACT_APP_API_URL}/vitals`)
      ]);
      setReports(reportsRes.data);
      setVitals(vitalsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  };

  const bloodPressureData = vitals.slice(0, 7).map(v => v.bloodPressure?.systolic || 0);
  const bloodSugarData = vitals.slice(0, 7).map(v => v.bloodSugar?.fasting || 0);

  return (
    <div>
      <nav className="navbar">
        <Link to="/dashboard" className="nav-brand">
          🏥 HealthMate
        </Link>
        <div className="nav-links">
          <Link to="/dashboard" className="nav-link active">Dashboard</Link>
          <Link to="/reports" className="nav-link">Reports</Link>
          <Link to="/vitals" className="nav-link">Vitals</Link>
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

      <div className="dashboard">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Health Dashboard</h1>
          <p className="dashboard-subtitle">Welcome back! Here's your health overview.</p>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card fade-in">
            <div className="stat-header">
              <div className="stat-icon reports">📋</div>
            </div>
            <div className="stat-title">Medical Reports</div>
            <div className="stat-number">{reports.length}</div>
            <div className="stat-trend trend-up">
              {reports.length > 0 ? '+ Recent' : 'No reports yet'}
            </div>
          </div>

          <div className="stat-card fade-in">
            <div className="stat-header">
              <div className="stat-icon vitals">💓</div>
            </div>
            <div className="stat-title">Vitals Recorded</div>
            <div className="stat-number">{vitals.length}</div>
            <div className="stat-trend trend-up">
              {vitals.length > 0 ? '+ Tracked' : 'Start tracking'}
            </div>
          </div>

          <div className="stat-card fade-in">
            <div className="stat-header">
              <div className="stat-icon health">⭐</div>
            </div>
            <div className="stat-title">Health Score</div>
            <div className="stat-number">
              {reports.length + vitals.length > 0 ? '85' : '-'}
            </div>
            <div className="stat-trend trend-up">
              {reports.length + vitals.length > 0 ? 'Good' : 'Track to see'}
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="charts-grid">
          <div className="chart-card fade-in">
            <div className="chart-header">
              <h3 className="chart-title">Blood Pressure Trend</h3>
            </div>
            <div className="chart-container">
              {vitals.length > 0 ? (
                <SimpleChart data={bloodPressureData} color="#2563eb" />
              ) : (
                <div className="text-center" style={{ padding: '60px 0', color: '#64748b' }}>
                  No vitals data yet. Start tracking your health metrics!
                </div>
              )}
            </div>
          </div>

          <div className="chart-card fade-in">
            <div className="chart-header">
              <h3 className="chart-title">Blood Sugar Trend</h3>
            </div>
            <div className="chart-container">
              {vitals.length > 0 ? (
                <SimpleChart data={bloodSugarData} color="#10b981" />
              ) : (
                <div className="text-center" style={{ padding: '60px 0', color: '#64748b' }}>
                  Record your blood sugar readings to see trends.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <Link to="/reports" className="action-card fade-in">
            <div className="action-icon">📊</div>
            <h3 className="action-title">View Reports</h3>
            <p className="action-description">Check your medical reports and AI analysis</p>
          </Link>

          <Link to="/vitals" className="action-card fade-in">
            <div className="action-icon">➕</div>
            <h3 className="action-title">Add Vitals</h3>
            <p className="action-description">Record your daily health metrics</p>
          </Link>

          <div className="action-card fade-in">
            <div className="action-icon">📅</div>
            <h3 className="action-title">Health Tips</h3>
            <p className="action-description">Get personalized health recommendations</p>
          </div>

          <div className="action-card fade-in">
            <div className="action-icon">🔔</div>
            <h3 className="action-title">Reminders</h3>
            <p className="action-description">Set medication and appointment reminders</p>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="chart-card fade-in">
          <div className="chart-header">
            <h3 className="chart-title">Recent Activity</h3>
          </div>
          <div style={{ padding: '20px 0' }}>
            {reports.length === 0 && vitals.length === 0 ? (
              <div className="text-center" style={{ color: '#64748b', padding: '40px 0' }}>
                <div style={{ fontSize: '3rem', marginBottom: '10px' }}>📋</div>
                <p>No activity yet. Get started by adding your first health data!</p>
                <div className="flex gap-20 justify-center mt-20">
                  <Link to="/reports" className="btn btn-primary" style={{ width: 'auto' }}>
                    Add Report
                  </Link>
                  <Link to="/vitals" className="btn btn-secondary" style={{ width: 'auto' }}>
                    Add Vitals
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex gap-20">
                <div style={{ flex: 1 }}>
                  <h4 style={{ marginBottom: '15px', color: '#2563eb' }}>Recent Reports</h4>
                  {reports.slice(0, 3).map(report => (
                    <div key={report._id} style={{ 
                      padding: '10px', 
                      borderLeft: '3px solid #2563eb',
                      background: 'rgba(37, 99, 235, 0.05)',
                      marginBottom: '8px',
                      borderRadius: '0 8px 8px 0'
                    }}>
                      <strong>{report.title}</strong>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        {new Date(report.reportDate).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ marginBottom: '15px', color: '#10b981' }}>Recent Vitals</h4>
                  {vitals.slice(0, 3).map(vital => (
                    <div key={vital._id} style={{ 
                      padding: '10px', 
                      borderLeft: '3px solid #10b981',
                      background: 'rgba(16, 185, 129, 0.05)',
                      marginBottom: '8px',
                      borderRadius: '0 8px 8px 0'
                    }}>
                      <strong>BP: {vital.bloodPressure?.systolic || '-'}/{vital.bloodPressure?.diastolic || '-'}</strong>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        {new Date(vital.date).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;