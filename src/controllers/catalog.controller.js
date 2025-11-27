const pool = require('../config/db');
const CarsController = require('./cars.controller')
class CatalogController {
    async getCatalog() {
        const {page = 1, limit = 10} = req.query
        const offset = (page - 1) * limit
        try {
        const result = await CarsController.getCars()
        }catch (err) {
            res.status(500).json({ error: err.message });
          }
    }
}

module.exports = new CatalogController();