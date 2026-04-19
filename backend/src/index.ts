import express from 'express';
import cors from 'cors';
import { mkdirSync } from 'fs';
import workflowRoutes from './routes/workflows.js';

const app = express();
const PORT = process.env.PORT || 3001;

mkdirSync('./data', { recursive: true });

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/workflows', workflowRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
