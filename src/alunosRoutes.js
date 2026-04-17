const express = require('express')
const router = express.Router()  
const { listarAlunos, buscarAluno, criarAluno, atualizarAluno, deleteAluno } = require('./alunos') // fazendo minha requisicao do componente alunos, pegando todas as funcoes;
const { autenticar } = require('./middlewares.js')
const db = require('./.env/pg')

router.get('/', async (req, res) => {
  try{
    const result = await db.query('SELECT * FROM alunos ORDER BY id ASC')
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).send('Erro ao buscar alunos')
  }
})

router.get('/:id', async(req, res) => {
  const {id} = req.params;
  try {
    const result = await db.query('SELECT * FROM alunos WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Aluno nao encontrado!' })
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(503).send("Erro no servidor");
  }
});

router.post('/', autenticar, (req, res) => {
  if (!req.body.nome) {
    return res.status(400).json({ error: 'O campo nome e obrigatorio.' })
  }

  const novoAluno = criarAluno(req.body.nome)
  return res.status(201).json(novoAluno)
})

router.put('/:id', autenticar, (req, res) => {
  const idAluno = Number(req.params.id)

  if (!req.body.nome) {
    return res.status(400).json({ error: 'o campo nome e obrigatorio.' })
  }

  const alunoAtualizado = atualizarAluno(idAluno, req.body.nome)

  if (!alunoAtualizado) {
    return res.status(404).json({ error: 'aluno nao encontrado!' })
  }

  return res.status(200).json(alunoAtualizado)
})
// DELETE
router.delete('/:id', autenticar, (req, res) => {
  const idAluno = Number(req.params.id)
  const alunoDeletado = deleteAluno(idAluno)

  if (!alunoDeletado) {
    return res.status(404).json({ error:'Aluno nao encontrado!' })
  }

  return res.status(200).send()
})

module.exports = router