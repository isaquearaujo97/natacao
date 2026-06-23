const express = require("express");
const cors = require("cors");
const mysql = require("mysql2"); // aqui mysql
 
const app = express();  // aqui mysql
app.use(cors());
app.use(express.json());

const db = mysql. createConnection ({
    host: "localhost",
    user: "root",
    password: "",
    database: "natacao"
});
db.connect((erro) => {
    if(erro) {
        console.log("Erro ao conectar")  // aqui mysql
        console.log(erro);
        return;
    }
    console.log("conectado com sucesso");
});
 
app.get("/", (req, res) => {
    res.json({
        mensagem: "API funcionando"
    })
})
 
app.post("/alunos", (req,res) => {
    const {
        nome, idade, nivel, horario
    } = req.body
 
    if (!nome || !idade || !nivel || !horario) {
        return res.status(400).json({
            erro: "Preencha todos os campos."
        })
    }
 
        if (idade < 5) {
            return res.status(400).json({
                erro: "Aluno abaixo da idade permitida."
            })
        }
         // aqui mysql
        const verificaSQL = "SELECT * from alunos WHERE nome = ?";
        db.query(verificaSQL, [nome],
            (erro , resultado) => {
                if(erro) {
                    return res.status(500).json(erro);
                }
                if (resultado.length > 0 ) {
                    return res.status(400).jsom({
                        erro: "ja existe este nome cadastrado no banco"
                    })
                }
                const inserirSQL = `INSERT INTO alunos (nome , idade , nivel , horario) VALUES (?,?,?,?)` 
                db.query (inserirSQL, [nome, idade, nivel, horario], (erro, resultado) => {
                    if (erro) {
                        return res.status(500).json(erro);
                    }
                    res.status(201).json({
                        mensagem: "aluno cadastrado",
                        id: resultado.insertId
                    });
                });
            }); // aqui mysql
    });
 
    app.get("/alunos", (req,res) => {
        db.query(
            "SELECT * from alunos", (erro , resultado)=> {
                if (erro) {
                    return res.status(500).json(erro);
                }
                res.json(resultado);
            });
    });
 
    app.delete("/alunos/:id", (req,res) => {
        const id = req.params.id;
        db.query("DELETE from alunos WHERE id = ?", [id], (erro , resultado) => {
            if(erro) {
                return res.status(500).json(erro);
            } if (resultado.affectedrows === 0) {
                return res.status (404).json({
                    erro:"aluno nao encontrado"
                })
            }
            res.json ({
                mensagem : "aluno removido"
            });
        });
    });
 
    app.put("/alunos/:id", (req,res) => {
        const id = req.params.id

        db.query("SELECT ativo FROM alunos WHERE ID = ?", [id], (erro , resultado) => {
            if (erro) {
                return res.status(500).json(erro);
            }
            if (resultado.length === 0 ){
                return res.status(404).json({
                    erro: "aluno nao encontrado"
                });
            }
            const novoStatus =
            resultado[0].ativo ? 0 : 1;

            db.query("UPDATE alunos SET ativo = ? WHERE ID ID = ?", [novoStatus, id], (erro) => {
                if(erro) {
                    return res.status(500).json(erro);
                }
                res.json({
                    mesagem : "aluno atualizado"
                });
            });
        });
    });


    let tentativas = 0;

    app.post ("/admin", (req, res) => {
        const {senha} = req.body;
 
        //verifica se informou a senha
        if(!senha) {
            return res.status(400).json({
                erro: "informe a senha."
            })
        }

        //bloqueio
        if (tentativas >=3) {
            return res.status(403).json ({
                erro: "acesso bloqueado"
            })
        }
 
        if(senha === "admin123") {
            tentativas = 0;
            return res.json({autenticado: true});
        }tentativas++

        return res.status(401).json({
            erro: "Senha incorreta. "
           
        });
    });



    app.listen(3000, () => {
        console.log("Servidor rodando em: ")
        console.log("http://localhost:3000")
    });
 
 