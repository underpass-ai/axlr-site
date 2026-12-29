// The home page for people and for agents, and the copy buttons. Without
// JavaScript both versions are on the page, one after the other.
(function () {
  var human = document.getElementById('human');
  var agent = document.getElementById('agent');
  var status = document.getElementById('copy-status');
  var switcher = document.querySelector('.switch');
  var views = Array.prototype.slice.call(switcher.querySelectorAll('[data-view]'));

  var show = function () {
    var view = location.hash === '#agent' ? 'agent' : 'human';
    human.hidden = view === 'agent';
    agent.hidden = view !== 'agent';
    views.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === view)); });
  };
  views.forEach(function (b) {
    b.addEventListener('click', function () {
      history.replaceState(null, '', b.dataset.view === 'agent' ? '#agent' : location.pathname);
      show();
    });
  });
  // A link to a section can arrive while that section is hidden.
  var follow = function () {
    show();
    var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target) (target === agent ? switcher : target).scrollIntoView();
  };
  window.addEventListener('hashchange', follow);
  switcher.hidden = false;
  if (location.hash === '#agent') follow(); else show();

  document.querySelectorAll('button[data-copy]').forEach(function (button) {
    var label = button.querySelector('[data-label]');
    var name = label.textContent;
    var source = document.getElementById(button.dataset.copy);
    var reset;
    button.hidden = false;
    button.addEventListener('click', async function () {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        label.textContent = 'Copied';
        button.dataset.copied = '';
        status.textContent = 'Copied';
      } catch (e) {
        // No clipboard access: select the text so it can be copied by hand.
        getSelection().selectAllChildren(source);
        label.textContent = 'Selected';
        status.textContent = 'Selected, now copy it';
      }
      reset = setTimeout(function () {
        label.textContent = name;
        delete button.dataset.copied;
        status.textContent = '';
      }, 2500);
    });
  });
})();
