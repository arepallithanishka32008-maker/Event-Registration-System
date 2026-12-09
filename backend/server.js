
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const registrationsRouter = require('./routes/registrations');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Backend homepage
app.get('/', (req, res) => {
    res.send('Event Registration Backend is Running Successfully!');
});

// Health check
app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({
            message: 'Backend and MySQL Connected Successfully!'
        });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({
            message: 'Database connection failed'
        });
    }
});

// Registration routes
app.use('/api/registrations', registrationsRouter);

// Event-wise participant counts
app.get('/api/events/counts', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT event_name, COUNT(*) AS participant_count
            FROM registrations
            GROUP BY event_name
            ORDER BY event_name
        `);

        res.json(rows);
    } catch (error) {
        console.error('Event Count Error:', error.message);
        res.status(500).json({
            message: 'Could not fetch event counts'
        });
    }
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: 'API route not found'
    });
});

// Start server
const PORT = 5000;

app.listen(PORT, async () => {
    console.log(`Server running at http://localhost:${PORT}`);

    try {
        await pool.query('SELECT 1');
        console.log('MySQL Connected Successfully!');
    } catch (error) {
        console.error('MySQL Connection Failed:', error.message);
    }
});
