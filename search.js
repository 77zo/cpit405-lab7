const form = document.querySelector('form');
const statusLine = document.querySelector('[role=status]');
function xhr(url, headers) {
  return new Promise((resolve,reject) => {
    const request = new XMLHttpRequest();
    request.open('GET',url);
    request.setRequestHeader('Authorization', headers.Authorization);
    request.responseType = 'json';
    request.onload = () => request.status === 200 ? resolve(request.response) : reject(Error('HTTP ' + request.status));
    request.onerror = () => reject(Error('Network error'));
    request.send();
  });
}
function check(response) {
  if (!response.ok) throw Error('HTTP ' + response.status);
  return response.json();
}
function withPromises(url, headers) { return fetch(url,{headers}).then(check); }
async function withAwait(url, headers) { const response = await fetch(url,{headers}); return await check(response); }
const methods = [xhr, withPromises, withAwait];
form.onsubmit = async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  const gallery = document.querySelector('#photos');
  button.disabled = true;
  gallery.replaceChildren();
  statusLine.textContent = 'Searching…';
  try {
    const url = new URL('https://api.unsplash.com/search/photos');
    url.searchParams.set('query', document.querySelector('#query').value.trim());
    const headers = {Authorization: 'Client-ID ' + document.querySelector('#key').value.trim()};
    const data = await methods[document.querySelector('#method').selectedIndex](url, headers);
    for (const photo of data.results) {
      const figure = document.createElement('figure');
      const img = document.createElement('img');
      img.src = photo.urls.small;
      img.alt = photo.alt_description || 'Unsplash photograph';
      const caption = document.createElement('figcaption');
      const author = document.createElement('a');
      author.href = photo.user.links.html + '?utm_source=cpit405_lab&utm_medium=referral';
      author.textContent = photo.user.name;
      const source = document.createElement('a');
      source.href = 'https://unsplash.com/?utm_source=cpit405_lab&utm_medium=referral';
      source.textContent = 'Unsplash';
      caption.append('Photo by ',author,' on ',source);
      figure.append(img,caption);
      gallery.append(figure);
    }
    statusLine.textContent = data.results.length + ' photos shown.';
  } catch (error) { statusLine.textContent = 'Search failed: ' + error.message; }
  finally { button.disabled = false; }
};
