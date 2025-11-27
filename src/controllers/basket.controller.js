const pool = require('../config/db');

class BasketController {
    async getBaskets (req, res) {
        const {page = 1, limit = 10} = req.query
        const offset = (page - 1) * limit
        try {
          const totalResult = await pool.query('SELECT COUNT(*) FROM baskets');
            const totalBaskets = totalResult.rows[0].count;
          const result = await pool.query(
            'SELECT * FROM baskets LIMIT $1 OFFSET $2',
            [ limit, offset]
        );
          res.status(200).json({
            page: parseInt(page, 10),
                limit: parseInt(limit, 10),
                totalBaskets: parseInt(totalBaskets, 10),
                totalPages: Math.ceil(totalBaskets / limit),
                data: result.rows,
          });
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async getBasketId(req, res) {
        const {id} = req.user
        console.log(id)
        
        try {
          if(id){
          const result = await pool.query('SELECT id FROM baskets WHERE user_id = $1', [id]);
          console.log(result.rows[0])
          res.status(200).json(result.rows[0]);
          }else{
            res.status(404).json({ error: 'Basket not found' });
          }
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async createBasket (req, res) {
        const { user_id } = req.body;
        try {
          const result = await pool.query('INSERT INTO baskets (user_id) VALUES ($1) RETURNING *', [user_id]);
          res.status(201).json(result.rows[0]);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async updateBasket  (req, res)  { 
        const { id } = req.params;
        const { user_id } = req.body;
        try {
          const result = await pool.query('UPDATE baskets SET user_id = $1 WHERE id = $2 RETURNING *', [user_id, id]);
          res.status(200).json(result.rows[0]);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async deleteBasket (req, res)  {
        const { id } = req.params;
        try {
          await pool.query('DELETE FROM baskets WHERE id = $1', [id]);
          res.status(204).send();
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      };

      async addToBasket(req, res) {
        const { basket_id, car_id, amount=1 } = req.body;
        console.log(basket_id, car_id, amount)
        try {
            if(amount != null) {
                const result = await pool.query('INSERT INTO basket_items (car_id, basket_id, amount) VALUES ($1, $2, $3) RETURNING *', [car_id, basket_id, amount]);
                console.log(result)
                res.status(201).json(result.rows[0]);
            }
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async getBasketItems(req, res) {
        const {page = 1, limit = 10} = req.query
        const offset = (page - 1) * limit
        const user_id = req.user.id;
        const {id} = (await pool.query('SELECT id FROM baskets WHERE user_id = $1', [user_id])).rows[0];
        // console.log(user_id)
        try {
          const {count} = (await pool.query('SELECT COUNT(*) FROM basket_items WHERE basket_id = $1', [id])).rows[0];
          const total_items = count;
          // console.log(total_items)
          const total_pages = Math.ceil(total_items / limit);
          // console.log(total_pages)
          // console.log(`page, limit, offset ${page}, ${limit}, ${offset}`)
          const result = await pool.query(`SELECT 
    cv.image_url, 
    cv.description, 
    bski.car_id, 
    cv.price, 
    cv.year, 
    bski.amount, 
    cv.amount AS total_amount, 
    cv.model_name, 
    cv.brand_name, 
    cv.discounted_price, 
    cv.discount
FROM 
    baskets bsk
JOIN 
    basket_items bski ON bski.basket_id = bsk.id
LEFT JOIN 
    cars_view cv ON cv.car_id = bski.car_id
WHERE 
    bsk.user_id = $1
LIMIT 
    $2 
OFFSET 
    $3;`, [user_id, limit, offset]);
          // console.log(result.rows)
          result.rows.forEach(item => 
            {item.image_url = `${req.protocol}://${req.get('host')}/${item.image_url || 'images/matis.jpg'}`}
          )
          const groupedCars = result.rows.reduce((acc, car) => {
            const existingCar = acc.find((item) => item.car_id === car.car_id);
            if (existingCar) {
              // Если машина уже есть, добавляем изображение
              existingCar.images.push({ image_url: car.image_url, description: car.description });
            } else {
              // Если машины нет, создаем новую запись
              acc.push({
                car_id: car.car_id,
                brand_name: car.brand_name,
                model_name: car.model_name,
                year: car.year,
                price: car.price,
                amount: car.amount,
                total_amount: car.total_amount,
                discount: car.discount,
                discounted_price: car.discounted_price,
                images: [{ image_url: car.image_url, description: car.description }],
              });
            }
            return acc;
          }, []);            
          console.log(result.rows)
          res.status(200).json({
            totalItems: parseInt(total_items, 10),
                totalPages: parseInt(total_pages, 10),
                currentPage: parseInt(page, 10),
                items: groupedCars,});
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async updateBasketItems(req, res) {
        const { id, car_id, basket_id, amount } = req.params;
        try {
          const result = await pool.query('UPDATE basket_items SET car_id = $1, basket_id = $2, amount = $3 WHERE id = $4', [car_id, basket_id, amount,id]);
          res.status(200).json(result.rows);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async deleteBasketItem(req, res) {
        const { id } = req.params;
        const user_id = req.user.id;
        const {id: basket_id} = (await pool.query('SELECT id FROM baskets WHERE user_id = $1', [user_id])).rows[0];
        try {
          await pool.query('SELECT * FROM delete_basket_item($1, $2)', [basket_id, id]);
          res.status(204).send();
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }
}

module.exports = new BasketController();