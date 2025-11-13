
const express = require("express");
const db = require("../config/database");
const router = express.Router();

router.post("/login", (req, res) => {
  const { CPF, Senha_Hash } = req.body;

  console.log("Tentativa de login:", { CPF }); // Debug

  if (!CPF || !Senha_Hash) {
    return res.status(400).json({ erro: "CPF e Senha são obrigatórios" });
  }

  db.query("SELECT * FROM professor WHERE CPF = ?", [CPF], (err, results) => {
    if (err) {
      console.error("Erro no banco:", err);
      return res.status(500).json({ erro: "Erro ao consultar o banco de dados" });
    }

    if (results.length === 0) {
      console.log("CPF não encontrado:", CPF);
      return res.status(401).json({ erro: "CPF inválido! Tente novamente." });
    }

    const professor = results[0];
    console.log("Professor encontrado:", professor.Nome);

    if (Senha_Hash !== professor.Senha_Hash) {
      console.log("Senha incorreta");
      return res.status(401).json({ erro: "Senha inválida! Tente novamente." });
    }

    // Salva dados na sessão
    req.session.professor = {
      id: professor.ID_Professor || professor.id_professor,
      Nome: professor.Nome || professor.nome,
      CPF: professor.CPF || professor.cpf
    };

    console.log("Sessão criada:", req.session.professor); // Debug

    // IMPORTANTE: Salvar sessão explicitamente
    req.session.save((err) => {
      if (err) {
        console.error("Erro ao salvar sessão:", err);
        return res.status(500).json({ erro: "Erro ao criar sessão" });
      }
      
      console.log("Sessão salva com sucesso!");
      return res.status(200).json({ 
        mensagem: "Login bem-sucedido!",
        nome: req.session.professor.Nome
      });
    });
  });
});

router.get("/sessao", (req, res) => {
  console.log("Verificando sessão:", req.session); // Debug

  if (!req.session || !req.session.professor) {
    return res.status(401).json({ erro: "Sessão expirada ou não existe" });
  }

  return res.json({
    Nome: req.session.professor.Nome,
    CPF: req.session.professor.CPF
  });
});

router.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Erro ao destruir sessão:", err);
    }
    res.redirect("/login.html");
  });
});

module.exports = router;