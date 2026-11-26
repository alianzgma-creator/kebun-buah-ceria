
// DAFTAR BUAH
const fruits = [
    "🍎", "🍊", "🍓", "🍇", "🍌",
    "🍐", "🍉", "🍒", "🥝", "🍍"
];

const levelNames = [
    "Kebun Pemula 🌱",
    "Kebun Apel 🍎",
    "Kebun Jeruk 🍊",
    "Kebun Stroberi 🍓",
    "Kebun Semangka 🍉",
    "Kebun Ajaib 🌈"
];

// PENGATURAN GAME
const totalQuestions = 5;
const passingScore = 4;
const pointsPerAnswer = 10;

let level = 1;
let question = 1;
let score = 0;
let correctAnswers = 0;
let answer = 0;
let answered = false;
let gameFinished = false;

// MENGAMBIL ELEMEN HTML
const fruitArea = document.getElementById("fruit-area");
const answerArea = document.getElementById("answer-area");
const feedback = document.getElementById("feedback");
const scoreDisplay = document.getElementById("score");
const nextButton = document.getElementById("next-button");

// MEMUAT PROGRES PEMAIN
function loadProgress() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("kebunBuahProgress")
        );

        if (
            saved &&
            Number.isInteger(saved.level) &&
            saved.level >= 1 &&
            Number.isInteger(saved.stars) &&
            saved.stars >= 0
        ) {
            level = saved.level;
            return saved;
        }
    } catch (error) {
        console.log("Progres baru dimulai.");
    }

    return { level: 1, stars: 0 };
}

let progress = loadProgress();

// MENYIMPAN PROGRES
function saveProgress() {
    progress.level = level;

    localStorage.setItem(
        "kebunBuahProgress",
        JSON.stringify(progress)
    );
}

// MEMBUAT ANGKA ACAK
function randomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// NAMA LEVEL
function getLevelName() {
    return levelNames[(level - 1) % levelNames.length];
}

// MEMPERBARUI TAMPILAN LEVEL
function updateLevelDisplay() {
    document.getElementById("level-name").textContent =
        getLevelName();

    document.getElementById("level-number").textContent =
        "Level " + level;

    document.getElementById("question-progress").textContent =
        "Soal " + question + " dari " + totalQuestions;

    document.getElementById("progress-fill").style.width =
        (question / totalQuestions * 100) + "%";
}

// MEMBUAT PILIHAN JAWABAN
function generateAnswers(correctAnswer) {
    const choices = new Set([correctAnswer]);

    while (choices.size < 3) {
        const offset = randomNumber(
            1,
            Math.max(3, Math.floor(correctAnswer / 3))
        );

        const alternative = correctAnswer +
            (Math.random() < 0.5 ? offset : -offset);

        if (alternative > 0 && alternative !== correctAnswer) {
            choices.add(alternative);
        }
    }

    return [...choices].sort(() => Math.random() - 0.5);
}

// MEMUAT SOAL
function loadQuestion() {
    answered = false;

    nextButton.hidden = true;
    fruitArea.innerHTML = "";
    answerArea.innerHTML = "";

    feedback.textContent =
        "Yuk, hitung buahnya dengan teliti! 🌼";

    updateLevelDisplay();

    const maxFruit = 10 + (level - 1) * 5;

    answer = randomNumber(1, maxFruit);

    const selectedFruit = fruits[
        randomNumber(0, fruits.length - 1)
    ];

    for (let i = 0; i < answer; i++) {
        const fruit = document.createElement("span");

        fruit.className = "fruit-item";
        fruit.textContent = selectedFruit;

        fruitArea.appendChild(fruit);
    }

    const choices = generateAnswers(answer);

    choices.forEach(number => {
        const button = document.createElement("button");

        button.className = "answer-button";
        button.textContent = number;

        button.addEventListener("click", () => {
            checkAnswer(number, button);
        });

        answerArea.appendChild(button);
    });
}

// MEMERIKSA JAWABAN
function checkAnswer(selected, button) {
    if (answered) return;

    if (selected === answer) {
        answered = true;

        correctAnswers++;
        score += pointsPerAnswer;

        scoreDisplay.textContent = score;

        button.classList.add("correct");

        feedback.textContent =
            "🎉 Hebat! Jawaban kamu benar!";

        disableAnswers();

        nextButton.hidden = false;

        nextButton.textContent =
            question === totalQuestions
                ? "Lihat Hasil 🏆"
                : "Soal Berikutnya ➜";

    } else {
        button.classList.add("wrong");
        button.disabled = true;

        feedback.textContent =
            "Belum tepat! Tidak apa-apa, coba pilihan lainnya ya! 💚";
    }
}

// MENONAKTIFKAN PILIHAN JAWABAN
function disableAnswers() {
    document.querySelectorAll(".answer-button").forEach(button => {
        button.disabled = true;
    });
}

// MENAMPILKAN HASIL LEVEL
function showResult() {
    gameFinished = true;

    document.getElementById("play-area").hidden = true;
    document.getElementById("result-area").hidden = false;

    const won = correctAnswers >= passingScore;

    const title = document.getElementById("result-title");
    const message = document.getElementById("result-message");
    const decoration = document.getElementById("result-decoration");
    const star = document.getElementById("result-star");
    const reward = document.getElementById("reward-message");
    const resultButton = document.getElementById("result-button");

    document.getElementById("final-score").textContent =
        "Skor: " + score + " / 50";

    if (won) {
        title.textContent = "Yeay! Kamu Menang! 🎉";

        message.textContent =
            "Kamu berhasil menyelesaikan tantangan kebun buah!";

        decoration.textContent = "🏆🎊🌈";
        star.textContent = "⭐⭐⭐";

        progress.stars++;
        progress.level = level + 1;

        saveProgress();

        reward.innerHTML =
            "🏅 Medali kebun berhasil didapatkan!<br>" +
            "⭐ Total bintang: " + progress.stars +
            "<br>🔓 Level " + (level + 1) + " terbuka!";

        resultButton.textContent = "Lanjut Level ➜";
        resultButton.onclick = nextLevel;

    } else {
        title.textContent = "Ayo Coba Lagi! 🌻";

        message.textContent =
            "Kamu sudah berusaha dengan hebat! Jangan menyerah ya.";

        decoration.textContent = "🌷💚🌼";
        star.textContent = "⭐";

        reward.textContent =
            "Kamu benar menjawab " + correctAnswers +
            " dari 5 soal. Butuh 4 jawaban benar untuk membuka level berikutnya.";

        resultButton.textContent = "Ulangi Level 🔄";
        resultButton.onclick = retryLevel;
    }
}

// PINDAH KE LEVEL BERIKUTNYA
function nextLevel() {
    level++;
    startLevel();
}

// MENGULANGI LEVEL
function retryLevel() {
    startLevel();
}

// MEMULAI LEVEL
function startLevel() {
    question = 1;
    score = 0;
    correctAnswers = 0;
    answered = false;
    gameFinished = false;

    scoreDisplay.textContent = score;

    document.getElementById("play-area").hidden = false;
    document.getElementById("result-area").hidden = true;

    loadQuestion();
}

// KEMBALI KE DASHBOARD
function goToDashboard() {
    window.location.href = "/dashboard";
}

// TOMBOL SOAL BERIKUTNYA
nextButton.addEventListener("click", () => {
    if (gameFinished) return;

    if (question < totalQuestions) {
        question++;
        loadQuestion();
    } else {
        showResult();
    }
});

// MENYIMPAN DAN MEMULAI GAME
saveProgress();
startLevel();
