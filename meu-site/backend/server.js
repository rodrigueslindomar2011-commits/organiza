const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// O site fica na pasta frontend, ao lado da pasta backend
const frontendDir = path.join(__dirname, '..', 'frontend');

app.use(express.static(frontendDir));

app.get('/', (req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Organiza rodando em http://localhost:${PORT}`);
});