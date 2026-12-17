import os, requests
from flask import Flask, request, jsonify, render_template
from pymongo import MongoClient
from bson.objectid import ObjectId
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
db = MongoClient(os.getenv("MONGO_URI", "mongodb://mongo:27017/"))["loja_sapatilhas"]
users = db["utilizadores"]

# Páginas HTML
@app.route("/")
def index(): return render_template("login.html")

@app.route("/registo")
def registo(): return render_template("register.html")

@app.route("/perfil")
def perfil(): return render_template("perfil.html")

# 1. Registo, Login e Perfil
@app.route("/api/register", methods=["POST"])
def api_register():
    d = request.get_json()
    if users.find_one({"$or": [{"email": d["email"]}, {"nome": d["nome"]}]}):
        return jsonify({"erro": "Email ou nome já existe"}), 400
    res = users.insert_one({
        "nome": d["nome"],
        "email": d["email"],
        "password": generate_password_hash(d["password"]),
        "morada": d.get("morada", "")
    })
    return jsonify({"id": str(res.inserted_id)}), 201

@app.route("/api/login", methods=["POST"])
def api_login():
    d = request.get_json()
    u = users.find_one({"$or": [{"email": d["login"]}, {"nome": d["login"]}]})
    if not u or not check_password_hash(u["password"], d["password"]):
        return jsonify({"erro": "Credenciais inválidas"}), 401
    return jsonify({"user_id": str(u["_id"]), "nome": u["nome"]})

@app.route("/api/users/<uid>", methods=["GET", "PUT", "DELETE"])
def api_user(uid):
    if request.method == "GET":
        u = users.find_one({"_id": ObjectId(uid)}, {"password": 0})
        if not u: return jsonify({"erro": "Não encontrado"}), 404
        u["_id"] = str(u["_id"])
        return jsonify(u)
    if request.method == "PUT":
        data = {k: v for k, v in request.get_json().items() if v}
        if "password" in data:
            data["password"] = generate_password_hash(data["password"])
        users.update_one({"_id": ObjectId(uid)}, {"$set": data})
        return jsonify({"ok": True})
    if request.method == "DELETE":
        users.delete_one({"_id": ObjectId(uid)})
        return jsonify({"ok": True})


@app.route("/api/users/<uid>/resumo")
def api_resumo(uid):
    enc, pag = [], []
    try: enc = requests.get(f"http://api-encomendas:5000/api/encomendas/user/{uid}", timeout=2).json()
    except: pass
    try: pag = requests.get(f"http://api-pagamentos:5000/api/pagamentos/user/{uid}", timeout=2).json()
    except: pass
    return jsonify({"encomendas": enc, "pagamentos": pag})

@app.route("/api/users/<uid>/pagar", methods=["POST"])
def api_pagar(uid):
    try:
        r = requests.post("http://api-pagamentos:5000/api/pagamentos", json={"user_id": uid, **request.get_json()}, timeout=3)
        return jsonify(r.json()), r.status_code
    except:
        return jsonify({"erro": "Serviço de pagamentos offline"}), 503

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
