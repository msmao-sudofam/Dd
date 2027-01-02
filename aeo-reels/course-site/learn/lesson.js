(function () {
  var id = new URLSearchParams(location.search).get("id") || "L01";
  var $ = function (x) { return document.getElementById(x); };
  fetch("lessons.json", { credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (d) {
    var i = d.lessons.findIndex(function (l) { return l.id === id; });
    if (i < 0) { $("missing").hidden = false; return; }
    var l = d.lessons[i], week = d.weeks.find(function (w) { return w.n === l.week; });
    document.title = l.id + " " + l.title + ": Close & Keep";
    $("meta").textContent = l.id + " · " + (l.week > 8 ? "" : "Week " + l.week + " · ") + week.title + " · " + l.minutes + " min";
    $("title").textContent = l.title;
    $("summary").textContent = l.summary;
    $("donow").textContent = l.doNow;
    player($("player"), l);

    var box = $("done");
    box.checked = CK.load().indexOf(l.id) > -1;
    box.addEventListener("change", function () { CK.set(l.id, box.checked); });

    var files = d.files.filter(function (f) { return f.week === l.week && (!f.lesson || f.lesson === l.id); });
    if (files.length) {
      var h = document.createElement("h2"); h.textContent = files[0].lesson ? "Worksheet for this lesson" : "Worksheets and templates for week " + l.week; h.style.fontSize = "22px";
      var ul = document.createElement("ul"); ul.className = "plain";
      files.forEach(function (f) { var a = document.createElement("a"); a.href = f.path; a.textContent = f.name; var li = document.createElement("li"); li.appendChild(a); ul.appendChild(li); });
      $("files").append(h, ul);
    }
    pager($("prev"), d.lessons[i - 1], "Previous");
    pager($("next"), d.lessons[i + 1], "Next");
    $("lesson").hidden = false;
  }).catch(function () { $("missing").hidden = false; });

  function pager(a, l, word) {
    if (!l) return;
    a.className = a.className.replace("ghost", "");
    a.href = "lesson.html?id=" + l.id;
    a.innerHTML = "<small></small><span></span>";
    a.firstChild.textContent = word + " · " + l.id;
    a.lastChild.textContent = l.title;
  }

  function player(el, l) {
    var v = (l.video || "").trim();
    if (!/^(https:\/\/|\/learn\/video\/)/.test(v)) {
      el.innerHTML = '<div class="poster" role="img" aria-label="Video coming soon"><div><span></span><b>Video coming soon</b><p>The notes and the "do this now" step below work already.</p></div></div>';
      el.querySelector("span").textContent = l.id + " · " + l.minutes + " min";
      return;
    }
    var m;
    if (/\.(mp4|webm)(\?|$)/i.test(v)) {
      m = document.createElement("video"); m.controls = true; m.preload = "metadata"; m.playsInline = true;
    } else {
      m = document.createElement("iframe"); m.allow = "autoplay; fullscreen; picture-in-picture"; m.allowFullscreen = true;
      m.title = l.id + " " + l.title; m.referrerPolicy = "strict-origin-when-cross-origin";
    }
    m.src = v;
    el.appendChild(m);
  }
})();
