
import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

// Use the Vite proxy configured in vite.config.js
const API = '/api/registrations';

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState('');
  const [editId, setEditId] = useState(null);

  const emptyForm = {
    student_id: '',
    student_name: '',
    email: '',
    event_name: '',
    event_category: ''
  };

  const [form, setForm] = useState(emptyForm);

  // Get all registrations from MySQL through the backend
  const loadStudents = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(API);

      const data = response.data;
      const records = Array.isArray(data)
        ? data
        : data.registrations || data.data || [];

      setStudents(records);
    } catch (err) {
      console.error('API Error:', err);
      setError(
        err.response?.data?.message ||
        'Cannot connect to server. Check your backend and API connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  // Handle form input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Register or update student
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      if (editId) {
        await axios.put(`${API}/${editId}`, form);
        setMessage('Registration updated successfully!');
      } else {
        await axios.post(API, form);
        setMessage('Registration added successfully!');
      }

      setForm(emptyForm);
      setEditId(null);
      await loadStudents();
    } catch (err) {
      console.error('Save Error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to save registration. Please check your backend.'
      );
    }
  };

  // Edit registration
  const handleEdit = (student) => {
    setForm({
      student_id: student.student_id || '',
      student_name: student.student_name || '',
      email: student.email || '',
      event_name: student.event_name || '',
      event_category: student.event_category || ''
    });

    setEditId(student.id);
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete registration
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this registration?')) {
      return;
    }

    try {
      await axios.delete(`${API}/${id}`);
      setMessage('Registration deleted successfully!');
      await loadStudents();
    } catch (err) {
      console.error('Delete Error:', err);
      setError(
        err.response?.data?.message || 'Unable to delete registration.'
      );
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setForm(emptyForm);
    setEditId(null);
    setMessage('');
  };

  // Filter registrations by event name
  const filteredStudents = students.filter((student) =>
    student.event_name?.toLowerCase().includes(filter.toLowerCase())
  );

  // Event-wise participant counts
  const eventCounts = students.reduce((result, student) => {
    const event = student.event_name || 'Other';
    result[event] = (result[event] || 0) + 1;
    return result;
  }, {});

  const inputStyle = {
    width: '100%',
    padding: '12px',
    border: '1px solid #d1d5db',
    borderRadius: '7px',
    fontSize: '14px',
    boxSizing: 'border-box',
    marginTop: '6px'
  };

  const buttonStyle = {
    padding: '11px 20px',
    background: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '7px',
    cursor: 'pointer',
    fontWeight: '600'
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f3f6fb',
      padding: '30px 16px',
      fontFamily: 'Arial, sans-serif',
      color: '#1e293b'
    }}>

      <div style={{ maxWidth: '1100px', margin: 'auto' }}>

        {/* Header */}
        <header style={{
          background: '#1e40af',
          color: 'white',
          padding: '25px',
          borderRadius: '12px',
          marginBottom: '25px'
        }}>
          <h1 style={{ margin: 0 }}>Event Registration System</h1>
          <p style={{ marginBottom: 0 }}>
            Manage student event registrations easily
          </p>
        </header>

        {/* Messages */}
        {error && (
          <div style={{
            background: '#fee2e2',
            color: '#b91c1c',
            padding: '13px',
            borderRadius: '8px',
            marginBottom: '15px'
          }}>
            {error}
          </div>
        )}

        {message && (
          <div style={{
            background: '#dcfce7',
            color: '#166534',
            padding: '13px',
            borderRadius: '8px',
            marginBottom: '15px'
          }}>
            {message}
          </div>
        )}

        {/* Statistics */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '15px',
          marginBottom: '25px'
        }}>
          <div style={cardStyle}>
            <h3>Total Participants</h3>
            <h1>{students.length}</h1>
          </div>

          <div style={cardStyle}>
            <h3>Total Events</h3>
            <h1>{Object.keys(eventCounts).length}</h1>
          </div>
        </div>

        {/* Registration Form */}
        <section style={sectionStyle}>
          <h2>{editId ? 'Update Registration' : 'Student Registration'}</h2>

          <form onSubmit={handleSubmit}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '18px'
            }}>

              <label>
                Student ID
                <input
                  style={inputStyle}
                  name="student_id"
                  value={form.student_id}
                  onChange={handleChange}
                  placeholder="Enter student ID"
                  required
                />
              </label>

              <label>
                Student Name
                <input
                  style={inputStyle}
                  name="student_name"
                  value={form.student_name}
                  onChange={handleChange}
                  placeholder="Enter student name"
                  required
                />
              </label>

              <label>
                Email
                <input
                  style={inputStyle}
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email"
                  required
                />
              </label>

              <label>
                Event Name
                <input
                  style={inputStyle}
                  name="event_name"
                  value={form.event_name}
                  onChange={handleChange}
                  placeholder="Enter event name"
                  required
                />
              </label>

              <label>
                Event Category
                <select
                  style={inputStyle}
                  name="event_category"
                  value={form.event_category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select category</option>
                  <option value="Technical">Technical</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Sports">Sports</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Other">Other</option>
                </select>
              </label>

            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button type="submit" style={buttonStyle}>
                {editId ? 'Update Registration' : 'Register Student'}
              </button>

              {editId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  style={{
                    ...buttonStyle,
                    background: '#64748b'
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Event Counts */}
        <section style={sectionStyle}>
          <h2>Event-wise Participant Counts</h2>

          {Object.keys(eventCounts).length === 0 ? (
            <p>No event registrations yet.</p>
          ) : (
            Object.entries(eventCounts).map(([event, count]) => (
              <div key={event} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px',
                borderBottom: '1px solid #e2e8f0'
              }}>
                <strong>{event}</strong>
                <strong>{count} Participants</strong>
              </div>
            ))
          )}
        </section>

        {/* Participants Table */}
        <section style={sectionStyle}>
          <h2>Registered Participants</h2>

          <input
            style={{ ...inputStyle, maxWidth: '350px', marginBottom: '20px' }}
            placeholder="Filter by event name"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />

          {loading ? (
            <p>Loading registrations...</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: '750px'
              }}>
                <thead>
                  <tr style={{ background: '#dbeafe' }}>
                    {['ID', 'Student ID', 'Name', 'Email', 'Event', 'Category', 'Actions'].map((heading) => (
                      <th key={heading} style={tableCellStyle}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={tableCellStyle}>
                        No registrations found.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student) => (
                      <tr key={student.id}>
                        <td style={tableCellStyle}>{student.id}</td>
                        <td style={tableCellStyle}>{student.student_id}</td>
                        <td style={tableCellStyle}>{student.student_name}</td>
                        <td style={tableCellStyle}>{student.email}</td>
                        <td style={tableCellStyle}>{student.event_name}</td>
                        <td style={tableCellStyle}>{student.event_category}</td>
                        <td style={tableCellStyle}>
                          <button
                            onClick={() => handleEdit(student)}
                            style={{
                              ...buttonStyle,
                              padding: '7px 10px',
                              marginRight: '6px'
                            }}
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(student.id)}
                            style={{
                              ...buttonStyle,
                              background: '#dc2626',
                              padding: '7px 10px'
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          <button
            onClick={loadStudents}
            style={{ ...buttonStyle, marginTop: '18px' }}
          >
            Refresh Participants
          </button>
        </section>

      </div>
    </div>
  );
}

const cardStyle = {
  background: 'white',
  padding: '20px',
  borderRadius: '10px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
};

const sectionStyle = {
  background: 'white',
  padding: '22px',
  borderRadius: '12px',
  marginBottom: '22px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
};

const tableCellStyle = {
  padding: '12px',
  textAlign: 'left',
  borderBottom: '1px solid #e2e8f0',
  fontSize: '13px'
};

export default App;
