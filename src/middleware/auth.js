const jwt = require('jsonwebtoken');

const authenticateJWT = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.sendStatus(403);
  }
  jwt.verify(token, process.env.SECRET_KEY, (err, user) => {
    if (err) {
      return res.sendStatus(403);
    }
    req.user = user;
    next();
  });
};

const authenticateAdmin = (req, res, next) => {
  
  const role_id = req.user.role_id;

  if (role_id != 2) {
    return res.sendStatus(403);
  }
  console.log('admin')
  next();

};


module.exports = authenticateJWT, authenticateAdmin;
