import React, { useState, useEffect } from 'react';
import api from '../../services/api';

function ResumeList() {
    const [resumes, setResumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [analyzing, setAnalyzing] = useState(null);

    useEffect(() => {
        fetchResumes();
    }, []);

    const fetchResumes = async () => {
        try {
            const response = await api.get('/resume');
            setResumes(response.data.resumes || []);
        } catch (error) {
            setMessage('Failed to load resumes');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this resume?')) return;
        try {
            await api.delete(`/resume/${id}`);
            setResumes(resumes.filter(r => r.id !== id));
            setMessage('Resume deleted successfully');
        } catch (error) {
            setMessage('Delete failed');
        }
    };

    const handleAnalyze = async (id) => {
        setAnalyzing(id);
        setMessage('');
        try {
            const response = await api.post(`/analysis/analyze/${id}`);
            setMessage('Analysis completed! View it in history.');
        } catch (error) {
            setMessage(error.response?.data?.error || 'Analysis failed');
        } finally {
            setAnalyzing(null);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading...</div>;

    return (
        <div style={{ maxWidth: '800px', margin: '50px auto', padding: '20px' }}>
            <h2>My Resumes</h2>
            {message && <p style={{ color: message.includes('failed') ? 'red' : 'green' }}>{message}</p>}
            {resumes.length === 0 ? (
                <p>No resumes uploaded yet. <a href="/upload">Upload one now!</a></p>
            ) : (
                <div>
                    {resumes.map((resume) => (
                        <div key={resume.id} style={{ border: '1px solid #ccc', borderRadius: '5px', padding: '15px', margin: '10px 0' }}>
                            <p><strong>{resume.file_name}</strong></p>
                            <p style={{ fontSize: '12px', color: '#666' }}>Uploaded: {new Date(resume.uploaded_at).toLocaleDateString()}</p>
                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                <a href={resume.file_url} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: '#007bff', color: 'white', padding: '5px 10px', textDecoration: 'none', borderRadius: '3px' }}>View</a>
                                <button onClick={() => handleAnalyze(resume.id)} disabled={analyzing === resume.id} style={{ backgroundColor: '#28a745', color: 'white', padding: '5px 10px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
                                    {analyzing === resume.id ? 'Analyzing...' : 'Analyze with AI'}
                                </button>
                                <button onClick={() => handleDelete(resume.id)} style={{ backgroundColor: '#dc3545', color: 'white', padding: '5px 10px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <p><a href="/dashboard">Back to Dashboard</a></p>
        </div>
    );
}

export default ResumeList;