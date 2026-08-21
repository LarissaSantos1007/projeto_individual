const express = require('express');
const produtoRoutes = require('./routes/produtoRoutes');

const app = express();

app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/produtos', produtoRoutes);

app.use((error, req, res, next) => {
  console.error(error.message);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

module.exports = app;
