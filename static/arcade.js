// The home page's robot. Without JavaScript it stands still, and the steps of
// "Forge a tool" still change: they are radio buttons and CSS.
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  // On each visit the bluebird is somewhere else: on the road, on a bush or on
  // a tree. A perch is a distance from where it is drawn, in the landscape's
  // own pixels. A narrow screen does not show the outer ones.
  var bird = document.querySelector('[data-bird]');
  if (bird) {
    var perches = [[0, 0], [-66, 0], [12, 0], [20, -6], [-12, -6], [38, -20], [-98, -20], [-114, -21], [60, -21]];
    var world = bird.ownerSVGElement;
    var half = 32 * world.clientWidth / world.clientHeight;
    var before = sessionStorage.getItem('perch');
    var free = perches.filter(function (p) { return String(p) !== before && Math.abs(p[0] + 28) < half - 6; });
    var perch = free[Math.floor(Math.random() * free.length)];
    if (perch) {
      sessionStorage.setItem('perch', String(perch));
      bird.style.transform = 'translate(' + perch[0] + 'px, ' + perch[1] + 'px)';
    }
  }

  // On the road at sunset it greets, leaves, comes back in and greets again.
  // Each act is one CSS animation; its end starts the next, so pausing them
  // pauses the story.
  var walker = document.querySelector('[data-walker]');
  var pause = document.querySelector('[data-pause]');
  if (walker && pause) {
    var next = { greet: 'leave', leave: 'enter', enter: 'greet' };
    var gestures = ['happy', 'ask', 'wake', 'think'];
    var greetings = 0;
    var pauseLabel = pause.textContent;

    var play = function (act) {
      walker.dataset.act = act;
      walker.dataset.pose = act === 'greet' ? gestures[greetings++ % gestures.length] : 'walk';
    };
    var follow = function () {
      pause.hidden = still.matches;
      if (still.matches) {
        delete walker.dataset.act;
        walker.dataset.pose = 'idle';
      } else {
        play('greet');
      }
    };
    walker.addEventListener('animationend', function (e) {
      if (e.target === walker) play(next[walker.dataset.act]);
    });
    pause.addEventListener('click', function () {
      var paused = document.body.toggleAttribute('data-paused');
      pause.textContent = paused ? pause.dataset.resumeLabel : pauseLabel;
    });
    still.addEventListener('change', follow);
    follow();
  }

  // In "Forge a tool" it walks to the chosen step and makes its gesture there.
  var SECONDS_PER_STEP = 0.9;
  var road = document.querySelector('[data-road]');
  if (road) {
    var runner = road.querySelector('[data-runner]');
    var button = road.querySelector('[data-next]');
    var stops = Array.prototype.slice.call(road.querySelectorAll('[name="step"]'));
    var last = stops.length - 1;
    var nextLabel = button.textContent;
    var arrival;

    var checked = function () { return stops.findIndex(function (s) { return s.checked; }); };
    var current = checked();
    var label = function () { button.textContent = current === last ? button.dataset.againLabel : nextLabel; };
    var arrive = function () { runner.dataset.pose = stops[current].dataset.gesture; };
    var walk = function () {
      var from = current;
      current = checked();
      label();
      clearTimeout(arrival);
      var seconds = still.matches ? 0 : Math.abs(current - from) * SECONDS_PER_STEP;
      runner.style.setProperty('--walk', seconds + 's');
      runner.dataset.pose = 'walk';
      arrival = setTimeout(arrive, seconds * 1000);
    };
    stops.forEach(function (s) { s.addEventListener('change', walk); });
    button.addEventListener('click', function () {
      stops[current === last ? 0 : current + 1].checked = true;
      walk();
    });
    button.hidden = false;
    // A reload can restore an earlier choice.
    label();
    arrive();
  }
})();
