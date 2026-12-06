// 다섯 분야, 주소로 찾는 기사 목록, 이 탭에서만 기억할 편집 상태.
var departmentOrder = ['FASHION', 'BEAUTY', 'STAR', 'LIVING', 'CULTURE'];
var articlesIn = {};
var articleAt = {};
var homePage = document.getElementById('page-home');
var activePage = null;
var homeVisit = Math.floor(Math.random() * 900);
var lastPhoto = {};
var lastStarStart = -1;
var popularChoice = 'ALL';
var popularGroups = {};
var popularList = document.getElementById('popular-list');
var popularSlots = popularList.querySelectorAll('.popular-slot');
var popularTabs = document.querySelectorAll('.popular-tabs button');
var popularOrder = ['BEAUTY', 'FASHION', 'STAR', 'LIVING', 'CULTURE'];
var players = [];

// 갤러리의 작은 합성 사진은 STAR 대표 화보의 세로 사진 목록에서 제외한다.
function collectArticle(card, name) {
  var href = card.getAttribute('href');
  var detail = document.getElementById(href.substring(1));
  var thumb = card.querySelector('img[src^="assets/photos/"]');
  var first = photoKey(thumb.getAttribute('src'));
  var option = coverOptions[href] || {};
  var story = {
    href: href, name: name, title: card.querySelector('h3').textContent.trim(),
    photos: [first], portraits: [], coverPhoto: option.photo || first,
    coverPosition: option.position || '50% 35%',
    coverDeck: option.deck || ''
  };
  var deck = detail.querySelector('.elle-deck, .hd-fashion-deck');
  if (!story.coverDeck && deck) story.coverDeck = deck.textContent.trim();
  var fixed = option.fixed;
  var candidates = detail.querySelectorAll('figure img[src^="assets/photos/"], .elle-product-photo img[src^="assets/photos/"]');
  for (var i = 0; i < candidates.length; i++) {
    var image = candidates[i];
    var key = photoKey(image.getAttribute('src'));
    if (!fixed && story.photos.indexOf(key) < 0) story.photos.push(key);
    if (fixed && (name !== 'STAR' || parentWithClass(image, 'collage'))) continue;
    if (Number(image.getAttribute('height')) > Number(image.getAttribute('width')) &&
        story.portraits.indexOf(key) < 0) story.portraits.push(key);
  }
  articleAt[href] = story;
  return story;
}

// 같은 분야 안의 여러 소주제를 번갈아 읽어 한 배열에 담는다.
function readDepartment(name) {
  var page = document.getElementById('page-' + name.toLowerCase() + '-category');
  var sections = page.querySelectorAll('section');
  var groups = [];
  var maxLength = 0;
  var pool = [];
  for (var i = 0; i < sections.length; i++) {
    var cards = sections[i].querySelectorAll('a.hd-trend-card');
    var group = [];
    for (var j = 0; j < cards.length; j++) {
      var href = cards[j].getAttribute('href');
      if (!articleAt[href]) group.push(collectArticle(cards[j], name));
    }
    if (group.length > 0) groups.push(group);
    if (group.length > maxLength) maxLength = group.length;
  }
  for (var row = 0; row < maxLength; row++) {
    for (var col = 0; col < groups.length; col++) {
      if (row < groups[col].length) pool.push(groups[col][row]);
    }
  }
  articlesIn[name] = pool;
}

function updateCardPhoto(anchor, story, group) {
  var image = anchor.querySelector('img[src^="assets/photos/"]');
  if (!image) return;
  var choices = story.photos;
  if (hasClass(anchor, 'department-lead') && story.portraits.length >= 2) {
    choices = story.portraits;
  }
  var label = group + ':' + story.href;
  var saved = lastPhoto[label];
  if (!saved || saved.visit !== homeVisit) {
    var index = (homeVisit + group.length) % choices.length;
    if (saved) index = (choices.indexOf(saved.key) + 1) % choices.length;
    saved = {visit: homeVisit, key: choices[index]};
    lastPhoto[label] = saved;
  }
  setPhoto(image, photoURL(saved.key));
}

function fillHomeCard(anchor, story, group) {
  anchor.setAttribute('href', story.href);
  anchor.querySelector('h3').textContent = story.title;
  var label = anchor.querySelector('.home-photo-label');
  if (label) label.textContent = story.name;
  updateCardPhoto(anchor, story, group);
}

