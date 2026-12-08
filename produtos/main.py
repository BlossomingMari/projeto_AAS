from flask import Flask, render_template

app = Flask(__name__)
produtos = [
    {"nome": "Sapatilhas", "preco": "49,90"},
    {"nome": "Botas", "preco": "79,90"},
]

@app.get("/produtos")
def listar_produtos():
    return {"produtos": produtos}

@app.get("/")
def pagina_inicial():
    return render_template("index.html", produtos=produtos)

@app.get("/produtos")
def listar_produtos():
    return jsonify(produtos)

@app.get("/produtos/<int:id>")
def ver_produto(id):
    for p in produtos:
        if p["id"] == id:
            return jsonify(p)
    return jsonify({"error": "Produto não encontrado"}), 404

@app.post("/produtos")
def adicionar_produto():
    dados = request.get_json()
    novo = {
        "id": max([p["id"] for p in produtos], default=0) + 1,
        "nome": dados["nome"],
        "preco": dados["preco"],
        "tamanhos": dados.get("tamanhos", []),
    }
    produtos.append(novo)
    return jsonify(novo), 201

if __name__ == "__main__":
    app.run(host="0.0.0.0")
    