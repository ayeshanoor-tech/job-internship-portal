import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const PostJob = () => {
  const { id } = useParams(); // If present, we are editing an existing job
  const isEditing = Boolean(id);
  const { token } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [type, setType] = useState('job');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Pakistan');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');

  const [allSkills, setAllSkills] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Load skills list
  useEffect(() => {
    axios
      .get('http://127.0.0.1:5000/api/skills')
      .then((res) => setAllSkills(res.data.skills))
      .catch(() => {});
  }, []);

  // Load existing job when editing
  useEffect(() => {
    if (!isEditing) return;
    axios
      .get(`http://127.0.0.1:5000/api/jobs/${id}`)
      .then((res) => {
        const j = res.data.job;
        setTitle(j.title || '');
        setType(j.type || 'job');
        setCity(j.city || '');
        setCountry(j.country || 'Pakistan');
        setSalaryMin(j.salary_min || '');
        setSalaryMax(j.salary_max || '');
        setDeadline(j.deadline ? j.deadline.slice(0, 10) : '');
        setDescription(j.description || '');
        setSelectedSkills(j.skills ? j.skills.map((s) => s.id) : []);
      })
      .catch(() => setError('Failed to load job details for editing.'));
  }, [id, isEditing]);

  const toggleSkill = (skillId) => {
    setSelectedSkills((prev) =>
      prev.includes(skillId) ? prev.filter((item) => item !== skillId) : [...prev, skillId]
    );
  };

  const handleAddSkill = async () => {
    if (!newSkill.trim()) return;
    try {
      const res = await axios.post(
        'http://127.0.0.1:5000/api/skills',
        { name: newSkill.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAllSkills((prev) => [...prev, res.data.skill]);
      setSelectedSkills((prev) => [...prev, res.data.skill.id]);
      setNewSkill('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add skill.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !city.trim() || !description.trim() || !deadline) {
      setError('Title, city, description, and deadline are required.');
      return;
    }

    const payload = {
      title,
      type,
      city,
      country,
      salary_min: salaryMin || null,
      salary_max: salaryMax || null,
      description,
      deadline,
      skillIds: selectedSkills,
    };

    try {
      setSaving(true);
      if (isEditing) {
        await axios.put(`http://127.0.0.1:5000/api/jobs/${id}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await axios.post('http://127.0.0.1:5000/api/jobs', payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      navigate('/my-jobs');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save job.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h2 style={styles.title}>{isEditing ? 'Edit Job / Internship' : 'Post a Job / Internship'}</h2>

        {error && <p style={styles.error}>{error}</p>}

        <label style={styles.label}>Title</label>
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} style={styles.input} required />

        <div style={styles.row}>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} style={styles.input}>
              <option value="job">Job</option>
              <option value="internship">Internship</option>
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Deadline</label>
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} style={styles.input} required />
          </div>
        </div>

        <div style={styles.row}>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>City</label>
            <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Islamabad" style={styles.input} required />
          </div>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Country</label>
            <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} style={styles.input} />
          </div>
        </div>

        <div style={styles.row}>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Min Salary (PKR)</label>
            <input type="number" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} style={styles.input} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Max Salary (PKR)</label>
            <input type="number" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} style={styles.input} />
          </div>
        </div>

        <label style={styles.label}>Required Skills</label>
        <div style={styles.skillsWrap}>
          {allSkills.map((skill) => {
            const active = selectedSkills.includes(skill.id);
            return (
              <button
                type="button"
                key={skill.id}
                onClick={() => toggleSkill(skill.id)}
                style={active ? styles.skillActive : styles.skillBtn}
              >
                {skill.name}
              </button>
            );
          })}
        </div>

        <div style={styles.addSkillRow}>
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            placeholder="Add new skill (e.g. React)"
            style={{ ...styles.input, marginBottom: 0, flex: 1 }}
          />
          <button type="button" onClick={handleAddSkill} style={styles.addBtn}>
            + Add
          </button>
        </div>

        <label style={{ ...styles.label, marginTop: '14px' }}>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          placeholder="Describe role responsibilities and requirements..."
          style={styles.input}
          required
        />

        <button type="submit" disabled={saving} style={styles.submitBtn}>
          {saving ? 'Saving...' : isEditing ? 'Update Job' : 'Publish Job'}
        </button>
      </form>
    </div>
  );
};

const styles = {
  container: { display: 'flex', justifyContent: 'center', margin: '36px 16px' },
  card: {
    width: '100%',
    maxWidth: '580px',
    padding: '28px',
    border: '1px solid #cbd5e1',
    borderRadius: '10px',
    backgroundColor: '#ffffff',
  },
  title: { marginBottom: '16px', color: '#1e293b', textAlign: 'center' },
  row: { display: 'flex', gap: '12px' },
  label: { display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '600' },
  input: {
    width: '100%',
    padding: '10px',
    marginBottom: '14px',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    boxSizing: 'border-box',
  },
  skillsWrap: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' },
  skillBtn: {
    padding: '5px 12px',
    borderRadius: '16px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#f8fafc',
    cursor: 'pointer',
    fontSize: '13px',
  },
  skillActive: {
    padding: '5px 12px',
    borderRadius: '16px',
    border: '1px solid #2563eb',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    cursor: 'pointer',
    fontSize: '13px',
  },
  addSkillRow: { display: 'flex', gap: '8px', alignItems: 'center' },
  addBtn: {
    padding: '10px 14px',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  submitBtn: {
    width: '100%',
    padding: '11px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '15px',
    cursor: 'pointer',
  },
  error: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    padding: '8px 12px',
    borderRadius: '6px',
    marginBottom: '14px',
    fontSize: '13px',
  },
};

export default PostJob;