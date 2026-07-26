import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';

function AnalysisResult() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchAnalysis();
    }, [id]);

    const fetchAnalysis = async () => {
        try {
            const response = await api.get(`/analysis/${id}`);
            setAnalysis(response.data.analysis);
        } catch (error) {
            setError('Failed to load analysis');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading analysis...</div>;
    if (error) return <div style={{ color: 'red', textAlign: 'center', marginTop: '50px' }}>{error}</div>;
    if (!analysis) return <div style={{ textAlign: 'center', marginTop: '50px' }}>No analysis found</div>;

    return (
        <div style={{ maxWidth: '800px', margin: '50px auto', padding: '20px' }}>
            <h2>Resume Analysis Results</h2>
            
            <div style={{ border: '1px solid #ccc', borderRadius: '10px', padding: '20px', margin: '20px 0' }}>
                <h3>Score: {analysis.resume_score}/100</h3>
                <div style={{ width: '100%', backgroundColor: '#f0f0f0', borderRadius: '10px', height: '20px' }}>
                    <div style={{ width: `${analysis.resume_score}%`, backgroundColor: '#28a745', borderRadius: '10px', height: '20px' }}></div>
                </div>
            </div>

            <div style={{ border: '1px solid #ccc', borderRadius: '10px', padding: '20px', margin: '20px 0' }}>
                <h3>Strengths</h3>
                <ul>
                    {analysis.strengths?.map((s, i) => <li key={i}>{s}</li>) || <li>No strengths listed</li>}
                </ul>
            </div>

            <div style={{ border: '1px solid #ccc', borderRadius: '10px', padding: '20px', margin: '20px 0' }}>
                <h3>Missing Skills</h3>
                <ul>
                    {analysis.missing_skills?.map((s, i) => <li key={i}>{s}</li>) || <li>No missing skills</li>}
                </ul>
            </div>

            <div style={{ border: '1px solid #ccc', borderRadius: '10px', padding: '20px', margin: '20px 0' }}>
                <h3>Recommendations</h3>
                <ul>
                    {analysis.recommendations?.map((r, i) => <li key={i}>{r}</li>) || <li>No recommendations</li>}
                </ul>
            </div>

            <div style={{ border: '1px solid #ccc', borderRadius: '10px', padding: '20px', margin: '20px 0' }}>
                <h3>Career Suggestions</h3>
                <ul>
                    {analysis.career_suggestions?.map((c, i) => <li key={i}>{c}</li>) || <li>No career suggestions</li>}
                </ul>
            </div>

            <button onClick={() => navigate('/history')} style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                Back to History
            </button>
        </div>
    );
}

export default AnalysisResult;