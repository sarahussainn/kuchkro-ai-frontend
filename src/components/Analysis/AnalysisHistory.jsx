import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function AnalysisHistory() {
    const [analyses, setAnalyses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const response = await api.get('/analysis/history');
            setAnalyses(response.data.analyses || []);
        } catch (error) {
            setError('Failed to load analysis history');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading history...</div>;
    if (error) return <div style={{ color: 'red', textAlign: 'center', marginTop: '50px' }}>{error}</div>;

    return (
        <div style={{ maxWidth: '800px', margin: '50px auto', padding: '20px' }}>
            <h2>Analysis History</h2>
            
            {analyses.length === 0 ? (
                <p>No analyses found. Upload a resume to get started!</p>
            ) : (
                <div>
                    {analyses.map((item) => (
                        <div key={item.id} style={{ border: '1px solid #ccc', borderRadius: '10px', padding: '15px', margin: '10px 0' }}>
                            <p><strong>Resume:</strong> {item.resumes?.file_name || 'Unknown'}</p>
                            <p><strong>Score:</strong> {item.resume_score}/100</p>
                            <p style={{ fontSize: '12px', color: '#666' }}>Analyzed on: {new Date(item.created_at).toLocaleDateString()}</p>
                            <button onClick={() => navigate(`/analysis/${item.id}`)} style={{ backgroundColor: '#007bff', color: 'white', padding: '5px 10px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
                                View Details
                            </button>
                        </div>
                    ))}
                </div>
            )}
            
            <p><a href="/dashboard">Back to Dashboard</a></p>
        </div>
    );
}

export default AnalysisHistory;