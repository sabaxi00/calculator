/*====================================================
    FLASH CALC
    Scientific Calculator
    Part 1 - Initialization
====================================================*/

// ============================
// DOM Elements
// ============================

const expressionInput = document.getElementById("expression");
const resultDisplay = document.getElementById("result");

const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistory");

const themeToggle = document.getElementById("themeToggle");
const degRadBtn = document.getElementById("degRad");

const buttons = document.querySelectorAll(".buttons button");

// ============================
// Calculator State
// ============================

let expression = "";
let result = "";

let degreeMode = true;

let lastAnswer = 0;

// ============================
// History
// ============================

let history = JSON.parse(
    localStorage.getItem("flashCalcHistory")
) || [];

// ============================
// Theme
// ============================

const savedTheme = localStorage.getItem("flashCalcTheme");

if (savedTheme === "light") {
    document.body.classList.add("light");
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
}

// ============================
// Display Helpers
// ============================

function updateDisplay() {
    expressionInput.value = expression;
    resultDisplay.textContent = result === "" ? "0" : result;
}

function clearCalculator() {
    expression = "";
    result = "";
    updateDisplay();
}

function deleteCharacter() {
    expression = expression.slice(0, -1);
    updateDisplay();
}

function append(value) {
    expression += value;
    updateDisplay();
}

function degToRad(value) {
    return value * Math.PI / 180;
}

function sin(value) {
    return Math.sin(degreeMode ? degToRad(value) : value);
}

function cos(value) {
    return Math.cos(degreeMode ? degToRad(value) : value);
}

function tan(value) {
    return Math.tan(degreeMode ? degToRad(value) : value);
}

function log10(value) {
    return Math.log10(value);
}

function ln(value) {
    return Math.log(value);
}

function factorial(value) {
    value = Number(value);
    if (!Number.isInteger(value) || value < 0) {
        throw new Error("Invalid factorial");
    }
    let result = 1;
    for (let i = 1; i <= value; i++) {
        result *= i;
    }
    return result;
}

function formatExpression(exp) {
    return exp
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/−/g, "-")
        .replace(/π/g, "Math.PI")
        .replace(/Ans/g, `(${lastAnswer})`)
        .replace(/EXP/g, "E")
        .replace(/√/g, "sqrt(")
        .replace(/x²/g, "**2")
        .replace(/xʸ/g, "**")
        .replace(/ Math\.E/g, "Math.E")
        .replace(/\bE\b/g, "E")
        .replace(/([0-9.]+)%/g, "($1/100)");
}

function evaluateExpression() {
    if (!expression) {
        return;
    }

    try {
        const formatted = formatExpression(expression);
        const value = new Function("return " + formatted)();

        if (typeof value !== "number" || !isFinite(value)) {
            throw new Error("Invalid result");
        }

        result = Number(value.toPrecision(12));
        lastAnswer = result;
        saveHistory(expression, result);
    } catch (error) {
        result = "Error";
    }

    updateDisplay();
}

// ============================
// Theme Toggle
// ============================

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light");

    if (document.body.classList.contains("light")) {
        localStorage.setItem("flashCalcTheme", "light");
        themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
        localStorage.setItem("flashCalcTheme", "dark");
        themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }
});

// ============================
// DEG / RAD Toggle
// ============================
degRadBtn.addEventListener("click", () => {
    degreeMode = !degreeMode;
    degRadBtn.textContent = degreeMode ? "DEG" : "RAD";
});

// ============================
// Button Handling
// ============================

buttons.forEach(button => {
    button.addEventListener("click", () => {
        const value = button.textContent.trim();

        if (value === "AC") {
            clearCalculator();
            return;
        }

        if (value === "DEL" || value === "⌫") {
            deleteCharacter();
            return;
        }

        if (value === "=") {
            evaluateExpression();
            return;
        }

        if (value === "1/x") {
            if (expression) {
                expression = `1/(${expression})`;
                updateDisplay();
            }
            return;
        }

        if (value === "Ans") {
            append("Ans");
            return;
        }

        if (value === "EXP") {
            append("E");
            return;
        }

        if (value === "π") {
            append("π");
            return;
        }

        if (value === "e") {
            append("Math.E");
            return;
        }

        if (value === "±") {
            if (!expression || /[+\-*/%(]$/.test(expression)) {
                append("-");
            } else {
                expression = `-(${expression})`;
                updateDisplay();
            }
            return;
        }

        if (["sin", "cos", "tan", "log", "ln"].includes(value)) {
            append(`${value}(`);
            return;
        }

        if (value === "√") {
            append("√");
            return;
        }

        append(value);
    });
});

// ============================
// Render History
// ============================

function renderHistory() {
    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.innerHTML = '<p class="empty-history">No calculations yet</p>';
        return;
    }

    history.slice().reverse().forEach(item => {
        const div = document.createElement("div");
        div.className = "history-item";
        div.innerHTML = `
            <div class="expression">${item.expression}</div>
            <div class="answer">= ${item.answer}</div>
        `;

        div.addEventListener("click", () => {
            expression = item.expression;
            result = item.answer;
            updateDisplay();
        });

        historyList.appendChild(div);
    });
}

function saveHistory(exp, ans) {
    history.push({ expression: exp, answer: ans });

    if (history.length > 50) {
        history.shift();
    }

    localStorage.setItem("flashCalcHistory", JSON.stringify(history));
    renderHistory();
}

clearHistoryBtn.addEventListener("click", () => {
    history = [];
    localStorage.removeItem("flashCalcHistory");
    renderHistory();
});

// ============================
// Initial Load
// ============================

renderHistory();
updateDisplay();