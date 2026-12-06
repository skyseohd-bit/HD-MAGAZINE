// navigation.js · 검색, 전체 메뉴, 읽기 진행률
var articleList = document.getElementById('search-results');
var issueArticles = articleList.getElementsByTagName('li');
var searchLayer = document.getElementById('article-search');
var searchToggle = document.getElementById('article-search-toggle');
var articleQuery = document.getElementById('article-query');
var articleStatus = document.getElementById('search-status');
var clearArticleQuery = searchLayer.querySelector('.hd-search-clear');
var searchStrip = searchLayer.querySelector('.hd-search-strip');

function filterArticles() {
  var query = articleQuery.value.trim().toLowerCase();
  var count = 0;
  for (var i = 0; i < issueArticles.length; i++) {
    var item = issueArticles[i];
    var words = item.textContent + ' ' + (searchWords[item.querySelector('a').getAttribute('href')] || '');
    var found = query !== '' && words.toLowerCase().indexOf(query) !== -1;
    item.hidden = !found;
    if (found) count++;
  }
  clearArticleQuery.hidden = articleQuery.value.length === 0;
  articleList.hidden = count === 0;
  articleStatus.hidden = query === '';
  if (count > 0) articleStatus.textContent = '검색 결과 ' + count + '편';
  else articleStatus.textContent = '검색 결과가 없습니다. 다른 단어로 찾아보세요.';
}

function fitArticleSearch() {
  if (searchLayer.hidden) return;
  var mastVisible = Math.max(0, mast.offsetHeight - window.scrollY);
  var room = Math.max(0, window.innerHeight - mastVisible - nav.offsetHeight);
  searchLayer.style.height = room + 'px';
}

function clearSearchInput() {
  articleQuery.value = '';
  filterArticles();
  articleQuery.focus();
}

function closeArticleSearch(restoreFocus) {
  if (searchLayer.hidden) return;
  searchLayer.hidden = true;
  searchToggle.setAttribute('aria-expanded', 'false');
  searchToggle.setAttribute('aria-label', '기사 검색');
  toggleClass(document.body, 'hd-search-open', false);
  toggleClass(searchLayer, 'keyboard-search-open', false);
  articleQuery.value = '';
  filterArticles();
  if (restoreFocus) searchToggle.focus();
}

function toggleArticleSearch(event) {
  if (!searchLayer.hidden) {
    closeArticleSearch(true);
    return;
  }
  searchLayer.hidden = false;
  searchToggle.setAttribute('aria-expanded', 'true');
  searchToggle.setAttribute('aria-label', '검색창 닫기');
  if (event.detail === 0) toggleClass(searchLayer, 'keyboard-search-open', true);
  toggleClass(document.body, 'hd-search-open', true);
  searchStrip.scrollTop = 0;
  fitArticleSearch();
  clearSearchInput();
}

function submitArticleSearch(event) {
  event.preventDefault();
  filterArticles();
  var first = articleList.querySelector('li:not([hidden]) a');
  if (first) first.focus();
  else articleQuery.focus();
}

function dismissSearch() {
  closeArticleSearch(true);
}

function checkSearchFocus(event) {
  if (!searchLayer.hidden && event.target !== searchToggle && !searchLayer.contains(event.target)) {
    closeArticleSearch(false);
  }
}

searchToggle.addEventListener('click', toggleArticleSearch);
articleQuery.addEventListener('input', filterArticles);
clearArticleQuery.addEventListener('click', clearSearchInput);
searchLayer.querySelector('form').addEventListener('submit', submitArticleSearch);
searchLayer.querySelector('.hd-search-scrim').addEventListener('click', dismissSearch);
document.addEventListener('focusin', checkSearchFocus);
window.addEventListener('resize', fitArticleSearch);

var fullMenu = document.getElementById('hd-menu-dialog');
var menuOpener = document.getElementById('menu-open');
var menuShade = document.getElementById('hd-menu-shade');
var menuClose = fullMenu.querySelector('.hd-menu-close');
var menuNav = fullMenu.querySelector('.hd-menu-categories');

function openFullMenu() {
  closeArticleSearch(false);
  fullMenu.hidden = false;
  menuShade.hidden = false;
  menuNav.scrollTop = 0;
  menuOpener.setAttribute('aria-expanded', 'true');
  toggleClass(document.body, 'hd-menu-opened', true);
  menuClose.focus();
}

function closeFullMenu(restoreFocus) {
  if (fullMenu.hidden) return;
  fullMenu.hidden = true;
  menuShade.hidden = true;
  menuOpener.setAttribute('aria-expanded', 'false');
  toggleClass(document.body, 'hd-menu-opened', false);
  if (restoreFocus) menuOpener.focus();
}

function dismissFullMenu() {
  closeFullMenu(true);
}

function toggleMenuGroup() {
  var list = document.getElementById(this.getAttribute('aria-controls'));
  list.hidden = !list.hidden;
  this.setAttribute('aria-expanded', String(!list.hidden));
}

function keepMenuFocus(event) {
  var controls = fullMenu.querySelectorAll('a, button');
  var last = menuClose;
  for (var i = 0; i < controls.length; i++) {
    if (controls[i].offsetHeight > 0) last = controls[i];
  }
  if (event.shiftKey && document.activeElement === menuClose) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    menuClose.focus();
  }
}

function handleNavigationKeys(event) {
  if (!fullMenu.hidden) {
    if (event.key === 'Escape') dismissFullMenu();
    if (event.key === 'Tab') keepMenuFocus(event);
  } else if (!searchLayer.hidden) {
    if (event.key === 'Tab') toggleClass(searchLayer, 'keyboard-search-open', true);
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      dismissSearch();
    }
  }
}

function connectMenu() {
  var buttons = menuNav.querySelectorAll('.hd-menu-switch');
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', toggleMenuGroup);
  }
}
menuOpener.addEventListener('click', openFullMenu);
menuClose.addEventListener('click', dismissFullMenu);
menuShade.addEventListener('click', dismissFullMenu);
document.addEventListener('keydown', handleNavigationKeys);
connectMenu();

var nav = document.querySelector('.hd-nav');
var mast = document.getElementById('masthead');
var readingProgress = document.getElementById('article-reading-progress');
var readingPage = null;

function updateReadingProgress() {
  if (!readingPage) return;
  var top = 0;
  var element = readingPage;
  while (element) {
    top += element.offsetTop;
    element = element.offsetParent;
  }
  var passed = Math.max(0, window.scrollY + nav.offsetHeight - top);
  var remaining = Math.max(0, top + readingPage.offsetHeight - window.scrollY - window.innerHeight);
  if (remaining === 0) readingProgress.value = 100;
  else readingProgress.value = 100 * passed / (passed + remaining);
}

function trackReadingPage(page) {
  if (hasClass(page, 'hd-trend-story')) readingPage = page;
  else readingPage = null;
  readingProgress.hidden = readingPage === null;
  readingProgress.value = 0;
  updateReadingProgress();
}

function updateHeader() {
  if (window.scrollY >= mast.offsetHeight) toggleClass(nav, 'is-stuck', true);
  else toggleClass(nav, 'is-stuck', false);
  updateReadingProgress();
}
window.addEventListener('scroll', updateHeader);
window.addEventListener('resize', updateHeader);
document.addEventListener('load', updateReadingProgress, true);
updateHeader();
