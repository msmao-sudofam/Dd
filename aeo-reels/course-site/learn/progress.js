// Lesson ticks live in this browser only (localStorage), nothing is sent anywhere.
window.CK = {
  key: "ck_done",
  load: function () { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch (e) { return []; } },
  set: function (id, on) {
    var d = this.load().filter(function (x) { return x !== id; });
    if (on) d.push(id);
    try { localStorage.setItem(this.key, JSON.stringify(d)); } catch (e) {}
    return d;
  }
};
