from flask import Flask, render_template, request, redirect, url_for
app = Flask(__name__)

@app.route("/")
@app.route("/pagamentos", methods=["GET", "POST"])
def pagamentos():
    if request.method == "POST":
        # verififca se os campos estão preenchidos, não se o snúmeros são váçlidoa, podemos inventar os números todos
        campos = ["numero", "titular", "validade", "cvv"]
        if not all(request.form.get(c,"").strip() for c in campos):
            return redirect(url_for("pagamentos"))
        # aqui validas e guardas o pagamento
        return redirect(url_for("confirmacao"))
    return render_template("pagamentos.html")

@app.route("/confirmacao")
def confirmacao():
    return render_template("confirmacao.html")

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
