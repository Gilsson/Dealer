const pool = require('../config/db');

class LogsController {
    async getLogs(req, res) {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 15;
        const sortOrder = req.query.sortOrder === 'asc' ? 'ASC' : 'DESC';
        
        const { userId, actionName } = req.query;

        const offset = (page - 1) * limit;

        let baseQuery = `
            SELECT
                l.id, l.user_id, l.timestamp, l.description, l.payload,
                la.name AS action_name,
                u.email AS user_email 
            FROM logs l
            JOIN log_actions la ON l.action_id = la.id
            JOIN users u ON l.user_id = u.id
        `;

        let countQuery = `
            SELECT COUNT(*)
            FROM logs l
            JOIN log_actions la ON l.action_id = la.id
            JOIN users u ON l.user_id = u.id
        `;
        
        const whereClauses = [];
        const queryParams = [];

        if (userId) {
            queryParams.push(userId);
            whereClauses.push(`l.user_id = $${queryParams.length}`);
        }
        if (actionName) {
            queryParams.push(actionName);
            whereClauses.push(`la.name = $${queryParams.length}`);
        }

        if (whereClauses.length > 0) {
            const whereString = ` WHERE ${whereClauses.join(' AND ')}`;
            baseQuery += whereString;
            countQuery += whereString;
        }
        
        baseQuery += ` ORDER BY l.timestamp ${sortOrder} LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
        const finalLogsParams = [...queryParams, limit, offset];

        try {
            const [logsResult, countResult] = await Promise.all([
                pool.query(baseQuery, finalLogsParams),
                pool.query(countQuery, queryParams)
            ]);

            const totalLogs = parseInt(countResult.rows[0].count, 10);
            const totalPages = Math.round(totalLogs / limit);

            res.status(200).json({
                items: logsResult.rows,
                currentPage: page,
                totalPages: totalPages,
            });
        } catch (err) {
            console.error('Error fetching logs:', err);
            res.status(500).json({ error: 'Internal server error while fetching logs.' });
        }
    }
}

module.exports = new LogsController();