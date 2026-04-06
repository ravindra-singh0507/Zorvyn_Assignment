require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════════════════╗
  ║  Finance Dashboard API Server                           ║
  ║  ────────────────────────────────────────────────────    ║
  ║  Status:   Running                                      ║
  ║  Port:     ${String(PORT).padEnd(44)}║
  ║  API Docs: http://localhost:${PORT}/api-docs${' '.repeat(Math.max(0, 25 - String(PORT).length))}║
  ║  Health:   http://localhost:${PORT}/health${' '.repeat(Math.max(0, 26 - String(PORT).length))}║
  ║  Env:      ${(process.env.NODE_ENV || 'development').padEnd(44)}║
  ╚══════════════════════════════════════════════════════════╝
  `);
});
