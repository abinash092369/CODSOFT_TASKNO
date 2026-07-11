const orderRoutes = require('./routes/orders.routes');
const Order = require('./models/Order');

module.exports = {
  routes: orderRoutes,
  Order
};