// 분야별 대표 1개와 작은 카드 4개를 채우고, 나머지는 추천에 쓴다.
function fillDepartment(name) {
  var pool = articlesIn[name];
  var section = document.getElementById(name.toLowerCase() + '-edit');
  var cards = section.querySelectorAll('a.department-card');
  var start = homeVisit * cards.length % pool.length;
  if (name === 'STAR') {
    if (lastStarStart < 0) start = pool.length - 1;
    else start = (lastStarStart + cards.length) % pool.length;
    lastStarStart = start;
  }
  var rest = [];
  for (var i = 0; i < pool.length; i++) {
    var story = pool[(start + i) % pool.length];
    if (i < cards.length) fillHomeCard(cards[i], story, name);
    else rest.push(story);
  }
  return rest;
}

// 화면에 이미 있는 추천 카드 5장을 그대로 사용한다.
function showPopular() {
  var picks = popularGroups[popularChoice];
  for (var i = 0; i < popularSlots.length; i++) {
    fillHomeCard(popularSlots[i].querySelector('a'), picks[i], 'popular');
  }
  for (var j = 0; j < popularTabs.length; j++) {
    var selected = popularTabs[j].value === popularChoice;
    popularTabs[j].setAttribute('aria-pressed', String(selected));
  }
}

function choosePopular(event) {
  popularChoice = event.currentTarget.value;
  showPopular();
  document.getElementById('popular-status').textContent = popularChoice + ' 추천 기사 ' + popularSlots.length + '편';
}

function preparePopular(rest) {
  popularGroups.ALL = [];
  for (var i = 0; i < popularOrder.length; i++) {
    var name = popularOrder[i];
    var pool = articlesIn[name];
    var first = rest[name].shift() || pool[(homeVisit + 1) % pool.length];
    var start = pool.indexOf(first);
    var picks = [];
    for (var j = 0; j < popularSlots.length; j++) {
      picks.push(pool[(start + j) % pool.length]);
    }
    popularGroups[name] = picks;
    popularGroups.ALL.push(first);
  }
  showPopular();
}

function fillTodaysPick(rest) {
  var anchors = document.querySelectorAll('#todays-pick .story > a');
  var filled = 0;
  for (var i = 0; i < departmentOrder.length && filled < anchors.length; i++) {
    var name = departmentOrder[(homeVisit + i) % departmentOrder.length];
    if (rest[name].length > 0) {
      fillHomeCard(anchors[filled], rest[name][0], 'todays-pick');
      filled++;
    }
  }
}

function updateRankedPhotos(id) {
  var links = document.getElementById(id).querySelectorAll('a[href]');
  for (var i = 0; i < links.length; i++) {
    var story = articleAt[links[i].getAttribute('href')];
    if (story) updateCardPhoto(links[i], story, id);
  }
}

function refreshHome() {
  homeVisit++;
  openHomeCovers(articlesIn.FASHION, articlesIn.STAR);
  var rest = {};
  for (var i = 0; i < departmentOrder.length; i++) {
    var name = departmentOrder[i];
    rest[name] = fillDepartment(name);
  }
  preparePopular(rest);
  fillTodaysPick(rest);
  updateRankedPhotos('now-trending');
  updateRankedPhotos('weekly-best');
}

// 기사의 동영상 세 곳. 리센느 게시물 한 곳에서 7개 파일을 차례로 고른다.
function setClip(player, index) {
  if (index < 0 || index >= player.clips.length) return;
  var video = player.video;
  var key = player.clips[index];
  video.pause();
  player.index = index;
  var name = player.name;
  var poster = 'kim-' + key + '-poster';
  var file = 'assets/video/res-media-' + key + '.mp4';
  if (key === 'nolan-interview') {
    poster = key + '-poster';
    file = 'assets/video/' + key + '.mp4';
  }
  if (player.clips.length > 1) name += ' ' + (index + 1);
  video.setAttribute('poster', photoURL(poster));
  video.setAttribute('src', file);
  video.setAttribute('aria-label', name);
  video.controls = false;
  player.button.hidden = false;
  player.button.setAttribute('aria-label', name + ' 재생');
  player.status.hidden = true;
  if (player.previous) {
    player.previous.hidden = index === 0;
    player.next.hidden = index === player.clips.length - 1;
    player.counter.textContent = name + ' / ' + player.clips.length;
  }
}

