// HTML의 상대 경로와 사진 이름표 사이에서 필요한 값을 찾는다.
function photoURL(key) {
  return photos[key];
}

function photoKey(path) {
  var start = path.lastIndexOf('/') + 1;
  var end = path.lastIndexOf('.');
  return path.substring(start, end);
}

// HTML의 class 이름을 공백으로 구분해 찾고 필요한 이름 하나만 바꾼다.
function hasClass(element, name) {
  if (!element || typeof element.className !== 'string') return false;
  var names = element.className.split(' ');
  return names.indexOf(name) >= 0;
}

function toggleClass(element, name, on) {
  var names = element.className.split(' ');
  var kept = [];
  for (var i = 0; i < names.length; i++) {
    if (names[i] && names[i] !== name) kept.push(names[i]);
  }
  if (on) kept.push(name);
  element.className = kept.join(' ');
}

// 글자나 사진을 눌러도 그것을 감싼 링크·기사·게시물을 위로 따라간다.
function parentWithClass(element, name) {
  while (element) {
    if (hasClass(element, name)) return element;
    element = element.parentNode;
  }
  return null;
}

function parentWithTag(element, tag) {
  while (element) {
    if (element.tagName === tag) return element;
    element = element.parentNode;
  }
  return null;
}

// 자르는 사진에는 같은 파일을 배경에도 넣어 CSS의 cover 크기를 적용한다.
function setPhoto(image, path) {
  if (image.getAttribute('src') !== path) image.setAttribute('src', path);
  if (hasClass(image, 'hd-crop')) image.style.backgroundImage = 'url("' + path + '")';
}

function prepareCroppedPhotos() {
  var images = document.querySelectorAll('img.hd-crop[src]');
  for (var i = 0; i < images.length; i++) {
    setPhoto(images[i], images[i].getAttribute('src'));
  }
}

prepareCroppedPhotos();
