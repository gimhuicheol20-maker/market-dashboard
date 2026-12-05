/* 본인 전용 화면(my_*.html): vault/data.enc를 비밀번호로 풀어서
   tide/latest.json · tide/ai.json · tide/cond_facts.json · bitgak/latest.json 대신 넘겨 줘요.
   비밀번호는 GitHub Secret SITE_PASS와 같아야 해요. 브라우저 밖으로 나가지 않아요. */
(function () {
  var MAP = { "tide/latest.json": "tide", "tide/ai.json": "ai", "tide/cond_facts.json": "cond", "bitgak/latest.json": "bitgak" };
  var KEEP = "vault_pass";
  var done, ready = new Promise(function (r) { done = r; });
  var orig = MD.json;
  MD.json = function (u) {
    var k = MAP[u];
    if (!k) return orig(u);
    return ready.then(function (b) { if (!b[k]) throw new Error("없음"); return b[k]; });
  };

  function b64(s) { var x = atob(s), a = new Uint8Array(x.length); for (var i = 0; i < x.length; i++) a[i] = x.charCodeAt(i); return a; }
  function open(pass) {
    return orig("vault/data.enc").then(function (v) {
      var enc = new TextEncoder();
      return crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]).then(function (base) {
        return crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(v.salt), iterations: v.iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      }).then(function (key) {
        return crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(v.iv) }, key, b64(v.ct));
      }).then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); });
    });
  }
  function store(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  function gate() {
    var box = document.createElement("section");
    box.className = "card";
    box.style.cssText = "gap:12px;max-width:420px";
    box.innerHTML = '<h2 class="h2" style="margin:0">내 화면</h2><p class="note">본인 전용이에요. 비밀번호를 넣어 주세요.</p>' +
      '<form style="display:flex;flex-direction:column;gap:10px"><input type="password" autocomplete="current-password" aria-label="비밀번호" style="font:inherit;font-size:16px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--ink)">' +
      '<label class="note" style="display:flex;gap:6px;align-items:center"><input type="checkbox" checked> 이 기기에서 기억</label>' +
      '<button class="btn" type="submit">열기</button><p class="note" role="alert"></p></form>';
    var main = document.querySelector("main");
    main.style.display = "none";
    main.parentNode.insertBefore(box, main);
    var f = box.querySelector("form"), msg = box.querySelector("[role=alert]");
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var p = f.querySelector("input[type=password]").value, keep = f.querySelector("input[type=checkbox]").checked;
      msg.textContent = "여는 중…";
      open(p).then(function (b) {
        if (keep) store(KEEP, p);
        box.remove(); main.style.display = ""; done(b);
      }).catch(function () { msg.textContent = "비밀번호가 맞지 않거나 아직 데이터가 없어요."; });
    };
  }

  document.addEventListener("DOMContentLoaded", function () {
    var p = read(KEEP);
    if (!p) { gate(); return; }
    open(p).then(done).catch(function () { store(KEEP, null); gate(); });
  });
})();
