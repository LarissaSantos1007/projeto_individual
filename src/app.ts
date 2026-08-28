import express from 'express';
import cors from 'cors';
import produtoRoutes from './routes/produtoRoutes';
import categoriaRoutes from './routes/categoriaRoutes';
import movimentacaoRoutes from './routes/movimentacaoRoutes';
import vendaRoutes from './routes/vendaRoutes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/produtos', produtoRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/movimentacoes', movimentacaoRoutes);
app.use('/api/vendas', vendaRoutes);

export default app;