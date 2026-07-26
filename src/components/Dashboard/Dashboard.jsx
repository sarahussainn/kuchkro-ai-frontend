import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function Dashboard() {
    const [file, setFile] = useState(null);
    const [resume, setResume] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        checkResumes();
    }, []);

    const checkResumes = async () => {
        try {
            const response = await api.get('/resume');
            if (response.data.resumes && response.data.resumes.length > 0) {
                setResume(response.data.resumes[0]);
                checkAnalysis(response.data.resumes[0].id);
            }
        } catch (error) {
            console.log('No resumes found');
        }
    };

    const checkAnalysis = async (resumeId) => {
        try {
            const response = await api.get('/analysis/history');
            if (response.data.analyses && response.data.analyses.length > 0) {
                const latest = response.data.analyses[0];
                if (latest.resume_id === resumeId) {
                    setAnalysis(latest);
                }
            }
        } catch (error) {
            console.log('No analysis found');
        }
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setMessage('');
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            setMessage('Please select a file');
            return;
        }

        const formData = new FormData();
        formData.append('resume', file);

        setLoading(true);
        setMessage('');

        try {
            const response = await api.post('/resume/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setResume(response.data.resume);
            setMessage('Uploaded Successfully');
            setFile(null);
            await handleAnalyze(response.data.resume.id);
        } catch (error) {
            setMessage(error.response?.data?.error || 'Upload failed');
        } finally {
            setLoading(false);
        }
    };

    const handleAnalyze = async (resumeId) => {
        setAnalyzing(true);
        setMessage('Analyzing your resume...');

        try {
            const response = await api.post(`/analysis/analyze/${resumeId}`);
            setAnalysis(response.data.analysis);
            setMessage('Analysis complete');
        } catch (error) {
            setMessage(error.response?.data?.error || 'Analysis failed');
        } finally {
            setAnalyzing(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div style={{ 
            maxWidth: '900px', 
            margin: '0 auto', 
            padding: '20px',
            fontFamily: 'Arial, sans-serif'
        }}>
            {/* HEADER */}
            <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                borderBottom: '2px solid #f0f0f0',
                paddingBottom: '10px'
            }}>
                <h1 style={{ margin: 0, color: '#1a1a2e' }}>KUCHKRLO.AI</h1>
                <button onClick={handleLogout} style={{
                    padding: '8px 20px',
                    backgroundColor: '#dc3545',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer'
                }}>Logout</button>
            </div>

            {/* WELCOME BANNER */}
            <div style={{
                background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
                color: 'white',
                padding: '20px',
                borderRadius: '10px',
                marginTop: '20px',
                textAlign: 'center'
            }}>
                <p style={{ fontSize: '18px', margin: 0 }}>
                    Upload your resume and let AI analyze your strengths, find missing skills, and guide you towards the right career path.
                </p>
            </div>

            {/* UPLOAD SECTION */}
            <div style={{
                border: '2px dashed #ccc',
                borderRadius: '10px',
                padding: '30px',
                marginTop: '20px',
                textAlign: 'center'
            }}>
                <form onSubmit={handleUpload}>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <input 
                            type="file" 
                            accept=".pdf" 
                            onChange={handleFileChange} 
                            style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '5px' }}
                        />
                        <button 
                            type="submit" 
                            disabled={loading || analyzing}
                            style={{
                                padding: '10px 30px',
                                backgroundColor: '#28a745',
                                color: 'white',
                                border: 'none',
                                borderRadius: '5px',
                                cursor: 'pointer'
                            }}
                        >
                            {loading ? 'Uploading...' : 'Upload'}
                        </button>
                    </div>
                </form>
                {message && (
                    <p style={{ 
                        marginTop: '10px', 
                        color: message.includes('successful') ? 'green' : message.includes('failed') ? 'red' : '#007bff',
                        fontWeight: 'bold'
                    }}>
                        {message}
                    </p>
                )}
                {analyzing && (
                    <div style={{ marginTop: '10px' }}>
                        <div style={{ 
                            display: 'inline-block',
                            border: '4px solid #f3f3f3',
                            borderTop: '4px solid #007bff',
                            borderRadius: '50%',
                            width: '30px',
                            height: '30px',
                            animation: 'spin 1s linear infinite'
                        }}></div>
                        <p style={{ marginTop: '5px', color: '#666' }}>AI is analyzing your resume...</p>
                        <style>
                            {`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}
                        </style>
                    </div>
                )}
            </div>

            {/* ANALYSIS RESULTS */}
            {analysis && (
                <div style={{ marginTop: '20px' }}>
                    {/* SCORE CARD */}
                    <div style={{
                        background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
                        color: 'white',
                        padding: '30px',
                        borderRadius: '10px',
                        textAlign: 'center'
                    }}>
                        <h3 style={{ margin: 0, opacity: 0.7 }}>AI Resume Score</h3>
                        <div style={{ fontSize: '48px', fontWeight: 'bold', margin: '10px 0' }}>
                            {analysis.resume_score} <span style={{ fontSize: '24px', opacity: 0.5 }}>/ 100</span>
                        </div>
                        <div style={{
                            width: '100%',
                            backgroundColor: 'rgba(255,255,255,0.2)',
                            borderRadius: '10px',
                            height: '20px',
                            margin: '10px 0'
                        }}>
                            <div style={{
                                width: `${analysis.resume_score}%`,
                                backgroundColor: analysis.resume_score > 70 ? '#28a745' : analysis.resume_score > 40 ? '#ffc107' : '#dc3545',
                                borderRadius: '10px',
                                height: '20px'
                            }}></div>
                        </div>
                        <p style={{ fontSize: '16px', margin: '10px 0 0 0' }}>
                            {analysis.resume_score > 70 ? 'Good Job! You are on the right track. A few improvements can make you stand out.' :
                             analysis.resume_score > 40 ? 'You are getting there. Keep improving.' :
                             'Lets work on improving your resume.'}
                        </p>
                    </div>

                    {/* STRENGTHS */}
                    {analysis.strengths && analysis.strengths.length > 0 && (
                        <div style={{
                            border: '1px solid #ddd',
                            borderRadius: '10px',
                            padding: '20px',
                            marginTop: '15px'
                        }}>
                            <h3 style={{ margin: 0, color: '#28a745' }}>Strengths</h3>
                            <ul style={{ paddingLeft: '20px' }}>
                                {analysis.strengths.map((s, i) => (
                                    <li key={i}>{s}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* MISSING SKILLS */}
                    {analysis.missing_skills && analysis.missing_skills.length > 0 && (
                        <div style={{
                            border: '1px solid #ddd',
                            borderRadius: '10px',
                            padding: '20px',
                            marginTop: '15px'
                        }}>
                            <h3 style={{ margin: 0, color: '#dc3545' }}>Missing Skills</h3>
                            <ul style={{ paddingLeft: '20px' }}>
                                {analysis.missing_skills.map((s, i) => (
                                    <li key={i}>{s}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* RECOMMENDATIONS */}
                    {analysis.recommendations && analysis.recommendations.length > 0 && (
                        <div style={{
                            border: '1px solid #ddd',
                            borderRadius: '10px',
                            padding: '20px',
                            marginTop: '15px'
                        }}>
                            <h3 style={{ margin: 0, color: '#007bff' }}>Recommendations</h3>
                            <ul style={{ paddingLeft: '20px' }}>
                                {analysis.recommendations.map((r, i) => (
                                    <li key={i}>{r}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* CAREER SUGGESTIONS */}
                    {analysis.career_suggestions && analysis.career_suggestions.length > 0 && (
                        <div style={{
                            border: '1px solid #ddd',
                            borderRadius: '10px',
                            padding: '20px',
                            marginTop: '15px'
                        }}>
                            <h3 style={{ margin: 0, color: '#6f42c1' }}>Career Suggestions</h3>
                            <ul style={{ paddingLeft: '20px' }}>
                                {analysis.career_suggestions.map((c, i) => (
                                    <li key={i}>{c}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default Dashboard;