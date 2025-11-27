const pool = require('../config/db');

class CarsController {
    async getCars (req, res) {
        try {
          const {page = 1, limit = 10, sort = 'price', direction='desc', search=''} = req.query
          console.log(sort)
          const offset = (page - 1) * limit
          console.log(offset);
  const result = await pool.query(`SELECT * FROM get_cars($1, $2, $3, $4, $5)`, [offset, limit, sort, direction, search]);
  let count;        
  if(search){
          count = result.rows.length;
          }
        else{
          count = (await pool.query('SELECT COUNT(*) FROM cars')).rows[0].count;
        }
          result.rows.forEach(item => {
            item.images.forEach(image => {image.image_url = `${req.protocol}://${req.get('host')}/${image.image_url || 'images/matis.jpg'}`})
          })
          
          const total_items = count;
          const total_pages = Math.ceil(total_items / limit);``
          res.status(200).json({
            totalItems: parseInt(total_items, 10),
            totalPages: parseInt(total_pages, 10),
            currentPage: parseInt(page, 10),
            items: result.rows
          });
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async getCar (req, res) {
        try {
          const {id} = req.params
          const result = await pool.query(`SELECT * FROM get_car_details($1);`, [id]);
          
          if(result.rows.length === 0) {
            return res.status(404).json({ error: 'Car not found' });
          }
          result.rows.forEach(item => {
            item.image_url = `${req.protocol}://${req.get('host')}/${item.image_url || 'images/matis.jpg'}`
          });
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
                discount: car.discount,
                discounted_price: car.discounted_price,
                images: [{ image_url: car.image_url, description: car.description }],
              });
            }
            return acc;
          }, []);
          res.status(200).json(
            groupedCars[0]
          );
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }


      async getUserCars (req, res) {
        try {
          const user_id = req.user.id
          const result = await pool.query(`SELECT ocv.car_id, ocv.order_date, ocv.price, cv.model_name, cv.brand_name, cv.images, cv.year  FROM order_car_view ocv JOIN (SELECT * FROM get_all_cars()) cv ON ocv.car_id=cv.car_id WHERE user_id=$1 AND order_status_id = (SELECT id FROM statuses WHERE name='completed');`, [user_id]);
          
          if(result.rows.length === 0) {
            return res.status(404).json({ error: 'Cars not found' });
          }
          result.rows.forEach(item => {
            item.image_url = `${req.protocol}://${req.get('host')}/${item.image_url || 'images/matis.jpg'}`
          });
          res.status(200).json(
            result.rows
          );
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async createCar (req, res) {
        
        const { model_name, brand_name, price, year, image_url = 'images/matis.jpg', description = '', amount = 1 } = req.body;
        try {
          const result = await pool.query('CALL create_car($1, $2, $3, $4, $5, $6, $7);', [brand_name, model_name, year, price, image_url, description, amount]);
          res.status(201).json(result.rows[0]);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async addImage (req, res) {
        const {car_id, image_url, description } = req.body;
        try {
          const result = await pool.query('SELECT add_image($1, $2, $3) as id;', [car_id, image_url, description]);
          res.status(201).json(result.rows[0]);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async editImage (req, res) {
        console.log(req.body);
        const {image_id, image_url, description } = req.body;
        
        try {
          const result = await pool.query('SELECT edit_image($1, $2, $3) as id;', [image_id, image_url, description]);
          res.status(201).json(result.rows[0]);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async updateCar  (req, res)  {
        console.log(req.params, req.body);
        const { id } = req.params;
        const { model_name, brand_name, year, price, amount } = req.body;
        try {
          const result = await pool.query('CALL update_car($1, $2, $3, $4, $5, $6)', [id, brand_name, model_name, year, price, amount]);
          res.status(200).json(result.rows[0]);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async deleteCar (req, res)  {
        const { id } = req.params;
        try {
          await pool.query('DELETE FROM cars WHERE id = $1', [id]);
          res.status(204).send();
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      }

      async getBrands(req, res) {
        try{
            const result = await pool.query('SELECT * FROM brands');
            console.log(result)
            res.status(204).json(result.rows[0]);
        }catch(err){
            res.status(500).json({error: err.message})
        }
      }

      async getBrand(req, res){
            const {id} = req.params
            try{
                const result = await pool.query('SELECT * FROM brands WHERE id = $1', [id])
                res.status(200).json(result.rows[0])
            }catch(err){
                res.status(500).json({error: err.message})
            }
      }

      async createBrand(req, res) {
        const {brand_name} = req.body;
        try{
            await pool.query('INSERT INTO brands (brand_name) VALUES ($1)', [brand_name])
            res.status(201).send()
        }catch(err){
            res.status(500).json({error: err.message})
        }
      }

      async deleteBrand(req, res){
        const {id} = req.params;
        try{
            await pool.query('DELETE FROM brands WHERE id = $1', [id])
            res.status(201).send()
        }catch(err){
            res.status(500).json({error: err.message})
        }
      }

      async updateBrand(req, res){
        const {id} = req.params;
        const {brand_name} = req.body;
        try{
            const brand = await pool.query('UPDATE brands SET brand_name = $1 WHERE id = $2 RETURNING *', [brand_name, id])
            res.status(201).send(brand.rows[0])
        }catch(err){
            res.status(500).json({error: err.message})
        }
    }
}

module.exports = new CarsController();