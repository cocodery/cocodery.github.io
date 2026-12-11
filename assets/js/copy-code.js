/* Adds a "Copy" button to the top right corner of every code block. */
(function () {
  // The clipboard is only available on https pages and on localhost.
  if (!navigator.clipboard) { return; }

  var blocks = document.querySelectorAll('div.highlighter-rouge, figure.highlight');

  Array.prototype.forEach.call(blocks, function (block) {
    // with line numbers the code sits in a table cell next to the numbers
    var code = block.querySelector('td.rouge-code pre, td.code pre') || block.querySelector('pre');
    if (!code) { return; }

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-copy';
    button.textContent = 'Copy';

    function flash(label) {
      button.textContent = label;
      setTimeout(function () { button.textContent = 'Copy'; }, 2000);
    }

    button.addEventListener('click', function () {
      // drop the final line break, so that a pasted shell command does not run by itself
      var text = code.textContent.replace(/\n$/, '');
      navigator.clipboard.writeText(text).then(
        function () { flash('Copied'); },
        function () { flash('Failed'); }
      );
    });

    block.appendChild(button);
  });
})();
