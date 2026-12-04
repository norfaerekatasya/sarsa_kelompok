const $ = (selector) => document.querySelector(selector);

// Mobile navigation
$("#menuToggle").addEventListener("click", () => $("#mainNav").classList.toggle("open"));
document.querySelectorAll("#mainNav a").forEach(link => link.addEventListener("click", () => $("#mainNav").classList.remove("open")));

// Manual SARSA Q-value calculator
$("#calculateBtn").addEventListener("click", () => {
  const q = Number($("#qCurrent").value);
  const alpha = Number($("#alpha").value);
  const reward = Number($("#reward").value);
  const gamma = Number($("#gamma").value);
  const nextQ = Number($("#qNext").value);
  const values = [q, alpha, reward, gamma, nextQ];
  if (values.some(value => !Number.isFinite(value)) || alpha < 0 || alpha > 1 || gamma < 0 || gamma > 1) {
    $("#calculationResult").innerHTML = "Please enter valid numbers. <small>Learning rate and discount factor must be between 0 and 1.</small>";
    return;
  }
  const result = q + alpha * (reward + gamma * nextQ - q);
  const pretty = Number(result.toFixed(6)).toString();
  const formula = `${q} + ${alpha} × [${reward} + (${gamma} × ${nextQ}) − ${q}]`;
  $("#calculationResult").innerHTML = `New Q-value: <strong>${pretty}</strong><small>${formula}</small>`;
});

// Grid World manual robot navigation
const rows = 4;
const cols = 5;
const start = [0, 0];
const goal = [3, 4];
const obstacles = new Set(["1,1", "1,3", "2,3"]);
const directions = {
  up: [-1, 0, "Up"],
  down: [1, 0, "Down"],
  left: [0, -1, "Left"],
  right: [0, 1, "Right"]
};
let position = [...start];
let steps = 0;
let history = [];
let finished = false;

function renderGrid() {
  const grid = $("#worldGrid");
  grid.innerHTML = "";
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const key = `${r},${c}`;
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.setAttribute("role", "gridcell");
      if (obstacles.has(key)) {
        cell.classList.add("obstacle");
        cell.textContent = "X";
        cell.setAttribute("aria-label", `Obstacle at ${key}`);
      } else if (r === goal[0] && c === goal[1]) {
        cell.classList.add("goal");
        cell.textContent = "✦";
        cell.setAttribute("aria-label", "Goal");
      } else {
        cell.textContent = "·";
      }
      if (r === position[0] && c === position[1]) {
        cell.className = "cell robot";
        cell.textContent = "🤖";
        cell.setAttribute("aria-label", "Robot");
      }
      grid.appendChild(cell);
    }
  }
  $("#positionValue").textContent = `(${position[0]}, ${position[1]})`;
  $("#stepsValue").textContent = steps;
  $("#statusValue").textContent = finished ? "Goal reached!" : "In progress";
  $("#historyList").innerHTML = history.length
    ? history.map(item => `<li>${item}</li>`).join("")
    : "<li>Waiting for the first move...</li>";
}

function moveRobot(direction) {
  if (finished) {
    $("#feedback").textContent = "The goal has been reached. Reset the simulation to try again.";
    return;
  }
  const [dr, dc, label] = directions[direction];
  const next = [position[0] + dr, position[1] + dc];
  const key = next.join(",");
  steps++;
  if (next[0] < 0 || next[0] >= rows || next[1] < 0 || next[1] >= cols || obstacles.has(key)) {
    $("#rewardValue").textContent = "−5";
    $("#feedback").textContent = `${label}: collision with a wall or obstacle. The robot stays in the same cell. Reward: −5.`;
    history.push(`${label} → collision (−5)`);
  } else {
    position = next;
    const reachedGoal = position[0] === goal[0] && position[1] === goal[1];
    const reward = reachedGoal ? 10 : -1;
    $("#rewardValue").textContent = reachedGoal ? "+10" : "−1";
    $("#feedback").textContent = reachedGoal
      ? "Amazing! The robot reached the goal. Episode completed! Reward: +10."
      : `${label}: moved to (${position[0]}, ${position[1]}). Step reward: −1.`;
    history.push(`${label} → (${position[0]}, ${position[1]}) (${reward > 0 ? "+10" : "−1"})`);
    if (reachedGoal) finished = true;
  }
  renderGrid();
}

document.querySelectorAll("[data-move]").forEach(button => {
  button.addEventListener("click", () => moveRobot(button.dataset.move));
});
document.addEventListener("keydown", event => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key) && !event.target.matches("input, textarea")) {
    event.preventDefault();
    const map = {ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right"};
    moveRobot(map[event.key]);
  }
});
$("#resetBtn").addEventListener("click", () => {
  position = [...start];
  steps = 0;
  history = [];
  finished = false;
  $("#rewardValue").textContent = "—";
  $("#feedback").textContent = "The robot is ready. Choose its first action!";
  renderGrid();
});
renderGrid();

// Three-question concept quiz
const questions = [
  {question: "What does the second “S” in SARSA represent?", options: ["State", "Reward", "Action"], answer: 2, explanation: "SARSA stands for State–Action–Reward–State–Action."},
  {question: "Which value is given when the robot reaches the goal?", options: ["−5", "−1", "+10"], answer: 2, explanation: "The case study gives a +10 reward when the robot reaches the goal."},
  {question: "Which next action value is used in the SARSA update?", options: ["The action selected by the current policy", "Always the maximum possible Q-value", "A random value"], answer: 0, explanation: "SARSA is on-policy: it uses the next action actually selected by its current policy."}
];
let questionIndex = 0;
let answered = false;

function renderQuestion() {
  const item = questions[questionIndex];
  answered = false;
  $("#quizCount").textContent = `QUESTION ${questionIndex + 1} / ${questions.length}`;
  $("#questionText").textContent = item.question;
  $("#quizFeedback").textContent = "";
  $("#nextQuestion").disabled = true;
  $("#nextQuestion").textContent = questionIndex === questions.length - 1 ? "Finish quiz ✓" : "Next question →";
  $("#quizOptions").innerHTML = item.options.map((option, index) =>
    `<button class="quiz-option" data-answer="${index}">${option}</button>`
  ).join("");
  document.querySelectorAll(".quiz-option").forEach(button => {
    button.addEventListener("click", () => {
      if (answered) return;
      answered = true;
      const selected = Number(button.dataset.answer);
      document.querySelectorAll(".quiz-option").forEach((option, index) => {
        option.disabled = true;
        if (index === item.answer) option.classList.add("correct");
        if (index === selected && selected !== item.answer) option.classList.add("wrong");
      });
      $("#quizFeedback").textContent = selected === item.answer
        ? `Correct! ${item.explanation}`
        : `Not quite. ${item.explanation}`;
      $("#nextQuestion").disabled = false;
    });
  });
}
$("#nextQuestion").addEventListener("click", () => {
  if (!answered) return;
  if (questionIndex < questions.length - 1) {
    questionIndex++;
    renderQuestion();
  } else {
    questionIndex = 0;
    renderQuestion();
    $("#quizFeedback").textContent = "Quiz restarted — try again!";
  }
});
renderQuestion();
