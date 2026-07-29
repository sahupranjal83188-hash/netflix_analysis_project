// ── NETFLIX ANALYTICS APPLICATION LOGIC ──

let rawData = [];
let chartInstances = {};

// Chart Color Palette Constants
const COLOR_RED = '#E50914';
const COLOR_GREEN = '#46d369';
const COLOR_BLUE = '#38bdf8';
const COLOR_PURPLE = '#a855f7';
const COLOR_CARD_BG = '#1f1f1f';
const COLOR_TEXT = '#ffffff';
const COLOR_TEXT_MUTED = '#a3a3a3';
const COLOR_GRID = '#333333';

// ── INITIALIZATION ──
document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  loadDataset();
  setupEventListeners();
});

// ── NAVIGATION & TABS ──
function setupNavigation() {
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const pageHeading = document.getElementById('page-heading');
  const pageSubheading = document.getElementById('page-subheading');

  const titles = {
    'tab-overview': { heading: '🎬 Overview Dashboard', sub: 'Netflix Titles Dataset Summary' },
    'tab-trends': { heading: '📊 Content Trends', sub: 'Movies & TV Shows Rating Distribution' },
    'tab-country': { heading: '🌍 Country Analysis', sub: 'Geographic Breakdown of Content Production' },
    'tab-year': { heading: '📅 Release Year Analysis', sub: 'Historical Timeline & Release Trends' },
    'tab-genre': { heading: '🎭 Genre Trends', sub: 'Top Categorization & Genre Analysis' },
    'tab-explorer': { heading: '🔎 Data Explorer', sub: 'Interactive Search, Filter & Dataset Table' },
    'tab-add': { heading: '➕ Add New Entry', sub: 'Append Titles & Export Updated Dataset' }
  };

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      navBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const pane = document.getElementById(targetTab);
      if (pane) pane.classList.add('active');

      if (titles[targetTab]) {
        pageHeading.textContent = titles[targetTab].heading;
        pageSubheading.textContent = titles[targetTab].sub;
      }
    });
  });
}

// ── LOAD DATASET ──
function loadDataset() {
  const badge = document.getElementById('data-count-badge');
  badge.textContent = 'Loading CSV...';

  Papa.parse('netflix_titles.csv', {
    download: true,
    header: true,
    skipEmptyLines: true,
    complete: (results) => {
      rawData = results.data;
      badge.textContent = `${rawData.length.toLocaleString()} Titles Loaded`;
      initDashboard();
    },
    error: (err) => {
      console.error('Error loading CSV:', err);
      badge.textContent = 'CSV Load Error';
    }
  });
}

// ── DASHBOARD INITIALIZATION ──
function initDashboard() {
  renderOverview();
  renderContentTrends();
  renderCountryAnalysis();
  renderReleaseYear();
  renderGenreTrends();
  populateRatingFilter();
  renderExplorerTable();
}

// ── TAB 1: OVERVIEW ──
function renderOverview() {
  const total = rawData.length;
  const movies = rawData.filter(d => d.type === 'Movie').length;
  const shows = rawData.filter(d => d.type === 'TV Show').length;

  // Extract unique countries
  const countrySet = new Set();
  rawData.forEach(d => {
    if (d.country) {
      d.country.split(', ').forEach(c => countrySet.add(c.trim()));
    }
  });

  document.getElementById('kpi-total').textContent = total.toLocaleString();
  document.getElementById('kpi-movies').textContent = movies.toLocaleString();
  document.getElementById('kpi-shows').textContent = shows.toLocaleString();
  document.getElementById('kpi-countries').textContent = countrySet.size.toLocaleString();

  // Content Split Chart (Donut)
  createChart('chart-content-split', 'doughnut', {
    labels: ['Movies', 'TV Shows'],
    datasets: [{
      data: [movies, shows],
      backgroundColor: [COLOR_RED, COLOR_GREEN],
      borderWidth: 0
    }]
  }, {
    plugins: {
      legend: { labels: { color: COLOR_TEXT, font: { family: 'Inter', size: 13 } } }
    }
  });

  // Top 10 Countries Chart
  const countryCounts = {};
  rawData.forEach(d => {
    if (d.country) {
      d.country.split(', ').forEach(c => {
        const country = c.trim();
        if (country) countryCounts[country] = (countryCounts[country] || 0) + 1;
      });
    }
  });

  const sortedCountries = Object.entries(countryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  createChart('chart-top-countries', 'bar', {
    labels: sortedCountries.map(c => c[0]),
    datasets: [{
      label: 'Titles Count',
      data: sortedCountries.map(c => c[1]),
      backgroundColor: COLOR_RED,
      borderRadius: 6
    }]
  }, {
    indexAxis: 'y',
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: COLOR_GRID }, ticks: { color: COLOR_TEXT_MUTED } },
      y: { grid: { display: false }, ticks: { color: COLOR_TEXT } }
    }
  });

  // Preview Table (First 10 rows)
  const tbody = document.querySelector('#preview-table tbody');
  tbody.innerHTML = '';
  rawData.slice(0, 10).forEach(item => {
    const tr = document.createElement('tr');
    const badgeClass = item.type === 'Movie' ? 'badge-movie' : 'badge-tv';
    tr.innerHTML = `
      <td>${item.show_id || ''}</td>
      <td><span class="badge ${badgeClass}">${item.type || ''}</span></td>
      <td><strong>${item.title || ''}</strong></td>
      <td>${item.director || 'N/A'}</td>
      <td>${item.country || 'N/A'}</td>
      <td>${item.release_year || ''}</td>
      <td>${item.rating || 'N/A'}</td>
    `;
    tbody.appendChild(tr);
  });
}