function getPlayer(element) {
  for (var i = 0; i < players.length; i++) {
    if (players[i].post === parentWithClass(element, 'nolan-post')) return players[i];
  }
}

function pauseOtherVideos(activeVideo) {
  for (var i = 0; i < players.length; i++) {
    var video = players[i].video;
    if (video !== activeVideo && !video.paused) video.pause();
  }
}

function startClip(event) {
  var player = getPlayer(event.currentTarget);
  var video = player.video;
  pauseOtherVideos(video);
  if (video.error) video.load();
  if (video.ended) video.currentTime = 0;
  player.status.hidden = true;
  video.controls = true;
  player.button.hidden = true;
  video.focus();
  video.play();
}

function videoStarted(event) {
  pauseOtherVideos(event.currentTarget);
}

function videoEnded(event) {
  var player = getPlayer(event.currentTarget);
  player.video.controls = false;
  player.button.hidden = false;
  player.button.setAttribute('aria-label', player.video.getAttribute('aria-label') + ' 다시 재생');
}

function videoFailed(event) {
  var player = getPlayer(event.currentTarget);
  if (!player.video.error) return;
  player.status.hidden = false;
  player.video.controls = false;
  player.button.hidden = false;
}

function changeClip(event) {
  var button = event.currentTarget;
  var player = getPlayer(button);
  if (button === player.previous) setClip(player, player.index - 1);
  else setClip(player, player.index + 1);
  if (button.hidden) player.button.focus();
}

function moveClipByKey(event) {
  var player = getPlayer(event.currentTarget);
  if (event.target === player.video) return;
  if (event.key === 'ArrowLeft') setClip(player, player.index - 1);
  else if (event.key === 'ArrowRight') setClip(player, player.index + 1);
  else return;
  event.preventDefault();
  if (document.activeElement.hidden) player.button.focus();
}

function startClipSwipe(event) {
  var player = getPlayer(event.currentTarget);
  player.touchX = event.changedTouches[0].clientX;
  player.touchY = event.changedTouches[0].clientY;
}

function finishClipSwipe(event) {
  var player = getPlayer(event.currentTarget);
  var dx = event.changedTouches[0].clientX - player.touchX;
  var dy = event.changedTouches[0].clientY - player.touchY;
  if (Math.abs(dx) <= 42 || Math.abs(dx) <= 1.5 * Math.abs(dy)) return;
  event.preventDefault();
  if (dx < 0) setClip(player, player.index + 1);
  else setClip(player, player.index - 1);
}

function registerPlayer(post, clips, name) {
  var player = {
    post: post, clips: clips, name: name, index: 0,
    video: post.querySelector('video'), button: post.querySelector('#nolan-play, .res-play'),
    status: post.querySelector('.nolan-player-status'), counter: post.querySelector('.res-sr'),
    previous: post.querySelector('.res-prev'), next: post.querySelector('.res-next')
  };
  players.push(player);
  player.button.addEventListener('click', startClip);
  player.video.addEventListener('play', videoStarted);
  player.video.addEventListener('ended', videoEnded);
  player.video.addEventListener('error', videoFailed);
  if (player.previous) {
    player.previous.addEventListener('click', changeClip);
    player.next.addEventListener('click', changeClip);
    post.querySelector('.nolan-stage').addEventListener('keydown', moveClipByKey);
    player.button.addEventListener('touchstart', startClipSwipe);
    player.button.addEventListener('touchend', finishClipSwipe);
  }
  setClip(player, 0);
}

function prepareVideos() {
  var nolan = document.getElementById('nolan-interview');
  document.getElementById('nolan-player-status').textContent =
    '영상을 재생하지 못했습니다. 다시 누르거나 Instagram에서 원본을 열어보세요.';
  registerPlayer(parentWithTag(nolan, 'ASIDE'), ['nolan-interview'], '크리스토퍼 놀란 인터뷰');
  var mbc = document.getElementById('res-post-mbc');
  registerPlayer(mbc, ['mbc'], '김민 나 혼자 산다 예고편');
  var rescene = document.getElementById('res-post-rescene');
  var clips = ['rescene-1', 'rescene-2', 'rescene-3', 'rescene-4', 'rescene-5', 'rescene-6', 'rescene-7'];
  registerPlayer(rescene, clips, '리센느 영상');
}

