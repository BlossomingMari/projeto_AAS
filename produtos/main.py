import os
from flask import Flask, render_template, jsonify, request
from pymongo import MongoClient

app = Flask(__name__)
uri = os.getenv("MONGO_URI", "mongodb://mongo:27017/")
cliente = MongoClient(uri, serverSelectionTimeoutMS=3000)
colecao = cliente["loja"]["produtos"]

def obter_produtos():
    return list(colecao.find({}, {"_id": 0, "nome": 1, "preco": 1, "imagem": 1}))

@app.get("/produtos")
def listar_produtos():
    return {"produtos": obter_produtos()}

@app.get("/")
def pagina_inicial():
    lista = obter_produtos()
    return render_template("produtos.html", produtos=lista, populares=lista[:4])

@app.get("/produtos/<int:id>")
def ver_produto(id):
    p = colecao.find_one({"id": id}, {"_id": 0})
    if p:
        return jsonify(p)
    return jsonify({"error": "Produto não encontrado"}), 404

@app.post("/produtos")
def adicionar_produto():
    dados = request.get_json()
    ultimo = colecao.find_one({"id": {"$exists": True}}, sort=[("id", -1)])
    novo = {
        "id": ultimo["id"] + 1 if ultimo else 1,
        "nome": dados["nome"],
        "preco": dados["preco"],
        "tamanhos": dados.get("tamanhos", []),
    }
    colecao.insert_one(novo.copy())
    return jsonify(novo), 201

if __name__ == "__main__":
    app.run(host="0.0.0.0")