// ── TAB 2: CONTENT TRENDS ──
function renderContentTrends() {
  const movieRatings = {};
  const tvRatings = {};

  rawData.forEach(d => {
    const rating = d.rating || 'Unknown';
    if (d.type === 'Movie') movieRatings[rating] = (movieRatings[rating] || 0) + 1;
    else if (d.type === 'TV Show') tvRatings[rating] = (tvRatings[rating] || 0) + 1;
  });

  const mLabels = Object.keys(movieRatings);
  const mValues = Object.values(movieRatings);

  createChart('chart-movie-ratings', 'line', {
    labels: mLabels,
    datasets: [{
      label: 'Movies',
      data: mValues,
      borderColor: COLOR_RED,
      backgroundColor: 'rgba(229, 9, 20, 0.2)',
      fill: true,
      tension: 0.3,
      pointRadius: 5
    }]
  }, {
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: COLOR_GRID }, ticks: { color: COLOR_TEXT } },
      y: { grid: { color: COLOR_GRID }, ticks: { color: COLOR_TEXT_MUTED } }
    }
  });

  const tLabels = Object.keys(tvRatings);
  const tValues = Object.values(tvRatings);

  createChart('chart-tv-ratings', 'line', {
    labels: tLabels,
    datasets: [{
      label: 'TV Shows',
      data: tValues,
      borderColor: COLOR_GREEN,
      backgroundColor: 'rgba(70, 211, 105, 0.2)',
      fill: true,
      tension: 0.3,
      pointRadius: 5
    }]
  }, {
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: COLOR_GRID }, ticks: { color: COLOR_TEXT } },
      y: { grid: { color: COLOR_GRID }, ticks: { color: COLOR_TEXT_MUTED } }
    }
  });

  // Render Sample Tables
  const mBody = document.querySelector('#movies-sample-table tbody');
  mBody.innerHTML = '';
  rawData.filter(d => d.type === 'Movie').slice(0, 15).forEach(m => {
    mBody.innerHTML += `<tr><td>${m.title}</td><td>${m.rating || 'N/A'}</td><td>${m.duration || 'N/A'}</td></tr>`;
  });

  const tBody = document.querySelector('#tv-sample-table tbody');
  tBody.innerHTML = '';
  rawData.filter(d => d.type === 'TV Show').slice(0, 15).forEach(t => {
    tBody.innerHTML += `<tr><td>${t.title}</td><td>${t.rating || 'N/A'}</td><td>${t.duration || 'N/A'}</td></tr>`;
  });
}

// ── TAB 3: COUNTRY ANALYSIS ──
function renderCountryAnalysis() {
  const slider = document.getElementById('country-slider');
  const sliderVal = document.getElementById('country-slider-val');
  const topN = parseInt(slider.value);
  sliderVal.textContent = topN;

  const countryData = {};
  rawData.forEach(d => {
    if (d.country) {
      d.country.split(', ').forEach(c => {
        const country = c.trim();
        if (!country) return;
        if (!countryData[country]) countryData[country] = { movies: 0, shows: 0, total: 0 };
        if (d.type === 'Movie') countryData[country].movies++;
        else if (d.type === 'TV Show') countryData[country].shows++;
        countryData[country].total++;
      });
    }
  });

  const sortedCountries = Object.entries(countryData)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, topN);

  const labels = sortedCountries.map(c => c[0]);
  const movieCounts = sortedCountries.map(c => c[1].movies);
  const showCounts = sortedCountries.map(c => c[1].shows);

  createChart('chart-country-comparison', 'line', {
    labels: labels,
    datasets: [
      { label: 'Movies', data: movieCounts, borderColor: COLOR_RED, backgroundColor: COLOR_RED, tension: 0.2 },
      { label: 'TV Shows', data: showCounts, borderColor: COLOR_GREEN, backgroundColor: COLOR_GREEN, tension: 0.2 }
    ]
  }, {
    plugins: { legend: { labels: { color: COLOR_TEXT } } },
    scales: {
      x: { grid: { color: COLOR_GRID }, ticks: { color: COLOR_TEXT, maxRotation: 45 } },
      y: { grid: { color: COLOR_GRID }, ticks: { color: COLOR_TEXT_MUTED } }
    }
  });

  // Populate Table
  const tbody = document.querySelector('#country-stats-table tbody');
  tbody.innerHTML = '';
  sortedCountries.forEach(([country, stats]) => {
    tbody.innerHTML += `
      <tr>
        <td><strong>${country}</strong></td>
        <td>${stats.movies.toLocaleString()}</td>
        <td>${stats.shows.toLocaleString()}</td>
        <td><strong>${stats.total.toLocaleString()}</strong></td>
      </tr>
    `;
  });
}

