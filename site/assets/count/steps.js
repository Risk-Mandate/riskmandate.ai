/* steps.js: the steps that this site counts, beside opening and leaving a page. This list is the only one: what is not in it is not sent, and
 * privacy.html says the same list (tests/site/test_count.mjs fails when the two differ). A value has at most 24 characters: the counter
 * refuses a longer one without a word. The design is rm-34 of SovereignWebsite/Issues__RiskMandate. A button says its step in data-event and data-value. */
(function () {
  'use strict'
  var STEPS = { 'policy.taken': ['starter', 'chat-claude', 'chat-chatgpt', 'gmail'] }
  window.RMCount = { steps: STEPS }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('[data-event]'); if (!a || !e.isTrusted) return
    var name = a.getAttribute('data-event'), value = a.getAttribute('data-value')
    if (Object.prototype.hasOwnProperty.call(STEPS, name) && STEPS[name].indexOf(value) >= 0 && window.SGObs) window.SGObs.event(name, value)
  }, true)
}())
