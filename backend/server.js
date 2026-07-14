require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');

const connectDB = require('./config/db');
const swaggerSpec = require('./config/swagger');
const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const userRoutes = require('./routes/userRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Fail fast on a missing/weak JWT config rather than silently signing tokens
// with an insecure or undefined secret.
const requiredSecrets = ['JWT_SECRET', 'JWT_REFRESH_SECRET'];
for (const key of requiredSecrets) {
  if (!process.env[key] || process.env[key].length < 32) {
    console.error(
      `Missing/weak ${key}. Set it in your .env to a random string of at least 32 characters.`
    );
    process.exit(1);
  }
}
if (process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET) {
  console.error('JWT_SECRET and JWT_REFRESH_SECRET must be different values.');
  process.exit(1);
}

connectDB();

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/users', userRoutes);

// Live API docs at /api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/', (req, res) => {
  res.json({ message: 'DeskFlow API is running. See /api-docs for documentation.' });
});

// 404 + centralized error handling (must be last)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`DeskFlow server running on port ${PORT}`));
