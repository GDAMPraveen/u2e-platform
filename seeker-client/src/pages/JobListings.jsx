import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { SeekerContext } from '../App';

export default function JobListings() {
  const { seekerId } = useContext(SeekerContext);
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [applyingId, setApplyingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    axios
      .get('/api/jobs')
      .then((res) => setJobs(res.data))
      .catch(() => setFeedback({ type: 'error', text: 'Failed to load open jobs. Please refresh.' }))
      .finally(() => setIsLoading(false));
  }, []);

  const handleApply = async (jobId) => {
    if (!seekerId) {
      navigate('/signin');
      return;
    }

    setApplyingId(jobId);
    setFeedback(null);

    try {
      await axios.post('/api/jobs/apply', { seekerId, jobId });
      setFeedback({ type: 'success', text: 'Application submitted successfully!' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.error || 'Could not submit application.',
      });
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Explore Open Roles</h2>

      {feedback && (
        <div
          style={{
            ...styles.banner,
            backgroundColor: feedback.type === 'success' ? '#dcfce7' : '#fef2f2',
            color: feedback.type === 'success' ? '#166534' : '#991b1b',
            borderColor: feedback.type === 'success' ? '#bbf7d0' : '#fecaca',
          }}
        >
          {feedback.text}
        </div>
      )}

      {isLoading && <div style={styles.messageBox}>Loading open roles...</div>}

      {!isLoading && jobs.length === 0 && (
        <div style={styles.messageBox}>No open jobs available right now. Check back soon!</div>
      )}

      {!isLoading && jobs.length > 0 && (
        <div style={styles.list}>
          {jobs.map((job) => (
            <div key={job._id} style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <h3 style={styles.title}>{job.title}</h3>
                  <p style={styles.meta}>
                    {job.companyName} &bull; {job.location}
                  </p>
                </div>
                <span style={styles.salary}>{job.salaryRange || 'Not disclosed'}</span>
              </div>

              <p style={styles.description}>{job.description}</p>

              {job.skillsRequired?.length > 0 && (
                <div style={styles.skillsRow}>
                  {job.skillsRequired.map((skill, idx) => (
                    <span key={idx} style={styles.skillTag}>{skill}</span>
                  ))}
                </div>
              )}

              <button
                onClick={() => handleApply(job._id)}
                disabled={applyingId === job._id}
                style={{
                  ...styles.applyBtn,
                  opacity: applyingId === job._id ? 0.7 : 1,
                  cursor: applyingId === job._id ? 'not-allowed' : 'pointer',
                }}
              >
                {applyingId === job._id ? 'Applying...' : seekerId ? 'Apply Now' : 'Sign In to Apply'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  heading: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#111827',
    marginBottom: '20px',
    borderBottom: '2px solid #f3f4f6',
    paddingBottom: '12px',
  },
  banner: {
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid',
    marginBottom: '20px',
    fontSize: '0.9rem',
    fontWeight: '500',
  },
  messageBox: {
    padding: '40px',
    textAlign: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: '12px',
    border: '1px dashed #d1d5db',
    color: '#6b7280',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  card: {
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    flexWrap: 'wrap',
    marginBottom: '10px',
  },
  title: {
    margin: 0,
    fontSize: '1.2rem',
    color: '#111827',
  },
  meta: {
    margin: '4px 0 0 0',
    color: '#6b7280',
    fontSize: '0.9rem',
  },
  salary: {
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    padding: '4px 10px',
    borderRadius: '6px',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  description: {
    color: '#374151',
    fontSize: '0.95rem',
    lineHeight: '1.5',
    margin: '12px 0',
  },
  skillsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '16px',
  },
  skillTag: {
    backgroundColor: '#f3f4f6',
    color: '#374151',
    padding: '4px 10px',
    borderRadius: '16px',
    fontSize: '0.8rem',
    fontWeight: '500',
  },
  applyBtn: {
    padding: '10px 20px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '600',
  },
};