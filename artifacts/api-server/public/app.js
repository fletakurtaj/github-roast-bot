(function () {
  "use strict";

  const form        = document.getElementById("roast-form");
  const usernameEl  = document.getElementById("username");
  const styleEl     = document.getElementById("style");
  const submitBtn   = document.getElementById("submit-btn");
  const btnLabel    = submitBtn.querySelector(".btn-label");

  const emptyState  = document.getElementById("empty-state");
  const loadingState= document.getElementById("loading-state");
  const resultState = document.getElementById("result-state");
  const errorState  = document.getElementById("error-state");

  const loadingText = document.getElementById("loading-text");
  const roastText   = document.getElementById("roast-text");
  const resultName  = document.getElementById("result-name");
  const resultRepos = document.getElementById("result-repos");
  const resultStyle = document.getElementById("result-style-badge");
  const errorTitle  = document.getElementById("error-title");
  const errorMsg    = document.getElementById("error-message");

  const roastAgainBtn = document.getElementById("roast-again-btn");
  const tryAgainBtn   = document.getElementById("try-again-btn");
  const shareBtn      = document.getElementById("share-btn");
  const shareLabel    = shareBtn.querySelector(".share-label");

  const LOADING_MESSAGES = [
    "Fetching repositories…",
    "Analyzing commit sins…",
    "Counting 'TODO: fix later' comments…",
    "Auditing variable names…",
    "Reading the README you never wrote…",
    "Calculating spaghetti index…",
    "Judging folder structure choices…",
    "Consulting the algorithm gods…",
    "Compiling shame report…",
  ];

  const STYLE_LABELS = {
    default:       "🔥 Default",
    corporate:     "💼 Corporate",
    pirate:        "🏴‍☠️ Pirate",
    haiku:         "🌸 Haiku",
    shakespearean: "🎭 Shakespearean",
  };

  let loadingInterval = null;

  // ── State management ───────────────────────────────────────────────

  function showState(name) {
    [emptyState, loadingState, resultState, errorState].forEach(el => {
      el.classList.remove("active");
    });
    const map = {
      empty:   emptyState,
      loading: loadingState,
      result:  resultState,
      error:   errorState,
    };
    if (map[name]) map[name].classList.add("active");
  }

  function startLoadingMessages() {
    let i = 0;
    loadingText.textContent = LOADING_MESSAGES[0];
    loadingInterval = setInterval(() => {
      i = (i + 1) % LOADING_MESSAGES.length;
      loadingText.textContent = LOADING_MESSAGES[i];
    }, 1800);
  }

  function stopLoadingMessages() {
    if (loadingInterval) { clearInterval(loadingInterval); loadingInterval = null; }
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    btnLabel.textContent = on ? "Roasting…" : "Roast Me";
    if (on) {
      showState("loading");
      startLoadingMessages();
    } else {
      stopLoadingMessages();
    }
  }

  // ── Form submit ────────────────────────────────────────────────────

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const username = usernameEl.value.trim().replace(/^@/, "");
    const style    = styleEl.value;

    if (!username) {
      usernameEl.focus();
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/roast", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ username, style }),
      });

      const data = await res.json();

      if (!res.ok) {
        handleError(res.status, data);
        return;
      }

      showResult(data);

    } catch (err) {
      handleError(0, { error: "Network error", message: "Could not reach the server. Check your connection and try again." });
    } finally {
      setLoading(false);
    }
  });

  // ── Show result ────────────────────────────────────────────────────

  function showResult(data) {
    resultName.textContent  = "@" + data.username;
    resultRepos.textContent = data.repoCount + " public repos";
    resultStyle.textContent = STYLE_LABELS[data.style] || data.style;
    roastText.textContent   = data.roast;
    showState("result");
    roastText.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // ── Handle error ───────────────────────────────────────────────────

  function handleError(status, data) {
    const titles = {
      400: "Invalid username",
      404: "User not found",
      429: "Slow down, cowboy",
      502: "Something went wrong",
      0:   "Connection failed",
    };
    const icons = {
      404: "🕵️",
      429: "🚦",
      400: "🤨",
    };

    errorTitle.textContent = titles[status] || "Something went wrong";
    errorMsg.textContent   = data.message || data.error || "An unexpected error occurred.";

    const icon = document.querySelector("#error-state .error-icon");
    icon.textContent = icons[status] || "💀";

    showState("error");
  }

  // ── Share button ───────────────────────────────────────────────────

  shareBtn.addEventListener("click", function () {
    const username = resultName.textContent || "";
    const style    = resultStyle.textContent || "";
    const roast    = roastText.textContent || "";
    const text     = `🔥 GitHub Roast for ${username} (${style} style)\n\n${roast}\n\nGet roasted at Roast My GitHub`;

    navigator.clipboard.writeText(text).then(function () {
      shareLabel.textContent = "Copied!";
      shareBtn.classList.add("copied");
      setTimeout(function () {
        shareLabel.textContent = "Share";
        shareBtn.classList.remove("copied");
      }, 2000);
    }).catch(function () {
      // Fallback for browsers that block clipboard access
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      shareLabel.textContent = "Copied!";
      shareBtn.classList.add("copied");
      setTimeout(function () {
        shareLabel.textContent = "Share";
        shareBtn.classList.remove("copied");
      }, 2000);
    });
  });

  // ── Reset buttons ──────────────────────────────────────────────────

  roastAgainBtn.addEventListener("click", function () {
    showState("empty");
    usernameEl.focus();
  });

  tryAgainBtn.addEventListener("click", function () {
    showState("empty");
    usernameEl.focus();
  });

  // ── Auto-focus ────────────────────────────────────────────────────
  usernameEl.focus();

})();
