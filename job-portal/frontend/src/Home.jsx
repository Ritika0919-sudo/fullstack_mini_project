import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Home() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newJob, setNewJob] = useState({ title: '', company: '', location: '', description: '' });
  
  // Interactive features state
  const [searchTerm, setSearchTerm] = useState('');
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [appliedJobs, setAppliedJobs] = useState({});

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch('http://localhost:8081/api/jobs');
      const data = await response.json();
      if (Array.isArray(data)) {
        setJobs(data);
      } else {
        console.error('Backend returned invalid data format:', data);
        setJobs([]);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setLoading(false);
    }
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8081/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newJob),
      });
      if (response.ok) {
        const addedJob = await response.json();
        setJobs([...jobs, addedJob]);
        setNewJob({ title: '', company: '', location: '', description: '' });
      }
    } catch (error) {
      console.error('Error posting job:', error);
    }
  };

  const handleDeleteJob = async (id) => {
    try {
      const response = await fetch(`http://localhost:8081/api/jobs/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setJobs(jobs.filter(job => job.id !== id));
      }
    } catch (error) {
      console.error('Error deleting job:', error);
    }
  };

  const handleApplyJob = async (jobId, file) => {
    if (!file) return;
    
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await fetch(`http://localhost:8081/api/jobs/${jobId}/apply`, {
        method: 'POST',
        body: formData,
      });
      if (response.ok) {
        setAppliedJobs(prev => ({ ...prev, [jobId]: file.name }));
        alert(`Resume "${file.name}" successfully uploaded and sent to backend!`);
      } else {
        alert('Failed to upload resume.');
      }
    } catch (error) {
      console.error('Error applying to job:', error);
      alert('Error applying to job. Please try again.');
    }
  };

  const toggleSaveJob = (id) => {
    const newSaved = new Set(savedJobs);
    if (newSaved.has(id)) {
      newSaved.delete(id);
    } else {
      newSaved.add(id);
    }
    setSavedJobs(newSaved);
  };

  // Filter jobs dynamically based on search term
  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="app-container">
      <header className="header">
        <h1>Job Portal</h1>
        <nav>
          <Link to="/home">Home</Link>
          <a href="#jobs">Jobs</a>
          <Link to="/" className="login-nav-btn">Logout</Link>
        </nav>
      </header>
      <main className="main-content">
        <div className="hero fade-in">
          <h2>Find Your Dream Job</h2>
          <p>Search thousands of listings and connect with top employers.</p>
          <div className="search-bar">
            <input 
              type="text" 
              placeholder="Job title, keywords, or company..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button>Search</button>
          </div>
        </div>

        <div className="content-wrapper">
          <section className="job-listings" id="jobs">
            <h3>Available Jobs ({filteredJobs.length})</h3>
            {loading ? (
              <p>Loading jobs from backend...</p>
            ) : (
              filteredJobs.map((job) => (
                <div key={job.id} className="job-card fade-in">
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <h4>{job.title}</h4>
                    <div>
                      <button 
                        className={`save-btn ${savedJobs.has(job.id) ? 'saved' : ''}`}
                        onClick={() => toggleSaveJob(job.id)}
                      >
                        {savedJobs.has(job.id) ? '♥ Saved' : '♡ Save'}
                      </button>
                      <button onClick={() => handleDeleteJob(job.id)} className="delete-btn">Delete</button>
                    </div>
                  </div>
                  <p className="company">{job.company} - {job.location}</p>
                  <p className="description">{job.description}</p>
                  {appliedJobs[job.id] ? (
                    <div className="applied-status" style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', color: '#059669', borderRadius: '6px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>✓ Applied with:</span>
                      <strong style={{textDecoration: 'underline'}}>{appliedJobs[job.id]}</strong>
                    </div>
                  ) : (
                    <button className="apply-btn interactive-btn" onClick={() => document.getElementById(`resume-upload-${job.id}`).click()}>
                      Apply Now (Upload Resume)
                    </button>
                  )}
                  <input type="file" id={`resume-upload-${job.id}`} hidden accept=".pdf,.doc,.docx" onChange={(e) => {
                    if (e.target.files.length > 0) {
                      handleApplyJob(job.id, e.target.files[0]);
                    }
                  }} />
                </div>
              ))
            )}
            {filteredJobs.length === 0 && !loading && <p>No jobs found matching your search!</p>}
          </section>

          <section className="post-job-section">
            <h3>Post a New Job</h3>
            <form onSubmit={handlePostJob} className="post-job-form">
              <input
                type="text"
                placeholder="Job Title"
                required
                value={newJob.title}
                onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
              />
              <input
                type="text"
                placeholder="Company Name"
                required
                value={newJob.company}
                onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
              />
              <input
                type="text"
                placeholder="Location"
                required
                value={newJob.location}
                onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
              />
              <textarea
                placeholder="Job Description"
                required
                value={newJob.description}
                onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
              ></textarea>
              <button type="submit" className="post-btn">Post Job to Backend</button>
            </form>
          </section>
        </div>
      </main>
      <footer className="footer">
        <p>&copy; 2026 Job Portal. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Home;
