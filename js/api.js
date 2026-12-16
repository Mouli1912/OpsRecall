/**
 * HTTP client for the OpsRecall / Because FastAPI + Hindsight backend.
 */
(function (global) {
  const API_BASE = "http://localhost:8000";

  async function postJSON(path, body) {
    const response = await fetch(API_BASE + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    return response.json();
  }

  function askProposal(proposal) {
    return postJSON("/ask", { proposal });
  }

  function sendFeedback(proposal, decisionTitle, useful) {
    return postJSON("/feedback", {
      proposal,
      decision_title: String(decisionTitle).slice(0, 120),
      useful,
    });
  }

  function createDecision(decision) {
    return postJSON("/decisions", decision);
  }

  global.BecauseAPI = {
    API_BASE,
    askProposal,
    sendFeedback,
    createDecision,
  };
})(window);
