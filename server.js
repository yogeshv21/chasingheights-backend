import 'dotenv/config';
import http from 'http';
import app from './src/app.js';
import connectDB from './src/config/db.js';

const PORT = process.env.PORT || 3300;
const server = http.createServer(app);

// Connect to MongoDB
connectDB();

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
