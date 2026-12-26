// The only file to edit when the Stripe Payment Links exist.
// Paste each link (https://buy.stripe.com/...) between the quotes.
window.STRIPE_LINK_FULL = "#stripe-link-pending"; // Self-paced, $497 paid in full
window.STRIPE_LINK_PLAN = "#stripe-link-pending"; // Self-paced, 2 payments of $259

(function () {
  var links = { full: window.STRIPE_LINK_FULL, plan: window.STRIPE_LINK_PLAN };
  var pending = links.full.charAt(0) === "#" || links.plan.charAt(0) === "#";
  document.querySelectorAll("[data-buy]").forEach(function (a) {
    a.href = links[a.getAttribute("data-buy")];
  });
  var b = document.getElementById("preview-banner");
  if (b && !pending) b.hidden = true;
})();
