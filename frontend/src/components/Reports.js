import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Reports = () => {
  const { user, logout } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingReport, setEditingReport] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    reportType: 'blood_test',
    reportDate: new Date().toISOString().split('T')[0],
    fileUrl: ''
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/reports`);
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
    setLoading(false);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      // For demo - in real app, you'd upload to cloudinary
      setFormData(prev => ({
        ...prev,
        fileUrl: URL.createObjectURL(file)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      if (editingReport) {
        // Update existing report
        const response = await axios.put(
          `${process.env.REACT_APP_API_URL}/reports/${editingReport._id}`,
          formData
        );
        setReports(reports.map(r => r._id === editingReport._id ? response.data.report : r));
      } else {
        // Add new report
        const response = await axios.post(`${process.env.REACT_APP_API_URL}/reports/upload`, {
          ...formData,
          fileUrl: formData.fileUrl || 'https://via.placeholder.com/300x400/007bff/ffffff?text=Medical+Report'
        });
        setReports([response.data.report, ...reports]);
      }
      
      setShowAddModal(false);
      setEditingReport(null);
      resetForm();
    } catch (error) {
      console.error('Error saving report:', error);
    }
    setUploading(false);
  };

  const deleteReport = async (reportId) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        await axios.delete(`${process.env.REACT_APP_API_URL}/reports/${reportId}`);
        setReports(reports.filter(r => r._id !== reportId));
      } catch (error) {
        console.error('Error deleting report:', error);
      }
    }
  };

  const editReport = (report) => {
    setEditingReport(report);
    setFormData({
      title: report.title,
      reportType: report.reportType,
      reportDate: new Date(report.reportDate).toISOString().split('T')[0],
      fileUrl: report.fileUrl
    });
    setShowAddModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      reportType: 'blood_test',
      reportDate: new Date().toISOString().split('T')[0],
      fileUrl: ''
    });
    setSelectedFile(null);
  };

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div>
      <nav className="navbar">
        <Link to="/dashboard" className="nav-brand">
          🏥 HealthMate
        </Link>
        <div className="nav-links">
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
          <Link to="/reports" className="nav-link active">Reports</Link>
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

      <div className="reports-container">
        <div className="reports-header">
          <div>
            <h1 className="dashboard-title">Medical Reports</h1>
            <p className="dashboard-subtitle">Manage and analyze your medical reports with AI insights</p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
          >
            📄 Add New Report
          </button>
        </div>

        {loading ? (
          <div className="loading-screen">
            <div className="spinner"></div>
            <p>Loading your reports...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="chart-card text-center">
            <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📋</div>
            <h2 style={{ marginBottom: '10px' }}>No Reports Yet</h2>
            <p style={{ color: '#64748b', marginBottom: '30px' }}>
              Start by adding your first medical report to get AI-powered insights
            </p>
            <button 
              onClick={() => setShowAddModal(true)}
              className="btn btn-primary"
              style={{ width: 'auto' }}
            >
              📄 Add Your First Report
            </button>
          </div>
        ) : (
          <div className="reports-grid">
            {reports.map(report => (
              <div key={report._id} className="report-card fade-in">
                <div className="report-header">
                  <div>
                    <h3 className="report-title">{report.title}</h3>
                    <div className="report-meta">
                      <span>Type: {report.reportType.replace('_', ' ').toUpperCase()}</span>
                      <span>Date: {new Date(report.reportDate).toLocaleDateString()}</span>
                      <span className={`risk-badge risk-${report.riskLevel}`}>
                        {report.riskLevel.toUpperCase()} RISK
                      </span>
                    </div>
                  </div>
                  <div className="report-actions">
                    <button 
                      onClick={() => editReport(report)}
                      className="btn btn-outline"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      onClick={() => deleteReport(report._id)}
                      className="btn btn-danger"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>

                <div className="report-summary">
                  <div className="summary-section">
                    <div className="summary-title">📝 AI Summary (English)</div>
                    <p>{report.aiSummary?.english}</p>
                  </div>
                  
                  <div className="summary-section">
                    <div className="summary-title">📝 AI Summary (Urdu)</div>
                    <p>{report.aiSummary?.urdu}</p>
                  </div>

                  {report.abnormalValues && report.abnormalValues.length > 0 && (
                    <div className="summary-section">
                      <div className="summary-title">⚠️ Abnormal Values</div>
                      <div style={{ display: 'grid', gap: '8px', marginTop: '10px' }}>
                        {report.abnormalValues.map((abnormal, index) => (
                          <div key={index} style={{ 
                            padding: '8px 12px', 
                            background: 'rgba(239, 68, 68, 0.1)',
                            borderRadius: '6px',
                            fontSize: '14px'
                          }}>
                            <strong>{abnormal.parameter}:</strong> {abnormal.value} 
                            <span style={{ color: '#64748b', marginLeft: '10px' }}>
                              (Normal: {abnormal.normalRange})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {report.doctorQuestions && report.doctorQuestions.length > 0 && (
                    <div className="summary-section">
                      <div className="summary-title">❓ Questions for Doctor</div>
                      <ul style={{ paddingLeft: '20px', marginTop: '8px' }}>
                        {report.doctorQuestions.map((question, index) => (
                          <li key={index} style={{ marginBottom: '4px' }}>{question}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {report.dietaryAdvice && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '15px' }}>
                      <div>
                        <div className="summary-title">🚫 Foods to Avoid</div>
                        <ul style={{ paddingLeft: '20px', marginTop: '8px' }}>
                          {report.dietaryAdvice.avoid.map((food, index) => (
                            <li key={index} style={{ marginBottom: '4px' }}>{food}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="summary-title">✅ Recommended Foods</div>
                        <ul style={{ paddingLeft: '20px', marginTop: '8px' }}>
                          {report.dietaryAdvice.recommended.map((food, index) => (
                            <li key={index} style={{ marginBottom: '4px' }}>{food}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {report.homeRemedies && report.homeRemedies.length > 0 && (
                    <div className="summary-section">
                      <div className="summary-title">🏠 Home Remedies</div>
                      <ul style={{ paddingLeft: '20px', marginTop: '8px' }}>
                        {report.homeRemedies.map((remedy, index) => (
                          <li key={index} style={{ marginBottom: '4px' }}>{remedy}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: '15px', padding: '15px', background: 'rgba(37, 99, 235, 0.05)', borderRadius: '8px' }}>
                  <div className="summary-title">💡 Important Note</div>
                  <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>
                    This AI analysis is for educational purposes only. Always consult with your healthcare provider for medical advice.
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add/Edit Report Modal */}
        {showAddModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2 className="modal-title">
                  {editingReport ? 'Edit Report' : 'Add New Report'}
                </h2>
                <button 
                  className="modal-close"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingReport(null);
                    resetForm();
                  }}
                >
                  ×
                </button>
              </div>
              
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label>Report Title</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g., Blood Test Report, X-Ray Results"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Report Type</label>
                    <select 
                      name="reportType"
                      value={formData.reportType}
                      onChange={handleInputChange}
                      className="form-group input"
                      style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px' }}
                    >
                      <option value="blood_test">Blood Test</option>
                      <option value="xray">X-Ray</option>
                      <option value="mri">MRI Scan</option>
                      <option value="ultrasound">Ultrasound</option>
                      <option value="ecg">ECG</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Report Date</label>
                    <input
                      type="date"
                      name="reportDate"
                      value={formData.reportDate}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Upload Report File</label>
                    <div className="file-upload" onClick={() => document.getElementById('fileInput').click()}>
                      <div className="upload-icon">📎</div>
                      <p style={{ marginBottom: '10px', fontWeight: '600' }}>
                        {selectedFile ? selectedFile.name : 'Click to upload PDF or Image'}
                      </p>
                      <p style={{ color: '#64748b', fontSize: '14px' }}>
                        Supports PDF, JPG, PNG files
                      </p>
                      <input
                        id="fileInput"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={handleFileSelect}
                      />
                    </div>
                  </div>

                  <div className="flex gap-10 justify-between">
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => {
                        setShowAddModal(false);
                        setEditingReport(null);
                        resetForm();
                      }}
                      style={{ flex: 1 }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={uploading}
                      style={{ flex: 1 }}
                    >
                      {uploading ? (
                        <>
                          <div className="spinner" style={{width: '16px', height: '16px', borderWidth: '2px'}}></div>
                          {editingReport ? 'Updating...' : 'Adding...'}
                        </>
                      ) : (
                        editingReport ? 'Update Report' : 'Add Report'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;