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

// Shrink photos before upload so three fit under the 8 MB limit
document.querySelectorAll('#photo-form input[type=file]').forEach(function (input) {
  input.addEventListener('change', async function () {
    var f = input.files[0];
    if (!f || f.size < 1500000) return;
    var btn = document.querySelector('#photo-form .form-submit');
    btn.disabled = true;
    try {
      var img = await createImageBitmap(f);
      var k = Math.min(1, 1800 / Math.max(img.width, img.height));
      var c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      var blob = await new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.85); });
      var dt = new DataTransfer();
      dt.items.add(new File([blob], f.name.replace(/\.[^.]*$/, '') + '.jpg', { type: 'image/jpeg' }));
      input.files = dt.files;
    } catch (e) { /* keep the original photo */ }
    btn.disabled = false;
  });
});
var photoForm = document.getElementById('photo-form');
if (photoForm) photoForm.addEventListener('submit', function (e) {
  var total = 0;
  photoForm.querySelectorAll('input[type=file]').forEach(function (i) { if (i.files[0]) total += i.files[0].size; });
  var note = document.getElementById('photo-note');
  if (total > 7500000) {
    e.preventDefault();
    note.textContent = 'Those photos are too large. Please send fewer, or call 845-853-3505.';
    return;
  }
  note.textContent = 'Sending your photos. This can take a few seconds.';
  if (typeof gtag === 'function') gtag('event', 'generate_lead', { form: 'photo' });
});

// Builds the customer's text message from the choices they make
var textForm = document.getElementById('text-form');
if (textForm) {
  var val = function (id) { return document.getElementById(id).value.trim(); };
  var build = function () {
    var msg = 'Hi Summit, ' + (val('t-name') ? 'this is ' + val('t-name') + '. ' : '') +
      'What I am seeing: ' + val('t-what').toLowerCase().replace(/^i am/, 'I am') + '. ' +
      'Where: ' + val('t-where').toLowerCase().replace(' i ', ' I ') + '. ' +
      'I need: ' + val('t-help').toLowerCase() + '.' +
      (val('t-town') ? ' My address or town: ' + val('t-town') + '.' : '');
    document.getElementById('text-preview').textContent = msg;
    document.getElementById('text-send').href = 'sms:+18458533505?&body=' + encodeURIComponent(msg);
  };
  textForm.addEventListener('input', build);
  textForm.addEventListener('submit', function (e) { e.preventDefault(); });
  build();
}
document.addEventListener('click', function (e) {
  if (typeof gtag === 'function' && e.target.closest && e.target.closest('a[href^="sms:"]')) gtag('event', 'text_click');
  if (typeof gtag === 'function' && e.target.closest && e.target.closest('#text-send')) gtag('event', 'generate_lead', { form: 'text' });
});

// Analytics for the commercial and careers forms
document.addEventListener('submit', function (e) {
  if (typeof gtag !== 'function') return;
  if (e.target.id === 'commercial-form') gtag('event', 'commercial_lead');
  if (e.target.id === 'commercial-form') gtag('event', 'generate_lead', { form: 'building' });
  if (e.target.id === 'careers-form') gtag('event', 'careers_form');
});
