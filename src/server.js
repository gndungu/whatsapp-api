const express = require('express');
const routes = require('./routes');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path'); // ADD THIS
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

// const swaggerDocument = YAML.load('.swagger.yaml');
const swaggerDocument = YAML.load(path.join(__dirname, 'swagger.yaml'));

const app = express();
app.use(express.json({ limit: '50mb' }));

app.use('/api/whatsapp', routes);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/', (_, res) => res.json({ status: 'OK' }));

// app.listen(3000, () => {
//     console.log('REST API running on 3000');
// });

app.listen(PORT, HOST, () => {
  console.log(`REST API running on http://${HOST}:${PORT}`);
});
