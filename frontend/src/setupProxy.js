// CRA 5 không còn đọc trường "proxy" trong package.json.
// Cần file src/setupProxy.js để chuyển tiếp /api/* sang backend Spring Boot.
// Chỉ proxy đúng prefix /api để không chặn các static asset của CRA.
const { createProxyMiddleware } = require('http-proxy-middleware');

const BACKEND = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8085';

module.exports = function (app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: BACKEND,
      changeOrigin: true,
      pathRewrite: (path) => path,
      logLevel: 'warn',
    })
  );
};
