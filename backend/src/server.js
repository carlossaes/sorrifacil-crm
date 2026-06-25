const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const importRoute = require('./routes/importRoute');
const pacientesRoute = require('./routes/pacientesRoute');
const cadastrosRoute = require('./routes/cadastrosRoute');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', importRoute);
app.use('/api', pacientesRoute);
app.use('/api', cadastrosRoute);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(env.port, () => {
  console.log(`Servidor rodando em http://localhost:${env.port}`);
});
