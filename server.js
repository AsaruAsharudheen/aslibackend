require('dotenv').config(); // ✅ Load .env first

const express = require('express');
const cors = require('cors');
const path = require('path');

require('./db'); // ✅ Connect to MongoDB

const { requestInfo } = require('./middlewares');
const routes = require('./Routes');

const App = express();

// Middleware
App.use(cors());
App.use(express.static('public'));
App.use(requestInfo);
App.use(express.json());

// Routes
App.use('/api', routes);

const PORT = 9999;

App.listen(PORT, () => {
  console.log(`✅ App is running successfully on port ${PORT}`);
});
