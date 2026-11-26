
from flask import Flask, render_template, request, redirect, url_for, session

app = Flask(__name__)
app.secret_key = "kebun_buah_ceria_rahasia"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/dashboard", methods=["GET", "POST"])
def dashboard():
    if request.method == "POST":
        nama = request.form.get("nama", "").strip()

        if not nama:
            return redirect(url_for("index"))

        session["nama"] = nama

    if "nama" not in session:
        return redirect(url_for("index"))

    return render_template("dashboard.html", nama=session["nama"])

@app.route("/game")
def game():
    if "nama" not in session:
        return redirect(url_for("index"))

    return render_template("game.html", nama=session["nama"])

if __name__ == "__main__":
    app.run(debug=True)
