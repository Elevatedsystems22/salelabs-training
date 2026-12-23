/* =========================================================
   RESTORED LESSONS: an admin can mark lessons an agent already finished as complete (for example after progress was
   lost). They're kept in store.granted as { lessonId: "when it was finished" } and count as passed everywhere.
   Loaded first, so every later part of the course sees them.
   ========================================================= */
(() => {
  const oMD = moduleDone;
  moduleDone = function (id) { return !!(store && store.granted && store.granted[id]) || oMD(id); };
})();
