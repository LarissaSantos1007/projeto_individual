import dotenv from 'dotenv';
import app from './app';

dotenv.config();
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`API de estoque executando na porta ${port}`));
