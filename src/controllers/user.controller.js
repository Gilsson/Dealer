const pool = require('../config/db');

class UserController{
  async getUsers(req, res) {
    try {
      const result = await pool.query('SELECT * FROM users');
      console.log(await pool.query('SELECT id FROM users WHERE password_hash = crypt($1, password_hash)', ['1234']));
      res.status(200).json(result.rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

   async  createUser(req, res) {
    const { first_name, last_name, email, password, role_name } = req.body;
    try {
      const role_result = await pool.query('SELECT id, role_name FROM roles WHERE role_name = $1', [role_name]);
      const role_id = role_result.rows[0].id;
      const result = await pool.query('INSERT INTO users (first_name, last_name, email, password_hash, role_id) VALUES ($1, $2, $3, crypt($4, gen_salt(\'des\')), $5) RETURNING *', [first_name, last_name, email, password, role_id]);
      res.status(201).json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
  async updateUser (req, res) {
    const { id } = req.params;
    const { first_name, last_name, password, role_id, email } = req.body;
    try {
      const result = await pool.query('UPDATE users SET first_name = $1, last_name = $2, email = $3, password_hash = $4, role_id = $5 WHERE id = $6 RETURNING *', [first_name, last_name, email, password, role_id, id]);
      res.status(200).json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  async deleteUser (req, res) {
    const { id } = req.params;
    try {
      await pool.query('DELETE FROM users WHERE id = $1', [id]);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = new UserController();