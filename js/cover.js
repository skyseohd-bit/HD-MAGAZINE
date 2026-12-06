// cover.js · 패션 두 편과 스타 세 편을 5초마다 한 장씩 넘긴다.
var coverArea = document.querySelector('.hd-leads');
var coverSlides = coverArea.querySelectorAll('.hd-slide');
var coverBars = coverArea.querySelectorAll('.hd-bar');
var coverPlay = document.getElementById('hd-play');
var coverHome = document.getElementById('page-home');
var coverDelay = 5000;
var current = 0;
var coverRound = -1;
var coverFashion = [];
var coverStar = [];
var coverArticles = [];
var coverEnabled = true;
var coverTimer = null;
var coverStarted = 0;
var coverRemaining = coverDelay;
var coverFadeTimer = null;
var outgoingCover = -1;

function addCoverGroup(pool, count) {
  var step = count;
  if (pool.length % count === 0) step = 1;
  var start = coverRound * step % pool.length;
  if (start < 0) start += pool.length;
  for (var i = 0; i < count; i++) {
    coverArticles.push(pool[(start + i) % pool.length]);
  }
}

function paintCover(index) {
  var story = coverArticles[index];
  var slide = coverSlides[index];
  var image = slide.querySelector('img');
  var deck = slide.querySelector('.hd-slide-copy span');
  slide.setAttribute('href', story.href);
  slide.setAttribute('aria-label', story.name + ' · ' + story.title);
  slide.querySelector('strong').textContent = story.title;
  deck.textContent = story.coverDeck;
  deck.hidden = !story.coverDeck;
  image.style.backgroundPosition = story.coverPosition;
  setPhoto(image, photoURL(story.coverPhoto));
}

function fillCoverRound(previous) {
  coverArticles = [];
  addCoverGroup(coverFashion, 2);
  addCoverGroup(coverStar, 3);
  for (var i = 0; i < coverArticles.length; i++) {
    var story = coverArticles[i];
    coverBars[i].setAttribute('aria-label', (i + 1) + '번 표지, ' + story.name + ' · ' + story.title);
    if (i !== previous) paintCover(i);
  }
  outgoingCover = previous;
}

function finishCoverFade() {
  clearTimeout(coverFadeTimer);
  for (var i = 0; i < coverSlides.length; i++) {
    toggleClass(coverSlides[i], 'cover-out', false);
    toggleClass(coverSlides[i], 'cover-enter', false);
  }
  if (outgoingCover >= 0) paintCover(outgoingCover);
  outgoingCover = -1;
}

function markCurrentCover() {
  for (var i = 0; i < coverSlides.length; i++) {
    var selected = i === current;
    coverSlides[i].hidden = !selected;
    coverSlides[i].setAttribute('aria-hidden', String(!selected));
    if (selected) coverSlides[i].tabIndex = 0;
    else coverSlides[i].tabIndex = -1;
    coverBars[i].setAttribute('aria-current', String(selected));
  }
}

function advanceCover() {
  coverTimer = null;
  showCover(current + 1);
}

function syncCovers() {
  if (coverTimer !== null) {
    clearTimeout(coverTimer);
    coverRemaining = Math.max(0, coverRemaining - (new Date().getTime() - coverStarted));
    coverTimer = null;
  }
  if (coverEnabled) {
    coverPlay.textContent = 'Ⅱ';
    coverPlay.setAttribute('aria-label', '표지 자동 넘김 일시정지');
  } else {
    coverPlay.textContent = '▶';
    coverPlay.setAttribute('aria-label', '표지 자동 넘김 시작');
  }
  if (coverEnabled && coverArticles.length > 0 && !coverHome.hidden && !document.hidden) {
    toggleClass(coverArea, 'is-playing', true);
    coverStarted = new Date().getTime();
    coverTimer = setTimeout(advanceCover, coverRemaining);
  } else {
    toggleClass(coverArea, 'is-playing', false);
  }
}

function openHomeCovers(fashionArticles, starArticles) {
  coverFashion = fashionArticles;
  coverStar = starArticles;
  if (!coverFashion.length || !coverStar.length) return;
  clearTimeout(coverTimer);
  coverTimer = null;
  coverRemaining = coverDelay;
  finishCoverFade();
  current = 0;
  coverRound++;
  fillCoverRound(-1);
  markCurrentCover();
  syncCovers();
}

function showCover(number) {
  if (!coverArticles.length) return;
  var count = coverSlides.length;
  var next = (number + count) % count;
  if (next === current) return;
  clearTimeout(coverTimer);
  coverTimer = null;
  coverRemaining = coverDelay;
  finishCoverFade();
  var previous = current;
  if (number >= count || number < 0) {
    if (number >= count) coverRound++;
    else coverRound--;
    fillCoverRound(previous);
  }
  current = next;
  markCurrentCover();
  toggleClass(coverSlides[previous], 'cover-out', true);
  toggleClass(coverSlides[current], 'cover-enter', true);
  coverFadeTimer = setTimeout(finishCoverFade, 680);
  syncCovers();
}

function selectCover() {
  for (var i = 0; i < coverBars.length; i++) {
    if (coverBars[i] === this) showCover(i);
  }
}

function toggleCovers() {
  coverEnabled = !coverEnabled;
  syncCovers();
}

var coverKeyboard = true;
function rememberCoverKeyboard() { coverKeyboard = true; }
function rememberCoverMouse() { coverKeyboard = false; }

function pauseFocusedCover() {
  if (!coverKeyboard) return;
  coverEnabled = false;
  syncCovers();
}

function connectCovers() {
  for (var i = 0; i < coverBars.length; i++) {
    coverBars[i].addEventListener('click', selectCover);
    coverSlides[i].addEventListener('focus', pauseFocusedCover);
  }
}
connectCovers();
document.addEventListener('visibilitychange', syncCovers);
document.addEventListener('keydown', rememberCoverKeyboard);
document.addEventListener('mousedown', rememberCoverMouse);
