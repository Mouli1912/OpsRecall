/**
 * DOM helpers and UI rendering functions.
 */
(function (global) {
  const OUTCOME_LABELS = {
    worked: "Worked",
    failed: "Failed",
    unknown: "Too early",
  };

  const VERDICT_LABELS = {
    repeat: "Tried before",
    caution: "Proceed with care",
    clear: "New ground",
  };

  const VIEW_NAMES = ["land", "ask", "log", "mem"];

  function $(id) {
    return document.getElementById(id);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("on");
    setTimeout(() => toast.classList.remove("on"), 2200);
  }

  function showView(viewName, onMemoryOpen) {
    VIEW_NAMES.forEach((name) => {
      $("v-" + name).classList.toggle("on", name === viewName);
    });
    $("nav").classList.toggle("on", viewName !== "land");
    document.querySelectorAll("nav button").forEach((btn) => {
      btn.classList.toggle("act", btn.dataset.v === viewName);
    });
    if (viewName === "mem" && typeof onMemoryOpen === "function") {
      onMemoryOpen();
    }
    window.scrollTo(0, 0);
  }

  function createDecisionCard(decision, options) {
    const { showFeedback = false, onFeedback } = options || {};
    const card = el("div", "card dec");
    const meta = el("div", "meta");

    meta.append(
      el("span", "pill " + decision.outcome, OUTCOME_LABELS[decision.outcome] || "Too early"),
      el("span", "note", decision.date)
    );

    const strengthCount = Math.max(1, Math.min(5, 2 + (decision.boost || 0)));
    const strength = el("span", "str", "●".repeat(strengthCount));
    strength.title = "Memory strength";
    meta.append(strength);

    card.append(meta, el("h3", null, decision.title));

    const dl = el("dl");
    const rows = [
      ["Problem", decision.context],
      ["Rejected", decision.rejected],
      ["Why", decision.reason],
      ["Result", decision.note || "—"],
    ];
    rows.forEach(([label, value]) => {
      dl.append(el("dt", null, label), el("dd", null, value));
    });
    card.append(dl);

    if (showFeedback && typeof onFeedback === "function") {
      const fb = el("div", "fb");
      [
        ["Useful recall", 1],
        ["Not relevant", -1],
      ].forEach(([label, delta]) => {
        const btn = el("button", null, label);
        btn.onclick = () => {
          onFeedback(decision.id, delta);
          const msg =
            delta > 0
              ? "Got it. I’ll surface this sooner next time."
              : "Noted. I’ll rank this lower for similar ideas.";
          fb.replaceChildren(el("span", "note", msg));
        };
        fb.append(btn);
      });
      card.append(fb);
    }

    return card;
  }

  function renderMemoryList(decisions) {
    $("count").textContent = `${decisions.length} decisions remembered`;
    $("list").replaceChildren(
      ...decisions.map((decision) => createDecisionCard(decision, { showFeedback: false }))
    );
  }

  function renderAskLoading() {
    $("out").replaceChildren(el("p", "pulse", "Searching Hindsight memory…"));
  }

  function renderAskError(apiBase) {
    $("out").replaceChildren(
      el("div", "card", ""),
      el(
        "p",
        "note",
        `Backend not reachable at ${apiBase}. Start it with: uvicorn main:app --reload`
      )
    );
  }

  function renderAskResult(proposal, result, onFeedbackSubmit) {
    const verdict = ["repeat", "caution", "clear"].includes(result.verdict)
      ? result.verdict
      : "caution";

    const summaryCard = el("div", "card res");
    summaryCard.append(
      el("div", "stamp s-" + verdict, VERDICT_LABELS[verdict]),
      el("h2", null, String(result.headline || "")),
      el("p", null, String(result.why || "")),
      el("p", "note", `${result.memories_recalled || 0} memories recalled from Hindsight`)
    );

    const citedCards = (result.cited || []).map((text) => {
      const card = el("div", "card dec");
      card.append(el("p", null, String(text)));

      const fb = el("div", "fb");
      [
        ["Useful recall", true],
        ["Not relevant", false],
      ].forEach(([label, useful]) => {
        const btn = el("button", null, label);
        btn.onclick = async () => {
          try {
            await onFeedbackSubmit(proposal, text, useful);
            fb.replaceChildren(
              el("span", "note", "Retained in Hindsight. Future recalls will reflect this.")
            );
          } catch {
            fb.replaceChildren(el("span", "note", "Could not reach backend."));
          }
        };
        fb.append(btn);
      });

      card.append(fb);
      return card;
    });

    const heading = citedCards.length ? [el("h3", null, "From memory")] : [];
    $("out").replaceChildren(summaryCard, ...heading, ...citedCards);
  }

  global.BecauseUI = {
    $,
    el,
    showToast,
    showView,
    renderMemoryList,
    renderAskLoading,
    renderAskError,
    renderAskResult,
  };
})(window);
