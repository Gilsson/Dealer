const pool = require('../config/db');

class RolesController {
    async getRoles (req, res) {
        try {
          const result = await pool.query('SELECT * FROM roles');
          res.status(200).json(result.rows);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async createRole (req, res) {
        const { role_name } = req.body;
        try {
          const result = await pool.query('INSERT INTO roles (role_name) VALUES ($1) RETURNING *', [role_name]);
          res.status(201).json(result.rows[0]);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async updateRole  (req, res)  {
        const { id } = req.params;
        const { role_name } = req.body;
        try {
          const result = await pool.query('UPDATE users SET role_name = $1, WHERE id = $2 RETURNING *', [role_name, id]);
          res.status(200).json(result.rows[0]);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async deleteRole (req, res)  {
        const { id } = req.params;
        try {
          await pool.query('DELETE FROM roles WHERE id = $1', [id]);
          res.status(204).send();
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      };
}

module.exports = new RolesController();