// ── TAB 4: RELEASE YEAR ──
function renderReleaseYear() {
  const slider = document.getElementById('year-slider');
  const sliderVal = document.getElementById('year-slider-val');
  const startYear = parseInt(slider.value);
  sliderVal.textContent = `${startYear} - 2021`;

  const filtered = rawData.filter(d => parseInt(d.release_year) >= startYear);
  const years = {};

  filtered.forEach(d => {
    const yr = d.release_year;
    if (!yr) return;
    if (!years[yr]) years[yr] = { movies: 0, shows: 0 };
    if (d.type === 'Movie') years[yr].movies++;
    else if (d.type === 'TV Show') years[yr].shows++;
  });

  const sortedYears = Object.keys(years).sort((a, b) => a - b);
  const moviesByYr = sortedYears.map(y => years[y].movies);
  const showsByYr = sortedYears.map(y => years[y].shows);

  createChart('chart-release-year', 'line', {
    labels: sortedYears,
    datasets: [
      { label: 'Movies', data: moviesByYr, borderColor: COLOR_RED, backgroundColor: 'rgba(229, 9, 20, 0.1)', fill: true, tension: 0.3 },
      { label: 'TV Shows', data: showsByYr, borderColor: COLOR_GREEN, backgroundColor: 'rgba(70, 211, 105, 0.1)', fill: true, tension: 0.3 }
    ]
  }, {
    plugins: { legend: { labels: { color: COLOR_TEXT } } },
    scales: {
      x: { grid: { color: COLOR_GRID }, ticks: { color: COLOR_TEXT } },
      y: { grid: { color: COLOR_GRID }, ticks: { color: COLOR_TEXT_MUTED } }
    }
  });
}

// ── TAB 5: GENRE TRENDS ──
function renderGenreTrends() {
  const slider = document.getElementById('genre-slider');
  const sliderVal = document.getElementById('genre-slider-val');
  const topN = parseInt(slider.value);
  sliderVal.textContent = topN;

  const genreCounts = {};
  rawData.forEach(d => {
    if (d.listed_in) {
      d.listed_in.split(', ').forEach(g => {
        const genre = g.trim();
        if (genre) genreCounts[genre] = (genreCounts[genre] || 0) + 1;
      });
    }
  });

  const sortedGenres = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN);

  const labels = sortedGenres.map(g => g[0]);
  const values = sortedGenres.map(g => g[1]);

  createChart('chart-genres', 'bar', {
    labels: labels,
    datasets: [{
      label: 'Titles Count',
      data: values,
      backgroundColor: COLOR_RED,
      borderRadius: 6
    }]
  }, {
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: COLOR_TEXT, maxRotation: 45 } },
      y: { grid: { color: COLOR_GRID }, ticks: { color: COLOR_TEXT_MUTED } }
    }
  });

  // Table
  const tbody = document.querySelector('#genre-table tbody');
  tbody.innerHTML = '';
  sortedGenres.forEach(([genre, count], idx) => {
    tbody.innerHTML += `
      <tr>
        <td>#${idx + 1}</td>
        <td><strong>${genre}</strong></td>
        <td>${count.toLocaleString()}</td>
      </tr>
    `;
  });
}

// ── TAB 6: DATA EXPLORER & PAGINATION ──
let currentPage = 1;
const pageSize = 20;

function populateRatingFilter() {
  const ratingSelect = document.getElementById('explorer-rating');
  const ratings = new Set();
  rawData.forEach(d => { if (d.rating) ratings.add(d.rating); });
  
  ratingSelect.innerHTML = '<option value="All">All Ratings</option>';
  Array.from(ratings).sort().forEach(r => {
    ratingSelect.innerHTML += `<option value="${r}">${r}</option>`;
  });
}

