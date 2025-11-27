const pool = require('../config/db');

class OrderController {
    async createOrder(req, res) {
        const user_id = req.user.id;
        console.log(user_id)
        try {
            const result = await pool.query('SELECT create_order($1, $2) as id;', [user_id, 1]);
            res.status(201).json(result.rows[0]);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async addCarToOrder(req, res) {
        console.log(req.body)
        const {order_id, car_id, amount} = req.body;
        try {
            const result = await pool.query('CALL add_car_to_order($1, $2, $3);', [order_id, car_id, amount]);
            res.status(201).json(result.rows[0]);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async getUserOrders(req, res) {
        const user_id = req.user.id
        try {
            const result = await pool.query(`SELECT order_id, order_date, order_price, ov.status_id, ov.user_id, ov.car_id, ov.amount, ov.images, ov.model_name , ov.year, ov.brand_name, ov.price, ov.discounted_price, ov.discount
FROM order_view ov
WHERE ov.user_id=$1
ORDER BY ov.order_date DESC;`, [user_id]);
            res.status(201).json(result.rows);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async getUserPayments(req, res){
        const user_id = req.user.id
        try {
            const result = await pool.query('SELECT order_id, order_date, price, order_status_id, payment_status_id, payment_date, payment_amount FROM order_payment_view WHERE user_id = $1;', [user_id]);
            res.status(201).json(result.rows);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async processPayment(req, res){
        const { order_id, amount } = req.body
        
        try{
            const result = await pool.query('CALL process_payment($1, $2);', [order_id, amount]);
            res.status(201).json(result.rows[0]);
        }catch(err){
            res.status(500).json({ error: err.message });
        }
      }
}

module.exports = new OrderController();