const db = require('../config/db');

class CouponController {
  async addCouponToCar(req, res) {
    try {
        const {car_id} = req.params;
      const { code, discount_percentage, expiration_date } = req.body;

      const carExists = await db.query('SELECT id FROM cars WHERE id = $1', [car_id]);
      if (carExists.rowCount === 0) {
        return res.status(404).json({ error: 'Car not found' });
      }

      const couponResult = await db.query(
        'INSERT INTO coupons (code, discount_percentage, expiration_date) VALUES ($1, $2, $3) RETURNING id',
        [code, discount_percentage, expiration_date]
      );
      const couponId = couponResult.rows[0].id;

      await db.query(
        'INSERT INTO coupon_types (coupon_id, car_id) VALUES ($1, $2)',
        [couponId, car_id]
      );

      res.status(201).json({ message: 'Coupon added to car successfully', coupon_id: couponId });
    } catch (error) {
      console.error('Error adding coupon to car:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getCarCoupons(req, res) {
    try {
      const { car_id } = req.params;

      const carExists = await db.query('SELECT id FROM cars WHERE id = $1', [car_id]);
      if (carExists.rowCount === 0) {
        return res.status(404).json({ error: 'Car not found' });
      }

      const coupons = await db.query(
        `SELECT c.id, c.code, c.discount_percentage, c.expiration_date
         FROM coupons c
         INNER JOIN coupon_types ct ON c.id = ct.coupon_id
         WHERE ct.car_id = $1`,
        [car_id]
      );

      res.status(200).json(coupons.rows);
    } catch (error) {
      console.error('Error fetching car coupons:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

module.exports = new CouponController();
