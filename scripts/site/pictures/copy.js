// The pictures and the words, to copy. Nothing is sent: a picture comes from this site.
(function () {
  var each = function (q, f) { [].forEach.call(document.querySelectorAll(q), f); };
  var after = function (el) { while (el && !el.classList.contains('pp-said')) el = el.nextElementSibling; return el; };
  each('.pp-im', function (pic) {
    var tip = pic.querySelector('.pp-tip'), said = after(pic), back;
    function sign(ok) {
      clearTimeout(back); pic.classList.toggle('ok', ok);
      tip.textContent = ok ? 'Copied. Paste it in your new chat' : 'Not copied. Press Save the file';
      said.textContent = ok ? 'The picture is copied. Paste it, and come back for the words.' : 'Your browser did not let us copy the picture. Save the file, and add it to the chat.';
      back = setTimeout(function () { pic.classList.remove('ok'); tip.textContent = 'Copy the picture'; }, 4000);
    }
    pic.addEventListener('click', function () {
      Promise.resolve().then(function () {
        return navigator.clipboard.write([new ClipboardItem({ 'image/png': fetch(pic.getAttribute('data-src')).then(function (r) { if (!r.ok) throw new Error('no picture'); return r.blob(); }) })]);
      }).then(function () { sign(true); }, function () { sign(false); });
    });
  });
  each('[data-copy]', function (b) {
    var said = after(b), words = b.previousElementSibling;
    b.addEventListener('click', function () {
      Promise.resolve().then(function () { return navigator.clipboard.writeText(words.textContent); })
        .then(function () { said.textContent = 'The words are copied.'; }, function () { said.textContent = 'Your browser did not let us copy. Select the words, and copy them.'; });
    });
  });
}());
