import os
from flask import Flask, render_template
from pymongo import MongoClient

app = Flask(__name__)
uri = os.getenv("MONGO_URI", "mongodb://mongo:27017/")
client = MongoClient(uri, serverSelectionTimeoutMS=3000)
colecao = cliente["loja"]["produtos"]

def obter_produtos():
    return [d["nome"] for d in colecao.find({}, {"_id": 0, "nome": 1})]

@app.get("/produtos")
def listar_produtos():
    return obter_produtos()

@app.get("/")
def pagina_inicial():
    return render_template("index.html", produtos=obter_produtos())

if __name__ == "__main__":
    app.run(host="0.0.0.0")

    
    
    