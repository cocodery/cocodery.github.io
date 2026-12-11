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
