const productRoutes = require('./routes/products.routes');
const Product = require('./models/Product');

module.exports = {
  routes: productRoutes,
  Product
};
