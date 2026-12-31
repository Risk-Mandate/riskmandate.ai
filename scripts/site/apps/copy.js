// The picture and the words, to copy. Nothing is sent: the picture comes from this site.
(function () {
  var pic = document.getElementById('picture'), tip = document.getElementById('tip'), said = document.getElementById('said'), back;
  if (!pic || !tip || !said) return;
  function sign(ok) {
    clearTimeout(back); pic.classList.toggle('ok', ok);
    tip.textContent = ok ? 'Copied. Paste it in your new chat' : 'Not copied. Press Save the file';
    said.textContent = ok ? 'The picture is copied. Paste it, and come back for the words.' : 'Your browser did not let us copy the picture. Save the file, and add it to the chat with +.';
    back = setTimeout(function () { pic.classList.remove('ok'); tip.textContent = 'Copy the picture'; }, 4000);
  }
  pic.addEventListener('click', function () {
    Promise.resolve().then(function () {
      return navigator.clipboard.write([new ClipboardItem({ 'image/png': fetch(pic.getAttribute('data-src')).then(function (r) { if (!r.ok) throw new Error('no picture'); return r.blob(); }) })]);
    }).then(function () { sign(true); }, function () { sign(false); });
  });
  document.getElementById('words').addEventListener('click', function () {
    Promise.resolve().then(function () { return navigator.clipboard.writeText(document.getElementById('say').textContent); })
      .then(function () { said.textContent = 'The words are copied.'; }, function () { said.textContent = 'Your browser did not let us copy. Select the words, and copy them.'; });
  });
}());
