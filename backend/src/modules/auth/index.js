const authRoutes = require('./routes/auth.routes');
const User = require('./models/User');

module.exports = {
  routes: authRoutes,
  User
};
