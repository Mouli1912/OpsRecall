/**
 * Application entry point and event wiring.
 */
(function (global) {
  const { SAMPLE_PROPOSALS, loadDecisions, saveDecisions } = global.BecauseData;
  const { API_BASE, askProposal, sendFeedback, createDecision } = global.BecauseAPI;
  const {
    $,
    el,
    showToast,
    showView,
    renderMemoryList,
    renderAskLoading,
    renderAskError,
    renderAskResult,
  } = global.BecauseUI;

  let decisions = loadDecisions();

  function openView(viewName) {
    showView(viewName, () => renderMemoryList(decisions));
  }

  function initPointerSpotlight() {
    document.addEventListener("pointermove", (event) => {
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty("--mx", `${event.clientX}px`);
      rootStyle.setProperty("--my", `${event.clientY}px`);
    });
  }

  function initNavigation() {
    $("home").onclick = () => openView("land");
    $("start").onclick = () => {
      openView("ask");
      $("q").value = SAMPLE_PROPOSALS[0];
    };
    document.querySelectorAll("nav button").forEach((btn) => {
      btn.onclick = () => openView(btn.dataset.v);
    });
  }

  function initSampleChips() {
    const container = $("chips");
    SAMPLE_PROPOSALS.forEach((proposal) => {
      const chip = el("button", "chip", proposal);
      chip.onclick = () => {
        $("q").value = proposal;
      };
      container.appendChild(chip);
    });
  }

  async function handleAsk() {
    const proposal = $("q").value.trim();
    if (!proposal) return;

    renderAskLoading();
    try {
      const result = await askProposal(proposal);
      renderAskResult(proposal, result, sendFeedback);
    } catch {
      renderAskError(API_BASE);
    }
  }

  function handleSaveDecision() {
    const read = (id) => $(id).value.trim();
    const title = read("f-t");
    const reason = read("f-w");

    if (!title || !reason) {
      showToast("Add a decision and a reason");
      return;
    }

    const context = read("f-c");
    const rejected = read("f-r");
    const outcome = $("f-o").value;
    const tags = `${title} ${context} ${rejected} ${reason}`.toLowerCase();

    decisions.unshift({
      id: "u" + Date.now(),
      title,
      date: new Date().toLocaleDateString("en", { month: "short", year: "numeric" }),
      context: context || "—",
      rejected: rejected || "—",
      reason,
      outcome,
      note: "",
      tags,
      boost: 0,
    });

    saveDecisions(decisions);

    createDecision({ title, context, rejected, reason, outcome }).catch(() => {
      // Local memory still retains the decision when backend is offline.
    });

    ["f-t", "f-c", "f-r", "f-w"].forEach((id) => {
      $(id).value = "";
    });

    showToast("Saved to team memory");
    openView("mem");
  }

  function init() {
    initPointerSpotlight();
    initNavigation();
    initSampleChips();
    $("go").onclick = handleAsk;
    $("save").onclick = handleSaveDecision;
  }

  init();
})(window);
