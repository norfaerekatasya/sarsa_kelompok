(() => {
  const slides = [...document.querySelectorAll(".slide")];
  const prev = document.getElementById("prevBtn");
  const next = document.getElementById("nextBtn");
  const counter = document.getElementById("slideCounter");
  const topCounter = document.getElementById("topCounter");
  const dots = document.getElementById("slideDots");
  let current = 0;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", "Pergi ke slide " + (i + 1));
    dot.addEventListener("click", () => show(i));
    dots.appendChild(dot);
  });
  const dotButtons = [...dots.children];

  function show(index, updateHash = true) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === current);
      slide.setAttribute("aria-hidden", i === current ? "false" : "true");
    });
    dotButtons.forEach((dot, i) => dot.classList.toggle("active", i === current));
    counter.textContent = (current + 1) + " / " + slides.length;
    topCounter.textContent = String(current + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
    prev.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    if (updateHash) history.replaceState(null, "", "#slide-" + (current + 1));
  }

  function fromHash() {
    const match = location.hash.match(/slide-(\d+)/);
    show(match ? Number(match[1]) - 1 : 0, false);
  }

  prev.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current + 1));
  document.addEventListener("keydown", event => {
    if (["ArrowRight", "PageDown", " "].includes(event.key)) {
      event.preventDefault();
      show(current + 1);
    } else if (["ArrowLeft", "PageUp"].includes(event.key)) {
      event.preventDefault();
      show(current - 1);
    } else if (event.key === "Home") show(0);
    else if (event.key === "End") show(slides.length - 1);
  });
  window.addEventListener("hashchange", fromHash);
  let touchStart = 0;
  document.addEventListener("touchstart", event => {
    touchStart = event.changedTouches[0].screenX;
  }, { passive: true });
  document.addEventListener("touchend", event => {
    const delta = event.changedTouches[0].screenX - touchStart;
    if (Math.abs(delta) > 65) show(current + (delta < 0 ? 1 : -1));
  }, { passive: true });
  fromHash();

  // Grid World sesuai konfigurasi program Python.
  const ROWS = 4;
  const COLS = 5;
  const START = [0, 0];
  const GOAL = [3, 4];
  const OBSTACLES = new Set(["1,1", "1,3", "2,3"]);
  const ACTIONS = {
    up: [-1, 0],
    down: [1, 0],
    left: [0, -1],
    right: [0, 1]
  };
  const key = point => point[0] + "," + point[1];
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const valid = point =>
    point[0] >= 0 && point[0] < ROWS &&
    point[1] >= 0 && point[1] < COLS &&
    !OBSTACLES.has(key(point));

  function drawGrid(element, robotPosition = null, path = []) {
    element.innerHTML = "";
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const point = [row, col];
        const cell = document.createElement("span");

        if (OBSTACLES.has(key(point))) {
          cell.className = "x-cell";
          cell.textContent = "X";
        } else if (same(point, GOAL)) {
          cell.className = "g-cell";
          cell.textContent = "⭐";
        } else if (same(point, START)) {
          cell.className = "s-cell";
          cell.textContent = "S";
        } else {
          cell.textContent = "·";
        }

        if (path.some(item => same(item, point))) cell.classList.add("path-cell");
        if (robotPosition && same(point, robotPosition)) {
          cell.className = "robot-cell";
          cell.textContent = "🤖";
        }
        element.appendChild(cell);
      }
    }
  }

  // Grid World yang dapat dicoba langsung oleh audiens.
  const manualGrid = document.getElementById("manualGrid");
  const feedback = document.getElementById("manualFeedback");
  let robot = [...START];
  let episodeFinished = false;

  function renderManual() {
    drawGrid(manualGrid, robot);
  }

  function moveRobot(direction) {
    if (episodeFinished) {
      feedback.textContent = "Tujuan sudah tercapai. Tekan Ulangi untuk memulai lagi.";
      return;
    }

    const delta = ACTIONS[direction];
    const nextPosition = [robot[0] + delta[0], robot[1] + delta[1]];

    if (!valid(nextPosition)) {
      feedback.textContent = "Robot menabrak dinding atau rintangan. Posisi tetap. Reward = −5.";
      return;
    }

    robot = nextPosition;
    if (same(robot, GOAL)) {
      episodeFinished = true;
      feedback.textContent = "Hebat! Robot mencapai tujuan. Reward = +10. Episode selesai.";
    } else {
      feedback.textContent = "Robot berpindah ke (" + key(robot) + "). Reward langkah = −1.";
    }
    renderManual();
  }

  document.querySelectorAll("[data-manual]").forEach(button => {
    button.addEventListener("click", () => moveRobot(button.dataset.manual));
  });

  document.getElementById("resetManual").addEventListener("click", () => {
    robot = [...START];
    episodeFinished = false;
    feedback.textContent = "Robot berada di titik awal (0,0). Pilih arah gerak.";
    renderManual();
  });

  renderManual();

  // Jalankan file Python yang sama di browser menggunakan Pyodide.
  const runPythonButton = document.getElementById("runPython");
  const pythonStatus = document.getElementById("pythonStatus");
  const pythonOutput = document.getElementById("pythonOutput");
  let pyodideInstance = null;

  runPythonButton.addEventListener("click", async () => {
    runPythonButton.disabled = true;
    pythonStatus.textContent = "Memuat runtime Python dan menjalankan program...";
    pythonOutput.textContent = "";
    try {
      if (!window.loadPyodide) {
        throw new Error("Runtime Python belum termuat. Periksa koneksi internet lalu muat ulang halaman.");
      }
      if (!pyodideInstance) {
        pyodideInstance = await window.loadPyodide();
      }
      const response = await fetch("sarsa_grid_world.py");
      if (!response.ok) throw new Error("File sarsa_grid_world.py tidak dapat dimuat.");
      const sourceCode = await response.text();
      pyodideInstance.globals.set("source_code", sourceCode);
      const result = await pyodideInstance.runPythonAsync(
        "import io, contextlib\\n" +
        "_buffer = io.StringIO()\\n" +
        "with contextlib.redirect_stdout(_buffer):\\n" +
        "    exec(source_code, {})\\n" +
        "_buffer.getvalue()"
      );
      pythonOutput.textContent = String(result);
      if (result && typeof result.destroy === "function") result.destroy();
      pythonStatus.textContent = "Selesai. Program Python berhasil dijalankan.";
    } catch (error) {
      pythonStatus.textContent = "Program belum dapat dijalankan: " + error.message;
      pythonOutput.textContent = "Jika runtime browser tidak tersedia, unduh file Python dan jalankan melalui Visual Studio Code.";
    } finally {
      runPythonButton.disabled = false;
    }
  });

  // Jalur ini berasal dari output aktual program sarsa_grid_world.py.
  const learnedPath = [
    [0, 0], [1, 0], [2, 0], [2, 1],
    [2, 2], [3, 2], [3, 3], [3, 4]
  ];
  const resultGrid = document.getElementById("resultGrid");
  if (resultGrid) drawGrid(resultGrid, null, learnedPath);
})();