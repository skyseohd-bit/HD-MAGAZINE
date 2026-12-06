// trending.js · 두 묶음의 순위를 6초마다 바꾼다.
var rankSection = document.getElementById('now-trending');
var rankHome = document.getElementById('page-home');
var rankButtons = rankSection.querySelectorAll('.rank-page');
var rankLists = rankSection.querySelectorAll('.hd-rank-list');
var rankPlay = document.getElementById('rank-play');
var rankLine = rankSection.querySelector('.rank-line span');
var rankDuration = 6000;
var rankGroup = 0;
var rankEnabled = true;
var rankTimer = null;
var rankElapsed = 0;
var rankStarted = 0;

function showRankGroup(next) {
  clearInterval(rankTimer);
  rankTimer = null;
  rankElapsed = 0;
  rankGroup = next;
  for (var i = 0; i < rankLists.length; i++) {
    rankLists[i].hidden = i !== rankGroup;
    rankButtons[i].setAttribute('aria-pressed', String(i === rankGroup));
  }
  rankLine.style.width = '0%';
  syncTrending();
}

function tickTrending() {
  var elapsed = rankElapsed + new Date().getTime() - rankStarted;
  if (elapsed >= rankDuration) showRankGroup(1 - rankGroup);
  else rankLine.style.width = 100 * elapsed / rankDuration + '%';
}

function syncTrending() {
  if (rankTimer !== null) {
    clearInterval(rankTimer);
    rankTimer = null;
    rankElapsed += new Date().getTime() - rankStarted;
  }
  if (!rankEnabled || rankHome.hidden || document.hidden) return;
  if (rankLists[rankGroup].contains(document.activeElement)) return;
  rankStarted = new Date().getTime();
  rankTimer = setInterval(tickTrending, 100);
}

function waitForRankFocus() {
  setTimeout(syncTrending, 0);
}

function selectFirstRank() { showRankGroup(0); }
function selectSecondRank() { showRankGroup(1); }

function toggleTrending() {
  rankEnabled = !rankEnabled;
  var label = '순위 자동 전환 시작';
  rankPlay.textContent = '▶';
  if (rankEnabled) {
    label = '순위 자동 전환 일시정지';
    rankPlay.textContent = 'Ⅱ';
  }
  rankPlay.setAttribute('aria-label', label);
  rankPlay.title = label;
  syncTrending();
}

function connectTrending() {
  rankButtons[0].addEventListener('click', selectFirstRank);
  rankButtons[1].addEventListener('click', selectSecondRank);
  rankPlay.addEventListener('click', toggleTrending);
  for (var i = 0; i < rankLists.length; i++) {
    rankLists[i].addEventListener('focusin', syncTrending);
    rankLists[i].addEventListener('focusout', waitForRankFocus);
  }
  document.addEventListener('visibilitychange', syncTrending);
}
connectTrending();
showRankGroup(0);
