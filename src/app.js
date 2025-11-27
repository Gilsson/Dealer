const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const authenticateJWT = require('./middleware/auth'); // Импортируйте ваше middleware для аутентификации
const authenticateAdmin = require('./middleware/auth'); // Импортируйте ваше middleware для аутентификации
const errorMiddleware = require('./middleware/exception'); // Импортируйте ваше middleware для обработки ошибок
const path = require('path');
const cors = require('cors');
const pool = require('./config/db');
const userRouter = require('./routes/user.routes');
const rolesRouter = require('./routes/roles.routes');
const basketRouter = require('./routes/basket.routes');
const ordersRouter = require('./routes/orders.routes');
const adminRouter = require('./routes/admin.routes');
const carsRouter = require('./routes/cars.routes');
const reviewsRouter = require('./routes/reviews.routes');
const couponRouter = require('./routes/coupon.routes');
const authRouter = require('./routes/auth.routes');
const logsRouter = require('./routes/logs.routes');
const { body, validationResult } = require('express-validator');

const app = express();

app.use('/images', express.static(path.join(__dirname, './public/images')));
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true, // Разрешаем отправку cookie
}));
app.use(express.json());
app.use(bodyParser.json());
app.use(cookieParser()); 
app.use('/users', authenticateJWT, authenticateAdmin, userRouter)
app.use('/roles', rolesRouter)
app.use('/basket',authenticateJWT, basketRouter)
app.use('/orders',authenticateJWT, ordersRouter)
app.use('/reviews',authenticateJWT, reviewsRouter)
app.use('/logs',authenticateJWT, authenticateAdmin, logsRouter)
app.use('/admin', authenticateJWT, authenticateAdmin, adminRouter )
app.use('/cars', carsRouter)
app.use('/auth', authRouter)
app.use('/coupons', authenticateJWT, authenticateAdmin, couponRouter)


app.use(express.static(path.join(__dirname, '../frontend/build')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname + '/../frontend/build/index.html'));
});


app.use(errorMiddleware)


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

