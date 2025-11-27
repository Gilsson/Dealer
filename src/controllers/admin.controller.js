const pool = require('../config/db');

class AdminController {

      async submitPayment(req, res){
        const { payment_id, submit = true } = req.body
        
        try{
            const statusName = submit ? 'completed' : 'failed';
            const result = await pool.query(`UPDATE payments SET status_id=(SELECT id FROM statuses WHERE name=$2) WHERE id=$1;`, [payment_id, statusName]);
            console.log(result.rows)
            res.status(201).json(result.rows);
        }catch(err){
            res.status(500).json({ error: err.message });
        }
      }
      async getPendingPayments(req, res){
        
        try{
            const result = await pool.query(`SELECT payment_id as id, order_id, payment_amount as amount, payment_date, payment_status_id as status_id, user_id FROM order_payment_view WHERE payment_status_id = (SELECT id FROM statuses WHERE name='pending');`);
            res.status(201).json(result.rows);
        }catch(err){
            res.status(500).json({ error: err.message });
        }
      }
}

module.exports = new AdminController();