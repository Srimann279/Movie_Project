const API_KEY = '581144cc';
const BASE_URL = 'https://www.omdbapi.com/';

const qInput = document.getElementById('query');
const typeSelect = document.getElementById('type');
const yearInput = document.getElementById('year');
const searchBtn = document.getElementById('searchBtn');
const resultsEl = document.getElementById('results');
const statusEl = document.getElementById('status');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const pageInfo = document.getElementById('pageInfo');

let currentPage = 1;
let totalPages = 0;
let lastQuery = '';

function buildUrl(params = {}) {
  const url = new URL(BASE_URL);
  url.searchParams.set('apikey', API_KEY);
  Object.keys(params).forEach(k => {
    if (params[k]) url.searchParams.set(k, params[k]);
  });
  return url.toString();
}

function showMessage(msg, error = false) {
  resultsEl.innerHTML = `<div class="${error ? 'err' : 'muted'}">${msg}</div>`;
  pageInfo.textContent = 'Page 0 of 0';
  prevBtn.disabled = nextBtn.disabled = true;
}

function renderResults(list) {
  resultsEl.innerHTML = '';
  list.forEach(item => {
    const el = document.createElement('div');
    el.className = 'card-item';

    const img = document.createElement('img');
    img.className = 'poster';
    img.src = item.Poster !== 'N/A'
      ? item.Poster
      : 'https://via.placeholder.com/300x450?text=No+Poster';
    img.alt = item.Title;

    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = item.Title;

    const sub = document.createElement('div');
    sub.className = 'subtitle';
    sub.textContent = `${item.Year} • ${item.Type}`;

    el.append(img, title, sub);

    el.onclick = () =>
      window.open(`https://www.imdb.com/title/${item.imdbID}/`, '_blank');

    resultsEl.appendChild(el);
  });
}

async function searchMovies(page = 1) {
  const query = qInput.value.trim();
  if (!query) {
    showMessage('Please enter a movie name');
    return;
  }

  statusEl.textContent = 'Searching...';

  try {
    const url = buildUrl({
      s: query,
      page,
      type: typeSelect.value,
      y: yearInput.value
    });

    const res = await fetch(url);
    const data = await res.json();

    if (data.Response === 'False') {
      showMessage(data.Error, true);
      statusEl.textContent = '';
      return;
    }

    totalPages = Math.ceil(data.totalResults / 10);
    currentPage = page;
    lastQuery = query;

    renderResults(data.Search);
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;
    statusEl.textContent = '';

  } catch {
    showMessage('Something went wrong', true);
    statusEl.textContent = '';
  }
}

searchBtn.onclick = () => searchMovies(1);
prevBtn.onclick = () => searchMovies(currentPage - 1);
nextBtn.onclick = () => searchMovies(currentPage + 1);
