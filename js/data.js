/**
 * Seed decisions, sample proposal chips, and localStorage persistence.
 */
(function (global) {
  const STORAGE_KEY = "because.v1";

  const SEED_DECISIONS = [
    {
      id: "d1",
      title: "Rejected moving reporting to MongoDB",
      date: "Mar 2026",
      context: "Analytics dashboards took 12s to load.",
      rejected: "MongoDB migration",
      reason: "Reports need joins and transactions. The 3-week prototype broke 9 of 14 reports.",
      outcome: "worked",
      note: "Added a Postgres read replica instead; dashboards got 4x faster.",
      tags: "mongodb nosql database migration reporting analytics postgres dashboard",
      boost: 0,
    },
    {
      id: "d2",
      title: "Kept billing in the monolith, no microservices",
      date: "May 2026",
      context: "Proposal to split billing into its own service.",
      rejected: "Microservices for billing",
      reason: "Team of 6 cannot carry the deploy and on-call overhead.",
      outcome: "worked",
      note: "Modular monolith shipped invoicing 2 months faster.",
      tags: "microservices billing architecture split service monolith",
      boost: 0,
    },
    {
      id: "d3",
      title: "Introduced a Friday deployment freeze",
      date: "Aug 2026",
      context: "A Friday release caused a 6-hour weekend outage.",
      rejected: "Deploy any day with more testing",
      reason: "Weekend on-call coverage was too thin to recover safely.",
      outcome: "worked",
      note: "Weekend incidents dropped 70%.",
      tags: "deploy deployment friday release freeze outage incident weekend",
      boost: 0,
    },
    {
      id: "d4",
      title: "Removed on-call for junior engineers",
      date: "Jun 2026",
      context: "Juniors were stressed by night pages.",
      rejected: "Shared rotation with training",
      reason: "Wanted to protect new hires.",
      outcome: "failed",
      note: "Seniors burned out; two resigned. Reversed in Sept with shadow shifts.",
      tags: "oncall on-call rotation junior engineers pager burnout",
      boost: 0,
    },
    {
      id: "d5",
      title: "Chose Auth0 over building auth in-house",
      date: "Feb 2026",
      context: "Needed SSO before an enterprise deal.",
      rejected: "Custom auth service",
      reason: "Faster to ship and audit-friendly.",
      outcome: "unknown",
      note: "Cost is climbing near 50k users; revisit at renewal.",
      tags: "auth authentication sso login identity vendor build buy cost",
      boost: 0,
    },
    {
      id: "d6",
      title: "Moved CI from Jenkins to GitHub Actions",
      date: "Jan 2026",
      context: "Jenkins upkeep took a day per week.",
      rejected: "Keep Jenkins, hire a platform engineer",
      reason: "Lower maintenance and native PR checks.",
      outcome: "worked",
      note: "Build time fell from 22 to 9 minutes.",
      tags: "ci cd jenkins github actions pipeline build",
      boost: 0,
    },
  ];

  const SAMPLE_PROPOSALS = [
    "Let’s move our reporting data to MongoDB",
    "Can we deploy the new release on Friday evening?",
    "Make on-call optional for new engineers",
    "Build our own login system",
  ];

  function loadDecisions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read errors and fall back to seed data.
    }
    return SEED_DECISIONS.map((item) => ({ ...item }));
  }

  function saveDecisions(decisions) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(decisions));
    } catch {
      // Ignore storage quota/availability errors.
    }
  }

  function recallLocal(decisions, query) {
    const words = query.toLowerCase().match(/[a-z0-9-]{3,}/g) || [];
    return decisions
      .map((decision) => {
        const haystack = [
          decision.title,
          decision.context,
          decision.rejected,
          decision.reason,
          decision.tags,
        ]
          .join(" ")
          .toLowerCase();

        let matches = 0;
        words.forEach((word) => {
          if (haystack.includes(word)) matches += 1;
        });

        const score = matches ? matches + decision.boost * 0.5 : 0;
        return { ...decision, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }

  global.BecauseData = {
    SAMPLE_PROPOSALS,
    loadDecisions,
    saveDecisions,
    recallLocal,
  };
})(window);
