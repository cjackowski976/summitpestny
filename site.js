// Google review count shown across the site. Change it here.
var REVIEW_COUNT = 27;

document.querySelectorAll('.review-count').forEach(function (el) { el.textContent = REVIEW_COUNT; });

// Phone menu
var hamburger = document.getElementById('hamburger');
var navLinks = document.getElementById('nav-links');
hamburger.addEventListener('click', function () {
  hamburger.setAttribute('aria-expanded', navLinks.classList.toggle('open'));
});

// "Read more" on long reviews
document.querySelectorAll('.review-card').forEach(function (card) {
  var text = card.querySelector('.review-text');
  var btn = card.querySelector('.review-more');
  if (text.textContent.length < 330) return;
  text.classList.add('clamped');
  btn.hidden = false;
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', function () {
    var closed = text.classList.toggle('clamped');
    btn.textContent = closed ? 'Read more' : 'Show less';
    btn.setAttribute('aria-expanded', !closed);
  });
});

// Season tabs. Without JavaScript all four seasons show.
var tabs = Array.prototype.slice.call(document.querySelectorAll('.season-tab'));
if (tabs.length) {
  var show = function (tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(t); });
    t.addEventListener('keydown', function (e) {
      var to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      show(tabs[(to + tabs.length) % tabs.length], true);
    });
  });
  var m = new Date().getMonth();
  show(tabs[m === 11 || m < 2 ? 0 : m < 5 ? 1 : m < 8 ? 2 : 3]);
}

// Analytics for the commercial and careers forms
document.addEventListener('submit', function (e) {
  if (typeof gtag !== 'function') return;
  if (e.target.id === 'commercial-form') gtag('event', 'commercial_lead');
  if (e.target.id === 'careers-form') gtag('event', 'careers_form');
});
