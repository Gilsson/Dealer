const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const cookie = require('cookie');
const axios = require('axios');
const { v4: uuidv4 } = require("uuid");
const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

class AuthController {
  constructor() {
    this.verifyGoogleToken = this.verifyGoogleToken.bind(this);
    this.registerGoogle = this.registerGoogle.bind(this);
    this.loginGoogle = this.loginGoogle.bind(this);
}


async loginGoogle(req, res) {
  if (req.body.credential) {
    const verificationResponse = await this.verifyGoogleToken(req.body.credential);
    if (verificationResponse.error) {
      return res.status(401).json({ message: verificationResponse.error });
    }

    const profile = verificationResponse.payload;
    const { email } = profile;
    console.log(profile);

    try {
      // Check if the user exists and is registered via Google
      const userRes = await pool.query(
        "SELECT id, email, role_id FROM users WHERE email = $1",
        [email]
      );

      if (userRes.rows.length > 0) {
        const user = userRes.rows[0];

          // Log in the user
          const payload = { id: user.id, email: user.email, role: user.role_id };
          
          const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: process.env.TOKEN_EXPIRES });
          console.log(token)
          res.setHeader(
            'Set-Cookie',
             cookie.serialize('token', token, { // XSRF-TOKEN is the name of your cookie
               sameSite: 'lax', // lax is important, don't use 'strict' or 'none'
               httpOnly: process.env.NODE_ENV !== 'development', // must be true in production
               path: '/',
               secure: process.env.NODE_ENV !== 'development', // must be true in production
               maxAge: 60 * 60 * 24 * 7 * 52, // 1 year
               domain: '', // the period before is important and intentional
             })
           )
          res.json({ message: "Login successful", token });
          // res.redirect('/');
      } else {
        // User does not exist
        return res.status(404).json({ message: "User not registered. Please sign up first." });
      }
    } catch (error) {
      console.error("Error during Google login:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  } else {
    res.status(400).json({ message: "Credential is required" });
  }
}


