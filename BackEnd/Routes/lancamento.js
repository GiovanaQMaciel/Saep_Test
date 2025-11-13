const express = require("express");
const db = require("../config/database");
const router = express.Router();

// Middleware de verificação de sessão (opcional)
function verificarSessao(req, res, next) {
  if (!req.session || !req.session.usuario) {
    return res.status(401).json({ erro: "Não autorizado" });
  }
  next();
}

// Buscar todos os alunos (SEM proteção se necessário)
router.get("/alunos", (req, res) => {
  db.query("SELECT ID_Aluno, Nome FROM Aluno ORDER BY Nome", (err, results) => {
    if (err) {
      console.error("Erro ao buscar alunos:", err);
      return res.status(500).json({ erro: "Erro ao buscar alunos" });
    }
    res.json(results);
  });
});

// Buscar todos os professores
router.get("/professores", (req, res) => {
  db.query("SELECT ID_Professor, Nome FROM Professor ORDER BY Nome", (err, results) => {
    if (err) {
      console.error("Erro ao buscar professores:", err);
      return res.status(500).json({ erro: "Erro ao buscar professores" });
    }
    res.json(results);
  });
});

// Buscar todas as disciplinas
router.get("/disciplinas", (req, res) => {
  db.query("SELECT ID_Disciplina, Nome_Disciplina FROM Disciplina ORDER BY Nome_Disciplina", (err, results) => {
    if (err) {
      console.error("Erro ao buscar disciplinas:", err);
      return res.status(500).json({ erro: "Erro ao buscar disciplinas" });
    }
    res.json(results);
  });
});

// Buscar lançamentos de notas
router.get("/notas", (req, res) => {
  const query = `
    SELECT 
      ln.ID_Lancamento,
      a.Nome AS Nome_Aluno,
      p.Nome AS Nome_Professor,
      d.Nome_Disciplina,
      ln.Nota_Final,
      ln.Data_Lancamento
    FROM Lancamento_Nota ln
    JOIN Aluno a ON ln.ID_Aluno = a.ID_Aluno
    JOIN Professor p ON ln.ID_Professor = p.ID_Professor
    JOIN Disciplina d ON ln.ID_Disciplina = d.ID_Disciplina
    ORDER BY a.Nome ASC;
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Erro ao buscar notas:", err);
      return res.status(500).json({ erro: "Erro ao buscar notas" });
    }
    res.json(results);
  });
});

// Inserir nova nota
router.post("/notas", (req, res) => {
  const { ID_Aluno, ID_Professor, ID_Disciplina, Nota_Final, Data_Lancamento } = req.body;

  if (!ID_Aluno || !ID_Professor || !ID_Disciplina || !Nota_Final || !Data_Lancamento) {
    return res.status(400).json({ erro: "Todos os campos são obrigatórios." });
  }

  const query = `
    INSERT INTO Lancamento_Nota (ID_Aluno, ID_Professor, ID_Disciplina, Nota_Final, Data_Lancamento)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    query,
    [ID_Aluno, ID_Professor, ID_Disciplina, Nota_Final, Data_Lancamento],
    (err, result) => {
      if (err) {
        console.error("Erro ao registrar nota:", err);
        return res.status(500).json({ erro: "Erro ao registrar nota" });
      }
      res.status(201).json({ mensagem: "Nota lançada com sucesso!" });
    }
  );
});

module.exports = router;
