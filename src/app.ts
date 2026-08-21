import express, { NextFunction, Request, Response } from 'express';
import produtoRoutes from './routes/produtoRoutes';

const app = express();
app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/produtos', produtoRoutes);
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(error.message);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

export default app;
