// gallery.js · 한지 기사 사진을 화살표 버튼, 방향키, 좌우 스와이프로 본다.
var hanjiBox = document.querySelector('.hanji-gallery');
var hanjiSlides = hanjiBox.querySelectorAll('.hanji-slide');
var hanjiDots = hanjiBox.querySelectorAll('.hanji-dots i');
var hanjiPrev = hanjiBox.querySelector('[value="-1"]');
var hanjiNext = hanjiBox.querySelector('[value="1"]');
var hanjiStatus = hanjiBox.querySelector('#hanji-status');
var hanjiIndex = 0;

function showHanji(next) {
  if (next < 0 || next >= hanjiSlides.length || next === hanjiIndex) return;
  var oldFocus = document.activeElement;
  var oldSlide = hanjiSlides[hanjiIndex];
  oldSlide.hidden = true;
  toggleClass(hanjiDots[hanjiIndex], 'current', false);
  hanjiIndex = next;
  hanjiSlides[hanjiIndex].hidden = false;
  toggleClass(hanjiDots[hanjiIndex], 'current', true);
  hanjiPrev.hidden = hanjiIndex === 0;
  hanjiNext.hidden = hanjiIndex === hanjiSlides.length - 1;
  hanjiStatus.textContent = '사진 ' + (hanjiIndex + 1) + ' / ' + hanjiSlides.length;
  if (oldFocus === hanjiPrev && hanjiPrev.hidden) hanjiNext.focus();
  if (oldFocus === hanjiNext && hanjiNext.hidden) hanjiPrev.focus();
  if (oldFocus === oldSlide) hanjiSlides[hanjiIndex].focus();
}

function previousHanji() { showHanji(hanjiIndex - 1); }
function nextHanji() { showHanji(hanjiIndex + 1); }

function handleHanjiKeys(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'ArrowLeft') previousHanji();
  else if (event.key === 'ArrowRight') nextHanji();
  else if (event.key === 'Home') showHanji(0);
  else if (event.key === 'End') showHanji(hanjiSlides.length - 1);
  else return;
  event.preventDefault();
}
hanjiPrev.addEventListener('click', previousHanji);
hanjiNext.addEventListener('click', nextHanji);
hanjiBox.addEventListener('keydown', handleHanjiKeys);

var hanjiTouchX = 0;
var hanjiTouchY = 0;
var hanjiTracking = false;
var hanjiIgnoreClickUntil = 0;

function startHanjiSwipe(event) {
  hanjiIgnoreClickUntil = 0;
  hanjiTracking = event.touches.length === 1 && parentWithClass(event.target, 'hanji-slide') !== null;
  if (!hanjiTracking) return;
  hanjiTouchX = event.touches[0].clientX;
  hanjiTouchY = event.touches[0].clientY;
}

function cancelHanjiSwipe() {
  hanjiTracking = false;
}

function finishHanjiSwipe(event) {
  if (!hanjiTracking) return;
  hanjiTracking = false;
  var dx = event.changedTouches[0].clientX - hanjiTouchX;
  var dy = event.changedTouches[0].clientY - hanjiTouchY;
  if (Math.abs(dx) <= 48 || Math.abs(dx) <= 1.5 * Math.abs(dy)) return;
  event.preventDefault();
  hanjiIgnoreClickUntil = new Date().getTime() + 400;
  if (dx < 0) nextHanji();
  else previousHanji();
}

function guardHanjiClick(event) {
  if (event.detail > 0 && new Date().getTime() < hanjiIgnoreClickUntil &&
      parentWithClass(event.target, 'hanji-slide')) {
    event.preventDefault();
    hanjiIgnoreClickUntil = 0;
  }
}
// 좌우로 밀 때 브라우저의 뒤로 가기를 막되 세로 스크롤은 그대로 둔다.
function keepHanjiSwipe(event) {
  if (!hanjiTracking || event.touches.length !== 1) return;
  var dx = event.touches[0].clientX - hanjiTouchX;
  var dy = event.touches[0].clientY - hanjiTouchY;
  if (Math.abs(dx) > 8 && Math.abs(dx) > 1.5 * Math.abs(dy)) event.preventDefault();
}
hanjiBox.addEventListener('touchstart', startHanjiSwipe);
hanjiBox.addEventListener('touchmove', keepHanjiSwipe);
hanjiBox.addEventListener('touchcancel', cancelHanjiSwipe);
hanjiBox.addEventListener('touchend', finishHanjiSwipe);
hanjiBox.addEventListener('click', guardHanjiClick);