    async loginEmail(req, res) {
        const { email, password } = req.body;
        const hashed_password = bcrypt.hashSync(password);
        // Compare passwords using bcrypt
        
        const result = await pool.query('SELECT password_hash, id, role_id, email FROM users WHERE email = $1', [email]);
        if(result.rows.length !== 0) {
        const isMatch = await bcrypt.compare(password, result.rows[0].password_hash);
        
        if (isMatch) {
          console.log('match')
            const user = result.rows[0];
            const payload = { id: user.id, email: user.email, role: user.role_id };
            
            const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: process.env.TOKEN_EXPIRES });
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
                sameSite: 'Strict', // CSRF protection
              });
            res.json({success: true, message: 'Login successful', token });
          } else {
            return res.status(401).json({ success: false, message: 'Invalid username or password' });
          }
        }
        else{return res.status(401).json({ success: false, message: 'Invalid username or password' });}
    }

    async getUser(req, res) {
      const token = req.cookies.token;  // Получение токена из куков
      if (!token) {
          return res.status(401).json({ message: 'User not authenticated' });
      }

      try {
          // Расшифровка токена для получения информации о пользователе
          const decoded = jwt.verify(token, process.env.SECRET_KEY);
          const result = await pool.query('SELECT id, email, role_id FROM users WHERE id = $1', [decoded.id]);

          if (result.rows.length === 0) {
              return res.status(404).json({ message: 'User not found' });
          }

          const user = result.rows[0];
          res.json({ id: user.id, email: user.email, role: user.role_id });
      } catch (err) {
          res.status(401).json({ message: 'Invalid token' });
      }
  }

    async registerEmail(req, res) {
      const { email, password, first_name, last_name } = req.body;
      const hashed_password = bcrypt.hashSync(password);
      // Compare passwords using bcrypt
      
      const result = await pool.query(`INSERT INTO users
        (first_name, last_name, email, password_hash, role_id)
        VALUES ($1, $2, $3, $4, $5) RETURNING id, email, role_id;`, [first_name, last_name, email, hashed_password, 1]);
      if(result.rows.length !== 0){
        const user = result.rows[0];
        const payload = { id: user.id, email: user.email, role: user.role_id };
        
        const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: process.env.TOKEN_EXPIRES });
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
            sameSite: 'Strict', // CSRF protection
          });
          res.json({ message: 'Login successful', token });
      }else{
        return res.json({ success: false, message: 'Incorrect data' });
      }
  }

  async logout(req, res){
    res.clearCookie('token'); // Удаление токена из cookie
  res.status(200).send({ message: 'Logout successful' });
  }

  async verifyGoogleToken (token) {
    try {
      const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      return { payload: ticket.getPayload() };
    } catch (error) {
      return { error: "Invalid user detected. Please try again" };
    }
  }
  

  async registerGoogle(req, res) {
    if (req.body.credential) {
      const verificationResponse = await this.verifyGoogleToken(req.body.credential);
      if (verificationResponse.error) {
        return res.status(401).json({ message: verificationResponse.error });
      }
  
      const profile = verificationResponse.payload;
      const { given_name: firstName, family_name: lastName, email } = profile;
      console.log(profile);
      try {
        // Check if the user already exists
        const userRes = await pool.query("SELECT id, email, role_id FROM users WHERE email = $1", [email]);
        if (userRes.rows.length > 0) {
          // User already exists, log them in
          const user = userRes.rows[0];
          const payload = { id: user.id, email: user.email, role: user.role_id };
          const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: process.env.TOKEN_EXPIRES });
  
          res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict",
          });
          return res.json({ message: "Login successful", token });
        } else {
          // Register new user
          const placeholderPassword = uuidv4(); // use email as a placeholder password
          const result = await pool.query(
            `INSERT INTO users (first_name, last_name, email, password_hash, role_id)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id, email, role_id`,
            [firstName, lastName ? lastName : firstName, email, placeholderPassword, 1]
          );
  
          const newUser = result.rows[0];
          const payload = { id: newUser.id, email: newUser.email, role: newUser.role_id };
          const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: process.env.TOKEN_EXPIRES });
  
          res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict",
          });
          res.json({ message: "Registration and login successful", token });
        }
      } catch (error) {
        console.error("Error during Google registration:", error);
        res.status(500).json({ message: "Internal server error" });
      }
    } else {
      res.status(400).json({ message: "Credential is required" });
    }
  }

  async githubCallback(req, res) {
    const { code } = req.query; // GitHub отправляет `code` в query-параметрах

    console.log(code)
    if (!code) {
      return res.status(400).json({ message: "Authorization code is required" });
    }
  
    try {
      // 1. Получаем access_token от GitHub
      const tokenResponse = await axios.post(
        'https://github.com/login/oauth/access_token',
        {
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code,
        },
        { headers: { Accept: 'application/json' } }
      );
      
      const accessToken = tokenResponse.data.access_token;
      
      if (!accessToken) {
        return res.status(401).json({ message: "Failed to retrieve GitHub access token" });
      }
  
      // 2. Получаем данные пользователя от GitHub
      const userResponse = await axios.get('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const { login: username } = userResponse.data;
      let email = userResponse.data.email;
      if (!email) {
        const emailsResponse = await axios.get('https://api.github.com/user/emails', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
  
        const emails = emailsResponse.data;
        const primaryEmail = emails.find((e) => e.primary && e.verified);
        email = primaryEmail?.email;
  
        if (!email) {
          return res.status(400).json({ message: "GitHub account does not provide a verified email" });
        }
      }
  
      // 3. Проверяем, существует ли пользователь в базе данных
      let userRes = await pool.query("SELECT id, email, role_id FROM users WHERE email = $1", [email]);
      if (userRes.rows.length === 0) {
        // 4. Если пользователь не зарегистрирован, создаем нового
        const placeholderPassword = uuidv4(); // Генерация случайного пароля
        const result = await pool.query(
          `INSERT INTO users (first_name, last_name, email, password_hash, role_id)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING id, email, role_id`,
          [username, username, email, placeholderPassword, 1]
        );
  
        userRes = result;
      }
  
      const user = userRes.rows[0];
  
      // 5. Создаем JWT-токен
      const payload = { id: user.id, email: user.email, role: user.role_id };
      const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: process.env.TOKEN_EXPIRES });
      console.log(token)
      // 6. Сохраняем токен в куки
      res.setHeader(
        'Set-Cookie',
         cookie.serialize('token', token, { // XSRF-TOKEN is the name of your cookie
           sameSite: 'lax', // lax is important, don't use 'strict' or 'none'
           httpOnly: process.env.NODE_ENV !== 'development', // must be true in production
           path: '/',
           secure: process.env.NODE_ENV !== 'development', // must be true in production
           maxAge: 60 * 60 * 24 * 7 * 52, // 1 year
           domain: '', // the period before is important and intentional
         })
       )
      // res.json({ message: "Successful", token });
      res.redirect('http://localhost:3000/basket/list');
    } catch (error) {
      console.error("Error during GitHub OAuth callback:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }

//   async loginGoogle(req, res, next) {
//     console.log(req)
//     passport.authenticate('google', { scope: ['profile'] })(req, res, next);
// }

// async googleCallback(req, res) {
//     passport.authenticate('google', { session: false }, (err, user) => {
//         if (err || !user) {
//             return res.redirect('/');
//         }
//         this.generateTokenAndRespond(res, user);
//     })(req, res);
// }

generateTokenAndRespond(res, user) {
  const payload = { id: user.id, email: user.email, role: user.role_id };
  const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: process.env.TOKEN_EXPIRES });
  res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict'
  });
  res.json({ message: 'Login successful', token });
}

}

module.exports = new AuthController();