function leaveVideos(page) {
  for (var i = 0; i < players.length; i++) {
    var player = players[i];
    if (page !== parentWithClass(player.video, 'issue-page') && (player.index !== 0 || player.video.controls || player.video.ended || !player.status.hidden)) {
      setClip(player, 0);
    }
  }
}

function pauseVideos() {
  pauseOtherVideos(null);
}

function tabVisibilityChanged() {
  if (document.hidden) pauseVideos();
}

// # 다음의 ID가 화면 안의 소제목이면 그 소제목을 감싼 화면을 연다.
var screenList = document.querySelectorAll('.issue-page');
var articleMenus = document.querySelectorAll('.hd-nav-mid a, .hd-menu-categories a');
var shownHash = '';
var scrollTimer = 0;

function markArticleMenu(page, target) {
  var menuPage = page.id;
  if (hasClass(page, 'hd-trend-story')) {
    menuPage = 'page-' + page.id.split('-')[1] + '-category';
  }
  for (var i = 0; i < articleMenus.length; i++) {
    var link = articleMenus[i];
    if (link.getAttribute('href') === '#' + menuPage) link.setAttribute('aria-current', 'page');
    else if (target && target !== page && link.getAttribute('href') === location.hash) {
      link.setAttribute('aria-current', 'location');
    } else link.removeAttribute('aria-current');
  }
}

// 브라우저의 현재 방문 기록에 이 화면에서 읽던 세로 위치를 추가한다.
function saveReadingPosition() {
  if (activePage && location.hash === shownHash) {
    history.replaceState({readingY: window.scrollY}, '');
  }
}

function scheduleReadingSave() {
  window.clearTimeout(scrollTimer);
  scrollTimer = window.setTimeout(saveReadingPosition, 200);
}

function showPage() {
  window.clearTimeout(scrollTimer);
  var target = document.getElementById(location.hash.substring(1));
  var page = parentWithClass(target, 'issue-page') || homePage;
  closeFullMenu(false);
  closeArticleSearch(false);
  leaveVideos(page);
  for (var i = 0; i < screenList.length; i++) screenList[i].hidden = screenList[i] !== page;
  toggleClass(document.body, 'category-open', page !== homePage);
  var heading = page.querySelector('h1');
  if (page === homePage) document.title = 'HD';
  else document.title = heading.textContent.trim() + ' | HD';
  document.querySelector('.skip').setAttribute('href', '#' + page.id);
  markArticleMenu(page, target);
  if (page === homePage && (activePage !== homePage || location.hash === '#page-home')) refreshHome();
  activePage = page;
  shownHash = location.hash;
  syncCovers();
  syncTrending();
  trackReadingPage(page);
  updateHeader();

  var focusTarget = heading;
  if (target && target !== page) focusTarget = target;
  if (focusTarget) {
    focusTarget.setAttribute('tabindex', '-1');
    focusTarget.focus();
  }
  if (history.state && typeof history.state.readingY === 'number') {
    window.scrollTo(0, history.state.readingY);
  } else if (target && target !== page) target.scrollIntoView();
  else window.scrollTo(0, 0);
}

function beforeInternalLink(event) {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  var link = parentWithTag(event.target, 'A');
  if (!link || (link.getAttribute('href') || '').charAt(0) !== '#' || event.defaultPrevented) return;
  saveReadingPosition();
  if (link.getAttribute('href') === location.hash) {
    event.preventDefault();
    history.replaceState(null, '');
    showPage();
  }
}

function startMagazine() {
  for (var i = 0; i < departmentOrder.length; i++) readDepartment(departmentOrder[i]);
  for (var k = 0; k < popularTabs.length; k++) popularTabs[k].addEventListener('click', choosePopular);
  prepareVideos();
  document.addEventListener('click', beforeInternalLink);
  document.addEventListener('visibilitychange', tabVisibilityChanged);
  window.addEventListener('pagehide', pauseVideos);
  window.addEventListener('scroll', scheduleReadingSave);
  window.addEventListener('hashchange', showPage);
  showPage();
}

startMagazine();
