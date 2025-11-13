
const express = require("express");
const db = require("../config/database");
const router = express.Router();

// Middleware de autenticação
function verificarAutenticacao(req, res, next) {
  if (!req.session.professor) {
    return res.status(401).json({ mensagem: "Não autorizado" });
  }
  next();
}

// Listar todas as disciplinas
router.get("/", verificarAutenticacao, (req, res) => {
    db.query("SELECT * FROM Disciplina ORDER BY Nome_Disciplina", (err, results) => {
        if (err) {
            console.error("Erro ao consultar disciplinas:", err);
            return res.status(500).json({ erro: "Erro ao consultar disciplinas" });
        }

        if (!results || results.length === 0) {
            return res.status(404).json({ erro: "Não foi encontrada nenhuma disciplina no registro" });
        }

        // Mapear para o formato esperado pelo frontend (minúsculo)
        const disciplinas = results.map(d => ({
            id_disciplina: d.ID_Disciplina,
            nome_disciplina: d.Nome_Disciplina,
            carga_horaria: d.Carga_Horaria
        }));

        return res.json(disciplinas);
    });
});

// Buscar disciplinas por termo
router.get("/buscar", verificarAutenticacao, (req, res) => {
    const termo = req.query.termo;
    if (!termo) {
        return res.status(400).json({ erro: "Parâmetro de busca é obrigatório" });
    }

    const termoBusca = `%${termo}%`;
    db.query(
        "SELECT * FROM Disciplina WHERE Nome_Disciplina LIKE ? ORDER BY Nome_Disciplina",
        [termoBusca],
        (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ erro: "Erro ao consultar o banco de dados" });
            }

            if (!results || results.length === 0) {
                return res.status(404).json({ erro: "Nenhuma disciplina encontrada para o termo informado." });
            }

            // Mapear para o formato esperado pelo frontend
            const disciplinas = results.map(d => ({
                id_disciplina: d.ID_Disciplina,
                nome_disciplina: d.Nome_Disciplina,
                carga_horaria: d.Carga_Horaria
            }));

            return res.json(disciplinas);
        }
    );
});

// Criar nova disciplina
router.post("/", verificarAutenticacao, (req, res) => {
    const { nome_disciplina, carga_horaria } = req.body;

    if (!nome_disciplina) return res.status(400).json({ erro: "Preencha o campo nome_disciplina" });
    if (!carga_horaria) return res.status(400).json({ erro: "Preencha o campo carga_horaria" });

    const query = "INSERT INTO Disciplina (Nome_Disciplina, Carga_Horaria) VALUES (?, ?)";
    db.query(query, [nome_disciplina, carga_horaria], (err, result) => {
        if (err) {
            console.error("Erro ao inserir disciplina:", err);
            return res.status(500).json({ erro: "Erro ao salvar disciplina" });
        }
        return res.status(201).json({ 
            mensagem: "Disciplina inserida com sucesso", 
            id_disciplina: result.insertId 
        });
    });
});

// Atualizar disciplina
router.put("/:id", verificarAutenticacao, (req, res) => {
  const id = parseInt(req.params.id);
  const { nome_disciplina, carga_horaria } = req.body;

  if (!nome_disciplina) return res.status(400).json({ erro: "Preencha o campo nome_disciplina" });
  if (!carga_horaria) return res.status(400).json({ erro: "Preencha o campo carga_horaria" });

  const query = "UPDATE Disciplina SET Nome_Disciplina = ?, Carga_Horaria = ? WHERE ID_Disciplina = ?";

  db.query(query, [nome_disciplina, carga_horaria, id], (err, result) => {
    if (err) {
      console.error("Erro ao atualizar disciplina:", err);
      return res.status(500).json({ erro: "Erro ao atualizar disciplina" });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ erro: "Disciplina não encontrada" });
    }
    
    return res.status(200).json({ mensagem: "Disciplina atualizada com sucesso" });
  });
});

// Deletar disciplina
router.delete("/:id_disciplina", verificarAutenticacao, (req, res) => {
    const id_disciplina = parseInt(req.params.id_disciplina);

    db.query("DELETE FROM Disciplina WHERE ID_Disciplina = ?", [id_disciplina], (err, result) => {
        if (err) {
            console.error("Erro ao deletar disciplina:", err);
            return res.status(500).json({ erro: "Erro ao deletar disciplina" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ erro: "Nenhuma disciplina encontrada para o id informado." });
        }

        return res.json({ mensagem: "Disciplina deletada com sucesso" });
    });
});

module.exports = router;