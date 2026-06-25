const express = require('express');
const multer = require('multer');
const { parseXls } = require('../services/xlsParser');
const { classificarFase } = require('../services/faseClassifier');
const { salvarPaciente } = require('../services/pacientesService');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/import', upload.single('arquivo'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ erro: 'Nenhum arquivo enviado. Use o campo "arquivo".' });
  }

  try {
    const { pacientes, colunasReconhecidas } = parseXls(req.file.buffer);

    const resultados = { total: pacientes.length, importados: 0, erros: [] };

    for (const { linhaCrua, dadosMapeados } of pacientes) {
      try {
        const dados = dadosMapeados ?? linhaCrua;
        const fase = await classificarFase(dados, linhaCrua, { colunasReconhecidas });
        await salvarPaciente(dados, fase);
        resultados.importados += 1;
      } catch (erroLinha) {
        resultados.erros.push({ linha: linhaCrua, motivo: erroLinha.message });
      }
    }

    return res.json(resultados);
  } catch (erro) {
    return res.status(500).json({ erro: erro.message });
  }
});

module.exports = router;
