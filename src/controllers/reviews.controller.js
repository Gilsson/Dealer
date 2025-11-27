const pool = require('../config/db');

class ReviewsController {
    async getReviews (req, res) {
        try {
          const result = await pool.query('SELECT user_id, first_name, last_name, rating, review_id, comment, created_at, car_id, model_name, year, images, brand_name, price FROM car_review_view ORDER BY review_id;');
          result.rows.forEach(item => {
            item.image_url = `${req.protocol}://${req.get('host')}/${item.image_url || 'images/matis.jpg'}`
          });
          res.status(200).json(result.rows);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async createReview (req, res) {
        const user_id = req.user.id;
        const {car_id, rating, comment} = req.body
        try {
          const result = await pool.query('CALL add_review($1, $2, $3, $4);', [user_id, car_id, rating, comment]);
          res.status(200).json(result.rows);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async updateReview  (req, res)  {
        try {
        const { id } = req.params;
        const { rating, comment } = req.body;
        const userId = req.user.id; 
          const result = await pool.query('CALL update_review($1, $2, $3, $4)', [id, userId, rating, comment]);
          res.status(200).json(result.rows[0]);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async deleteReview (req, res)  {
        const { id } = req.params;
        try {
          await pool.query('DELETE FROM reviews WHERE id = $1', [id]);
          res.status(204).send();
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      };
}

module.exports = new ReviewsController();