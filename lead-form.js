/**
 * Wavelearn lead capture — contact form handler.
 *
 * Posts {name, email, question, page} to the Google Apps Script web app
 * configured in lead-config.js. Uses a no-cors text/plain request, which
 * browsers always deliver cross-origin without a preflight — the Apps Script
 * endpoint reads the JSON body regardless.
 */
(function () {
  "use strict";

  var ENDPOINT = window.WAVELEARN_LEAD_ENDPOINT || "";
  var form = document.getElementById("lead-form");
  if (!form) return;

  var nameEl = document.getElementById("lead-name");
  var emailEl = document.getElementById("lead-email");
  var questionEl = document.getElementById("lead-question");
  var honeypot = document.getElementById("lead-website");
  var statusEl = document.getElementById("lead-status");
  var btn = document.getElementById("lead-submit");

  function setStatus(msg, kind) {
    statusEl.textContent = msg;
    statusEl.className = "form-status" + (kind ? " " + kind : "");
  }

  function trim(v) {
    return String(v || "").replace(/^\s+|\s+$/g, "");
  }

  function validEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();

    var name = trim(nameEl.value);
    var email = trim(emailEl.value);
    var question = trim(questionEl.value);

    if (name.length < 2) {
      setStatus("Please enter your name.", "err");
      nameEl.focus();
      return;
    }
    if (!validEmail(email)) {
      setStatus("Please enter a valid email address.", "err");
      emailEl.focus();
      return;
    }
    if (question.length < 5) {
      setStatus("Please write your question — a few words is enough.", "err");
      questionEl.focus();
      return;
    }

    // Honeypot: bots fill the hidden field — pretend success, send nothing.
    if (honeypot && honeypot.value) {
      form.reset();
      setStatus("Thank you! Your message has been sent.", "ok");
      return;
    }

    if (!ENDPOINT) {
      setStatus("The form is not connected yet — please use “Contact us” to email us instead.", "err");
      return;
    }

    btn.disabled = true;
    setStatus("Sending…", "");

    fetch(ENDPOINT, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({
        name: name,
        email: email,
        question: question,
        page: location.href
      })
    })
      .then(function () {
        form.reset();
        setStatus(
          "Thank you, " + name.split(" ")[0] + "! Your message has been sent — we’ll reply by email.",
          "ok"
        );
      })
      .catch(function () {
        setStatus("Couldn’t send your message — please try again, or use “Contact us” to email us.", "err");
      })
      .then(function () {
        btn.disabled = false;
      });
  });
})();
