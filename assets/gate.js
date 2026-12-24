/* Northenden Group Practice training portal — access gate
   Netlify Identity login + versioned privacy-notice acknowledgement.
   No build step: loaded as a plain script after the Netlify Identity widget.
   Reveals #ngp-app only once the user is signed in and has acknowledged the
   current privacy notice. */
(function () {
  "use strict";

  var NOTICE_VERSION = "1.0";
  var NOTICE_DATE = "December 2026";
  /* TODO: set the practice IG / data contact before go-live. */
  var IG_CONTACT = "[Practice data / IG contact — to be confirmed]";

  var css =
    '#ngp-gate{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;'
    + 'background:linear-gradient(180deg,#0f2730,#13303b);color:#f2efe9;'
    + 'font-family:"Segoe UI",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;padding:20px;overflow:auto}'
    + '#ngp-gate .box{max-width:640px;width:100%;background:#16323d;border:1px solid #2c4a54;border-radius:14px;padding:26px 28px;line-height:1.6}'
    + '#ngp-gate h2{margin:0 0 .4em;font-size:22px;color:#f2efe9}'
    + '#ngp-gate p{color:#cdd9dd;margin:.5em 0}'
    + '#ngp-gate .eyebrow{letter-spacing:3px;font-size:12px;font-weight:700;color:#e0a24b;text-transform:uppercase;margin-bottom:8px}'
    + '#ngp-gate ul{color:#cdd9dd;padding-left:20px;margin:.6em 0}'
    + '#ngp-gate li{margin:5px 0}'
    + '#ngp-gate .btn{display:inline-block;background:#e0a24b;color:#1a1205;border:0;border-radius:9px;padding:12px 20px;'
    + 'font-size:15px;font-weight:700;cursor:pointer;font-family:inherit;margin-top:10px}'
    + '#ngp-gate .btn[disabled]{opacity:.5;cursor:not-allowed}'
    + '#ngp-gate .muted{color:#9aadb3;font-size:13px}'
    + '#ngp-gate label.ack{display:flex;gap:10px;align-items:flex-start;margin:16px 0;color:#f2efe9;cursor:pointer}'
    + '#ngp-gate label.ack input{margin-top:5px}'
    + '#ngp-gate .err{color:#d86a5b;font-size:14px;margin-top:8px}'
    + '#ngp-signout{position:fixed;top:10px;right:14px;z-index:9998;font:13px/1 "Segoe UI",system-ui,sans-serif;'
    + 'color:#9aadb3;background:rgba(22,50,61,.85);border:1px solid #2c4a54;border-radius:8px;padding:7px 11px;cursor:pointer}';
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var gate;
  function mount() {
    if (document.getElementById("ngp-gate")) return;
    gate = document.createElement("div");
    gate.id = "ngp-gate";
    gate.innerHTML =
      '<div class="box"><div class="eyebrow">Northenden Group Practice</div>'
      + '<div id="ngp-body"><p class="muted">Loading&hellip;</p></div></div>';
    document.body.appendChild(gate);
  }
  function body() { return document.getElementById("ngp-body"); }

  function unlock() {
    var app = document.getElementById("ngp-app");
    if (app) app.style.display = "";
    var g = document.getElementById("ngp-gate");
    if (g) g.parentNode.removeChild(g);
    addSignout();
  }

  function addSignout() {
    if (document.getElementById("ngp-signout")) return;
    var b = document.createElement("button");
    b.id = "ngp-signout";
    b.type = "button";
    b.textContent = "Sign out";
    b.onclick = function () { try { window.netlifyIdentity && netlifyIdentity.logout(); } catch (e) {} };
    document.body.appendChild(b);
  }

  function showLogin() {
    mount();
    body().innerHTML =
      "<h2>Clinical training</h2>"
      + "<p>Please sign in to continue.</p>"
      + '<button class="btn" id="ngp-login">Sign in</button>'
      + '<p class="muted" style="margin-top:16px">Access is by invitation. If you have an invitation email from the practice, '
      + "open the link in it to set your password, then sign in here.</p>";
    document.getElementById("ngp-login").onclick = function () {
      try { netlifyIdentity.open("login"); } catch (e) {}
    };
  }

  function showPrivacy(user) {
    mount();
    body().innerHTML =
      "<h2>How your training record is used</h2>"
      + "<p>Please read this before you start. Version " + NOTICE_VERSION + ", " + NOTICE_DATE + ".</p>"
      + "<ul>"
      + "<li><strong>What is recorded:</strong> your name, your email address, the module you complete, your score and whether you passed, and the date and time.</li>"
      + "<li><strong>Why:</strong> the practice keeps training records to show its clinical team is trained and competent, and to meet its regulatory obligations. The lawful basis is the practice\u2019s legitimate interest.</li>"
      + "<li><strong>No patient data</strong> and no special-category data are collected.</li>"
      + "<li><strong>How long it is kept:</strong> for the duration of your employment or engagement with the practice, plus six years.</li>"
      + "</ul>"
      + '<p class="muted">Ticking the box records that you have read and understood this notice. It is an acknowledgement, not consent; '
      + "the practice does not rely on your consent to keep these records. Questions: " + IG_CONTACT + ".</p>"
      + '<label class="ack"><input type="checkbox" id="ngp-ack"> I have read and understood this notice.</label>'
      + '<button class="btn" id="ngp-continue" disabled>Continue</button>'
      + '<div class="err" id="ngp-err"></div>';
    var cb = document.getElementById("ngp-ack");
    var btn = document.getElementById("ngp-continue");
    var err = document.getElementById("ngp-err");
    cb.onchange = function () { btn.disabled = !cb.checked; };
    btn.onclick = function () {
      if (!cb.checked) return;
      btn.disabled = true;
      btn.textContent = "Saving\u2026";
      err.textContent = "";
      var now = new Date().toISOString();
      var data = new URLSearchParams();
      data.set("form-name", "privacy-acknowledgement");
      data.set("name", (user.user_metadata && user.user_metadata.full_name) || "");
      data.set("email", user.email || "");
      data.set("notice-version", NOTICE_VERSION);
      data.set("date", now);
      data.set("bot-field", "");
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: data.toString()
      })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          return user.update({ data: { privacy_ack_version: NOTICE_VERSION, privacy_ack_date: now } })
            .catch(function () { /* metadata is best-effort; the form is the record */ });
        })
        .then(function () { unlock(); })
        .catch(function () {
          btn.disabled = false;
          btn.textContent = "Continue";
          err.textContent = "Sorry, that did not save. Please check your connection and try again.";
        });
    };
  }

  function route(user) {
    if (!user) { showLogin(); return; }
    var md = user.user_metadata || {};
    if (md.privacy_ack_version === NOTICE_VERSION) { unlock(); }
    else { showPrivacy(user); }
  }

  function start() {
    mount();
    if (!window.netlifyIdentity) {
      body().innerHTML =
        '<h2>Clinical training</h2><p class="err">The sign-in service could not load. '
        + "Please refresh the page, or try again shortly.</p>";
      return;
    }
    netlifyIdentity.on("init", function (user) { route(user); });
    netlifyIdentity.on("login", function (user) { try { netlifyIdentity.close(); } catch (e) {} route(user); });
    netlifyIdentity.on("logout", function () { location.reload(); });
    netlifyIdentity.init();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
