/* The site's own scripts, loaded on every page after the theme's main.min.js.
   Each part looks for the elements it works on and does nothing without them. */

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

/* Opens links to other websites in a new tab. Links within this site stay in the same tab. */
(function () {
  var links = document.querySelectorAll('a[href]');

  Array.prototype.forEach.call(links, function (link) {
    var isWebLink = link.protocol === 'http:' || link.protocol === 'https:'; // not mailto: and the like
    if (isWebLink && link.host !== location.host) {
      link.target = '_blank';
      link.relList.add('noopener'); // the new tab gets no handle on this page
    }
  });
})();

/* Puts a "#" link after each section heading of a blog entry. It shows on hover, for linking to that section. */
(function () {
  var headings = document.querySelectorAll(
    '.blog-post__content h2[id], .blog-post__content h3[id], .blog-post__content h4[id]'
  );

  Array.prototype.forEach.call(headings, function (heading) {
    var link = document.createElement('a');
    link.className = 'heading-anchor';
    link.href = '#' + heading.id;
    link.setAttribute('aria-label', 'Link to this section');
    link.textContent = '#';
    heading.appendChild(link);
  });
})();

/* Breaks the tags under the blog's name, on the list of entries and the tags page,
   into rows. A tag stays on its row if it starts at or before the end of the
   description beside the name, even if it then reaches past that end, as long as
   it ends before the year starts in the entries' dates, which line up at the
   column's right edge below (on a narrow screen, where the dates sit under the
   titles, it keeps the same gap from the edge). Without this script no tag
   reaches past the description's end (see .blog-header__block in
   _sass/_blog.scss). */
(function () {
  var tags = document.querySelector('.blog-header__tags');
  var description = document.querySelector('.blog-header__description');
  if (!tags || !description || !window.ResizeObserver) return;
  var block = tags.parentNode;

  function placeTags() {
    var oldBreaks = tags.querySelectorAll('.blog-header__tag-break');
    for (var i = 0; i < oldBreaks.length; i++) tags.removeChild(oldBreaks[i]);
    block.classList.add('blog-header__block--placed');

    // the right end of the description's longest line
    var range = document.createRange();
    range.selectNodeContents(description);
    var lines = range.getClientRects();
    var limit = 0;
    for (var j = 0; j < lines.length; j++) limit = Math.max(limit, lines[j].right);

    var style = getComputedStyle(tags);
    var box = tags.getBoundingClientRect();
    var left = box.left + parseFloat(style.paddingLeft);
    var columnEnd = box.right - parseFloat(style.paddingRight);
    var gap = parseFloat(style.columnGap) || 0;

    // Where the year starts in the dates of the entries, which end at the
    // column's right edge: the edge less the width of the widest year. A narrow
    // screen puts the dates under the titles, but the tags keep the same gap.
    var right = columnEnd;
    var dates = document.querySelectorAll('.blog-list__date');
    for (var d = 0; d < dates.length; d++) {
      var date = dates[d].firstChild;
      if (!date || date.nodeType !== Node.TEXT_NODE) continue;
      var year = document.createRange();
      year.setStart(date, date.data.lastIndexOf(' ') + 1);
      year.setEnd(date, date.data.length);
      right = Math.min(right, columnEnd - year.getBoundingClientRect().width);
    }

    var chips = tags.querySelectorAll('.blog-chip');
    var x = left; // where the next tag would start
    for (var k = 0; k < chips.length; k++) {
      var width = chips[k].getBoundingClientRect().width;
      // Start a new row if the tag would start past the description's end, or
      // end past the year (half a pixel spare, as the widths are fractional).
      if (x > left && (x > limit || x + width > right - 0.5)) {
        var rowBreak = document.createElement('span');
        rowBreak.className = 'blog-header__tag-break';
        tags.insertBefore(rowBreak, chips[k]);
        x = left;
      }
      x += width + gap;
    }
  }

  placeTags();

  // Place them again whenever something they depend on changes size: the column
  // (the name line), the name, the description or a tag. That covers a resized
  // window, and also the theme's 0.2s transitions, which make the text grow
  // gradually when a breakpoint changes the font size: a window resize event
  // comes before that, but the last call here comes once the sizes settle.
  var observer = new ResizeObserver(placeTags);
  var watched = [block.querySelector('.blog-header__line'), block.querySelector('.blog-header__title'), description];
  watched.push.apply(watched, tags.querySelectorAll('.blog-chip'));
  watched.forEach(function (element) {
    observer.observe(element);
  });
})();