function renderExplorerTable() {
  const searchTerm = document.getElementById('explorer-search').value.toLowerCase();
  const typeFilter = document.getElementById('explorer-type').value;
  const ratingFilter = document.getElementById('explorer-rating').value;

  const filtered = rawData.filter(item => {
    const matchesSearch = !searchTerm || (
      (item.title && item.title.toLowerCase().includes(searchTerm)) ||
      (item.director && item.director.toLowerCase().includes(searchTerm)) ||
      (item.cast && item.cast.toLowerCase().includes(searchTerm)) ||
      (item.description && item.description.toLowerCase().includes(searchTerm))
    );
    const matchesType = typeFilter === 'All' || item.type === typeFilter;
    const matchesRating = ratingFilter === 'All' || item.rating === ratingFilter;

    return matchesSearch && matchesType && matchesRating;
  });

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  const startIdx = (currentPage - 1) * pageSize;
  const pageItems = filtered.slice(startIdx, startIdx + pageSize);

  const tbody = document.querySelector('#explorer-table tbody');
  tbody.innerHTML = '';

  pageItems.forEach(item => {
    const tr = document.createElement('tr');
    const badgeClass = item.type === 'Movie' ? 'badge-movie' : 'badge-tv';
    tr.innerHTML = `
      <td><span class="badge ${badgeClass}">${item.type || ''}</span></td>
      <td><strong>${item.title || ''}</strong></td>
      <td>${item.director || 'N/A'}</td>
      <td>${item.country || 'N/A'}</td>
      <td>${item.release_year || ''}</td>
      <td>${item.rating || 'N/A'}</td>
      <td>${item.duration || 'N/A'}</td>
      <td>${item.listed_in || 'N/A'}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('pagination-info').textContent = 
    `Showing ${filtered.length === 0 ? 0 : startIdx + 1} - ${Math.min(startIdx + pageSize, filtered.length)} of ${filtered.length.toLocaleString()} items`;

  document.getElementById('prev-page-btn').disabled = currentPage === 1;
  document.getElementById('next-page-btn').disabled = currentPage >= totalPages;
}

// ── EVENT LISTENERS ──
function setupEventListeners() {
  // Sliders
  document.getElementById('country-slider').addEventListener('input', renderCountryAnalysis);
  document.getElementById('year-slider').addEventListener('input', renderReleaseYear);
  document.getElementById('genre-slider').addEventListener('input', renderGenreTrends);

  // Data Explorer filters
  document.getElementById('explorer-search').addEventListener('input', () => { currentPage = 1; renderExplorerTable(); });
  document.getElementById('explorer-type').addEventListener('change', () => { currentPage = 1; renderExplorerTable(); });
  document.getElementById('explorer-rating').addEventListener('change', () => { currentPage = 1; renderExplorerTable(); });

  // Pagination buttons
  document.getElementById('prev-page-btn').addEventListener('click', () => {
    if (currentPage > 1) { currentPage--; renderExplorerTable(); }
  });
  document.getElementById('next-page-btn').addEventListener('click', () => {
    currentPage++; renderExplorerTable();
  });

  // Reload button
  document.getElementById('reload-btn').addEventListener('click', loadDataset);

  // Form submit (Add Entry)
  document.getElementById('add-entry-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newEntry = {
      show_id: document.getElementById('input-show-id').value,
      type: document.getElementById('input-type').value,
      title: document.getElementById('input-title').value,
      director: document.getElementById('input-director').value,
      cast: document.getElementById('input-cast').value,
      country: document.getElementById('input-country').value,
      date_added: document.getElementById('input-date-added').value,
      release_year: document.getElementById('input-release-year').value,
      rating: document.getElementById('input-rating').value,
      duration: document.getElementById('input-duration').value,
      listed_in: document.getElementById('input-listed-in').value,
      description: document.getElementById('input-description').value
    };

    rawData.unshift(newEntry);
    alert(`Success! "${newEntry.title}" has been added to the dataset.`);
    document.getElementById('add-entry-form').reset();
    initDashboard();
  });

  // Downloads
  document.getElementById('download-updated-csv').addEventListener('click', () => exportCSV(rawData, 'netflix_titles_updated.csv'));
  document.getElementById('export-filtered-csv').addEventListener('click', () => exportCSV(rawData, 'netflix_titles_filtered.csv'));
  document.getElementById('download-year-csv').addEventListener('click', () => exportCSV(rawData, 'netflix_release_years.csv'));
}

// ── CHART CREATION HELPER ──
function createChart(canvasId, type, data, options = {}) {
  if (chartInstances[canvasId]) {
    chartInstances[canvasId].destroy();
  }

  const ctx = document.getElementById(canvasId).getContext('2d');
  chartInstances[canvasId] = new Chart(ctx, {
    type: type,
    data: data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      ...options
    }
  });
}

// ── CSV EXPORT HELPER ──
function exportCSV(array, filename) {
  if (!array || !array.length) return;
  const csv = Papa.unparse(array);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
