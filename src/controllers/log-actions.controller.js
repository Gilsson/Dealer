const pool = require('../config/db');

class LogActionsController {
    async getLogActions(req, res) {
        try {
            const query = 'SELECT * FROM log_actions ORDER BY name ASC;';
            
            const result = await pool.query(query);
            
            res.status(200).json(result.rows);
        } catch (err) {
            console.error('Error fetching log actions:', err);
            res.status(500).json({ error: 'Internal server error while fetching log actions.' });
        }
    }
}

module.exports = new LogActionsController();