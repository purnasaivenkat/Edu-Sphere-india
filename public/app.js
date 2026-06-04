/* ==========================================================================
   EDUSPHERE INDIA - FRONTEND INTERACTION ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // State management
  let activeTab = 'explore';
  let compareList = []; // Max 3 college IDs
  let shortlist = JSON.parse(localStorage.getItem('shortlistedColleges')) || [];
  
  // API endpoints config
  const API_URL = ''; // Relative path since frontend is served statically by the Express app

  // DOM Elements
  const navLinks = document.querySelectorAll('.nav-link');
  const tabPanels = document.querySelectorAll('.tab-panel');
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  
  // Explore Tab elements
  const searchInput = document.getElementById('hero-search-input');
  const searchBtn = document.getElementById('hero-search-btn');
  const streamSelect = document.getElementById('filter-stream');
  const stateSelect = document.getElementById('filter-state');
  const feeRange = document.getElementById('filter-fees');
  const feeValue = document.getElementById('fees-value');
  const rankRange = document.getElementById('filter-rank');
  const rankValue = document.getElementById('rank-value');
  const clearFiltersBtn = document.getElementById('clear-filters');
  const resetFiltersBtn = document.getElementById('reset-filters-btn');
  const sortSelect = document.getElementById('sort-select');
  const resultsCount = document.getElementById('results-count');
  const collegeGrid = document.getElementById('college-grid');
  const loader = document.getElementById('loader');
  const emptyState = document.getElementById('empty-state');
  const heroBanner = document.getElementById('hero-banner');

  // Compare elements
  const compareBar = document.getElementById('compare-bar');
  const compareCount = document.getElementById('compare-count');
  const compareThumbnails = document.getElementById('compare-thumbnails');
  const clearCompareBtn = document.getElementById('clear-compare-btn');
  const openCompareBtn = document.getElementById('open-compare-btn');
  const compareModal = document.getElementById('compare-modal');
  const closeCompareModal = document.getElementById('close-compare-modal');
  const compareTableHead = document.getElementById('compare-table-head');
  const compareTableBody = document.getElementById('compare-table-body');

  // Details Modal elements
  const detailsModal = document.getElementById('details-modal');
  const closeDetailsModal = document.getElementById('close-details-modal');
  const modalCollegeName = document.getElementById('modal-college-name');
  const modalCollegeLocation = document.getElementById('modal-college-location');
  const modalCollegeImage = document.getElementById('modal-college-image');
  const modalCollegeType = document.getElementById('modal-college-type');
  const modalCollegeRank = document.getElementById('modal-college-rank');
  const modalCollegeRating = document.getElementById('modal-college-rating');
  const modalCollegeDesc = document.getElementById('modal-college-desc');
  const modalCoursesTbody = document.getElementById('modal-courses-tbody');
  const modalAvgPackage = document.getElementById('modal-avg-package');
  const modalHighPackage = document.getElementById('modal-high-package');
  const modalRecruiters = document.getElementById('modal-recruiters');
  const modalFacilities = document.getElementById('modal-facilities-container');
  const modalEmail = document.getElementById('modal-contact-email');
  const modalPhone = document.getElementById('modal-contact-phone');
  const modalWeb = document.getElementById('modal-contact-web');
  const modalAddress = document.getElementById('modal-contact-address');
  
  // Enquiry Form
  const enquiryForm = document.getElementById('enquiry-form');
  const enquiryCollegeId = document.getElementById('enquiry-college-id');
  const enquirySuccess = document.getElementById('enquiry-success');

  // Predictor elements
  const predictorForm = document.getElementById('predictor-form');
  const predictExam = document.getElementById('predict-exam');
  const predictScore = document.getElementById('predict-score');
  const predictStream = document.getElementById('predict-stream');
  const predictorResults = document.getElementById('predictor-results');
  const dreamList = document.getElementById('dream-list');
  const reachList = document.getElementById('reach-list');
  const safeList = document.getElementById('safe-list');
  const scoreLabel = document.getElementById('score-label');
  const scoreHelp = document.getElementById('score-help');

  // Shortlist Tab elements
  const shortlistGrid = document.getElementById('shortlist-grid');
  const shortlistEmpty = document.getElementById('shortlist-empty');
  const goExploreBtn = document.getElementById('go-explore-btn');

  // Initialize
  initApp();

  function initApp() {
    setupTheme();
    updateShortlistCount();
    fetchColleges();
    setupEventListeners();
  }

  // ==========================================================================
  // THEME MANAGEMENT
  // ==========================================================================
  function setupTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
  }

  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
  }

  function updateThemeIcon(theme) {
    if (theme === 'dark') {
      themeIcon.setAttribute('data-lucide', 'sun');
    } else {
      themeIcon.setAttribute('data-lucide', 'moon');
    }
    lucide.createIcons();
  }

  // ==========================================================================
  // TAB NAVIGATION
  // ==========================================================================
  function switchTab(tabId) {
    activeTab = tabId;
    
    // Update navbar buttons
    navLinks.forEach(link => {
      if (link.getAttribute('data-tab') === tabId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Update panels
    tabPanels.forEach(panel => {
      if (panel.id === `${tabId}-tab`) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });

    // Show/Hide hero banner based on explore page
    if (tabId === 'explore') {
      heroBanner.classList.remove('hidden');
    } else {
      heroBanner.classList.add('hidden');
    }

    // Tab-specific loads
    if (tabId === 'shortlist') {
      renderShortlist();
    }
  }

  // ==========================================================================
  // API FETCH & RENDER (Explore Page)
  // ==========================================================================
  async function fetchColleges() {
    loader.classList.remove('hidden');
    collegeGrid.classList.add('hidden');
    emptyState.classList.add('hidden');

    try {
      // Gather parameters
      const search = searchInput.value.trim();
      const stream = streamSelect.value;
      const state = stateSelect.value;
      const maxFees = feeRange.value;
      const maxRank = rankRange.value;
      
      // Handle checkboxes for Type
      const typeCheckboxes = document.querySelectorAll('input[name="type"]:checked');
      const types = Array.from(typeCheckboxes).map(cb => cb.value);

      // Build Query URL
      let queryParams = [];
      if (search) queryParams.push(`search=${encodeURIComponent(search)}`);
      if (stream) queryParams.push(`stream=${encodeURIComponent(stream)}`);
      if (state) queryParams.push(`state=${encodeURIComponent(state)}`);
      if (maxFees && maxFees < 2500000) queryParams.push(`maxFees=${maxFees}`);
      if (maxRank && maxRank < 100) queryParams.push(`maxRank=${maxRank}`);

      // We filter types on client side or pass to backend. Let's filter types on client side to keep query building simple.
      const url = `/api/colleges?${queryParams.join('&')}`;
      const response = await fetch(url);
      let data = await response.json();

      // Client-side filtering for Institution Type (Public, Private, Autonomous)
      if (types.length > 0) {
        data = data.filter(col => types.includes(col.type));
      } else {
        data = []; // No type checked, so show nothing
      }

      // Sort data
      sortCollegesData(data);

      renderCollegeGrid(data);
    } catch (err) {
      console.error('Error loading colleges:', err);
      collegeGrid.innerHTML = `<p class="error-msg">An error occurred while loading colleges. Please try again later.</p>`;
      loader.classList.add('hidden');
      collegeGrid.classList.remove('hidden');
    }
  }

  function sortCollegesData(data) {
    const val = sortSelect.value;
    if (val === 'rank-asc') {
      data.sort((a, b) => (a.nirf_rank || 1000) - (b.nirf_rank || 1000));
    } else if (val === 'rating-desc') {
      data.sort((a, b) => b.rating - a.rating);
    } else if (val === 'fees-asc') {
      // Sort based on Average fees or max fees (using NIRF rank as secondary sort)
      data.sort((a, b) => (a.nirf_rank || 1000) - (b.nirf_rank || 1000));
    } else if (val === 'package-desc') {
      data.sort((a, b) => (b.average_package || 0) - (a.average_package || 0));
    }
  }

  function renderCollegeGrid(colleges) {
    loader.classList.add('hidden');
    collegeGrid.innerHTML = '';
    
    resultsCount.textContent = colleges.length;

    if (colleges.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }

    colleges.forEach(col => {
      const card = createCollegeCard(col);
      collegeGrid.appendChild(card);
    });

    collegeGrid.classList.remove('hidden');
    lucide.createIcons();
  }

  function createCollegeCard(col) {
    const card = document.createElement('article');
    card.className = 'college-card';
    card.setAttribute('data-id', col.id);

    const isBookmarked = shortlist.includes(col.id);
    const isCompared = compareList.includes(col.id);

    card.innerHTML = `
      <div class="card-img-wrapper">
        <img src="${col.image_url || 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600&auto=format&fit=crop'}" alt="${col.name}">
        <button class="card-bookmark-btn ${isBookmarked ? 'active' : ''}" title="Add to Shortlist">
          <i data-lucide="bookmark" ${isBookmarked ? 'fill="currentColor"' : ''}></i>
        </button>
        <div class="card-badges">
          <span class="badge type-badge">${col.type}</span>
          ${col.nirf_rank ? `<span class="badge rank-badge">NIRF #${col.nirf_rank}</span>` : ''}
          <span class="badge rating-badge">★ ${col.rating}</span>
        </div>
      </div>
      <div class="card-content">
        <h3>${col.name}</h3>
        <p class="card-location"><i data-lucide="map-pin"></i> ${col.city}, ${col.state}</p>
        <p class="card-desc">${col.description || 'No description available.'}</p>
        
        <div class="card-stats">
          <div class="stat-box">
            <span>Avg Package</span>
            <span>${col.average_package ? `${col.average_package} LPA` : 'N/A'}</span>
          </div>
          <div class="stat-box">
            <span>Highest Package</span>
            <span>${col.highest_package ? `${col.highest_package} LPA` : 'N/A'}</span>
          </div>
        </div>

        <div class="card-actions">
          <label class="card-compare-label">
            <input type="checkbox" class="compare-checkbox" value="${col.id}" ${isCompared ? 'checked' : ''}>
            Compare
          </label>
          <button class="btn-primary view-details-btn">View Details</button>
        </div>
      </div>
    `;

    // Event listeners for card buttons
    const bookmarkBtn = card.querySelector('.card-bookmark-btn');
    bookmarkBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleShortlist(col.id, bookmarkBtn);
    });

    const viewDetailsBtn = card.querySelector('.view-details-btn');
    viewDetailsBtn.addEventListener('click', () => {
      openCollegeDetails(col.id);
    });

    const compareCheckbox = card.querySelector('.compare-checkbox');
    compareCheckbox.addEventListener('change', (e) => {
      handleCompareToggle(col.id, compareCheckbox.checked, col.name);
    });

    return card;
  }

  // ==========================================================================
  // COLLEGE DETAIL MODAL & ENQUIRY
  // ==========================================================================
  async function openCollegeDetails(collegeId) {
    try {
      const response = await fetch(`/api/colleges/${collegeId}`);
      const col = await response.json();

      modalCollegeName.textContent = col.name;
      modalCollegeLocation.innerHTML = `<i data-lucide="map-pin"></i> ${col.city}, ${col.state}`;
      modalCollegeImage.src = col.image_url || 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600&auto=format&fit=crop';
      modalCollegeType.textContent = col.type;
      modalCollegeRank.textContent = col.nirf_rank ? `NIRF Rank: ${col.nirf_rank}` : 'NIRF Rank: N/A';
      modalCollegeRating.textContent = `★ ${col.rating}`;
      modalCollegeDesc.textContent = col.description || 'No description available.';

      // Reset Enquiry State
      enquiryCollegeId.value = col.id;
      enquiryForm.classList.remove('hidden');
      enquirySuccess.classList.add('hidden');
      enquiryForm.reset();

      // Populate Placements
      modalAvgPackage.textContent = col.placements?.average_package ? `${col.placements.average_package} LPA` : 'N/A';
      modalHighPackage.textContent = col.placements?.highest_package ? `${col.placements.highest_package} LPA` : 'N/A';
      modalRecruiters.textContent = col.placements?.top_recruiters || 'Contact university for placement records.';

      // Populate Facilities
      modalFacilities.innerHTML = '';
      if (col.facilities && col.facilities.length > 0) {
        col.facilities.forEach(fac => {
          const item = document.createElement('div');
          item.className = 'facility-item';
          
          let icon = 'check';
          if (fac.toLowerCase().includes('wifi')) icon = 'wifi';
          else if (fac.toLowerCase().includes('hostel')) icon = 'home';
          else if (fac.toLowerCase().includes('library')) icon = 'book';
          else if (fac.toLowerCase().includes('gym')) icon = 'dumbbell';
          else if (fac.toLowerCase().includes('sport')) icon = 'dribbble';
          else if (fac.toLowerCase().includes('hospital')) icon = 'heart-pulse';
          else if (fac.toLowerCase().includes('lab')) icon = 'flask-conical';
          else if (fac.toLowerCase().includes('cafeteria')) icon = 'coffee';

          item.innerHTML = `<i data-lucide="${icon}"></i> <span>${fac}</span>`;
          modalFacilities.appendChild(item);
        });
      } else {
        modalFacilities.innerHTML = '<p class="text-muted">No facility listings recorded.</p>';
      }

      // Populate Contact Details
      modalEmail.textContent = col.contact?.email || 'N/A';
      modalEmail.href = col.contact?.email ? `mailto:${col.contact.email}` : '';
      modalPhone.textContent = col.contact?.phone || 'N/A';
      modalWeb.textContent = col.contact?.website || 'N/A';
      modalWeb.href = col.contact?.website || '#';
      modalAddress.textContent = col.contact?.address || 'N/A';

      // Populate Courses Table
      modalCoursesTbody.innerHTML = '';
      if (col.courses && col.courses.length > 0) {
        col.courses.forEach(crs => {
          const row = document.createElement('tr');
          row.innerHTML = `
            <td><strong>${crs.name}</strong></td>
            <td><span class="badge">${crs.level}</span></td>
            <td>${crs.duration} Years</td>
            <td><strong>₹${crs.annual_fees.toLocaleString('en-IN')}</strong></td>
            <td><small>${crs.eligibility || 'N/A'}</small></td>
          `;
          modalCoursesTbody.appendChild(row);
        });
      } else {
        modalCoursesTbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No courses listed at this moment.</td></tr>`;
      }

      // Display Modal
      detailsModal.classList.remove('hidden');
      document.body.style.overflow = 'hidden'; // Lock background scroll
      lucide.createIcons();
    } catch (err) {
      console.error('Error loading college details:', err);
      alert('Failed to retrieve college details. Please try again.');
    }
  }

  function closeCollegeDetails() {
    detailsModal.classList.add('hidden');
    document.body.style.overflow = ''; // Unlock scroll
  }

  // Submit Enquiry Handler
  enquiryForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const payload = {
      college_id: enquiryCollegeId.value,
      name: document.getElementById('enquiry-name').value,
      email: document.getElementById('enquiry-email').value,
      phone: document.getElementById('enquiry-phone').value,
      message: document.getElementById('enquiry-message').value
    };

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (data.success) {
        enquiryForm.classList.add('hidden');
        enquirySuccess.classList.remove('hidden');
      } else {
        alert(data.error || 'Failed to submit enquiry.');
      }
    } catch (err) {
      console.error('Error submitting enquiry:', err);
      alert('Error submitting enquiry. Check connection and try again.');
    }
  });

  // ==========================================================================
  // COMPARISON DRAWER & MATRIX TOOL
  // ==========================================================================
  function handleCompareToggle(id, isChecked, name) {
    if (isChecked) {
      if (compareList.length >= 3) {
        alert('You can compare a maximum of 3 colleges side-by-side.');
        // Uncheck the box in the DOM
        const checkbox = document.querySelector(`.college-card[data-id="${id}"] .compare-checkbox`);
        if (checkbox) checkbox.checked = false;
        return;
      }
      if (!compareList.includes(id)) {
        compareList.push(id);
      }
    } else {
      compareList = compareList.filter(item => item !== id);
    }
    
    updateCompareBar();
  }

  function updateCompareBar() {
    // Sync checkboxes across the grid
    document.querySelectorAll('.compare-checkbox').forEach(cb => {
      const id = parseInt(cb.value);
      cb.checked = compareList.includes(id);
    });

    if (compareList.length > 0) {
      compareBar.classList.remove('hidden');
      compareCount.textContent = `${compareList.length} / 3`;
      openCompareBtn.disabled = compareList.length < 2;

      // Populate Thumbnails inside bar
      renderCompareThumbnails();
    } else {
      compareBar.classList.add('hidden');
    }
  }

  async function renderCompareThumbnails() {
    compareThumbnails.innerHTML = '';
    
    // Fetch names of compared colleges (using cached DOM names or small query)
    for (const id of compareList) {
      const card = document.querySelector(`.college-card[data-id="${id}"]`);
      let name = '';
      if (card) {
        name = card.querySelector('h3').textContent;
      } else {
        // Fallback name matching from shortlist or api
        name = `College ID #${id}`;
      }

      // Shorten name if too long
      const displayName = name.length > 25 ? name.substring(0, 22) + '...' : name;

      const thumb = document.createElement('div');
      thumb.className = 'compare-thumb';
      thumb.innerHTML = `
        <span>${displayName}</span>
        <button class="remove-thumb-btn">&times;</button>
      `;

      thumb.querySelector('.remove-thumb-btn').addEventListener('click', () => {
        handleCompareToggle(id, false);
      });

      compareThumbnails.appendChild(thumb);
    }
  }

  function clearCompare() {
    compareList = [];
    updateCompareBar();
  }

  async function openCompareModal() {
    if (compareList.length < 2) return;

    try {
      const response = await fetch(`/api/colleges/compare?ids=${compareList.join(',')}`);
      const colleges = await response.json();

      // Create Table Headers
      compareTableHead.innerHTML = '<th>Comparison Fields</th>';
      colleges.forEach(col => {
        const th = document.createElement('th');
        th.innerHTML = `
          <div class="compare-table-college-card">
            <img src="${col.image_url || ''}" alt="${col.name}">
            <h4>${col.name}</h4>
            <button class="compare-remove-col-btn" data-id="${col.id}">Remove</button>
          </div>
        `;
        th.querySelector('.compare-remove-col-btn').addEventListener('click', () => {
          handleCompareToggle(col.id, false);
          // Refresh compare matrix modal
          if (compareList.length >= 2) {
            openCompareModal();
          } else {
            closeCompareModalView();
          }
        });
        compareTableHead.appendChild(th);
      });

      // Create Table Rows (NIRF Rank, Rating, Fees, Package, Facilities, Location, Website)
      compareTableBody.innerHTML = '';

      // NIRF Rank Row
      createCompareRow('NIRF ranking', col => col.nirf_rank ? `#${col.nirf_rank}` : 'N/A', colleges);
      
      // Rating Row
      createCompareRow('Rating Score', col => `★ ${col.rating}`, colleges);
      
      // City & State
      createCompareRow('Location', col => `${col.city}, ${col.state}`, colleges);

      // Institution Type
      createCompareRow('Type', col => col.type, colleges);

      // Package (Average)
      createCompareRow('Average Placement CTC', col => col.placements?.average_package ? `${col.placements.average_package} LPA` : 'N/A', colleges);

      // Package (Highest)
      createCompareRow('Highest Placement CTC', col => col.placements?.highest_package ? `${col.placements.highest_package} LPA` : 'N/A', colleges);

      // Courses Offered
      createCompareRow('Courses list', col => {
        if (col.courses && col.courses.length > 0) {
          const list = col.courses.slice(0, 3).map(c => `<li>${c.name}</li>`).join('');
          return `<ul class="bullet-list">${list}${col.courses.length > 3 ? '<li>+ more courses</li>' : ''}</ul>`;
        }
        return 'N/A';
      }, colleges);

      // Facilities Offered
      createCompareRow('Facilities', col => {
        if (col.facilities && col.facilities.length > 0) {
          return col.facilities.slice(0, 5).join(', ') + (col.facilities.length > 5 ? '...' : '');
        }
        return 'N/A';
      }, colleges);

      // Contact Numbers & Site
      createCompareRow('Website portal', col => col.contact?.website ? `<a href="${col.contact.website}" target="_blank">${col.contact.website.replace('https://', '').replace('www.', '')}</a>` : 'N/A', colleges);
      
      compareModal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    } catch (err) {
      console.error('Error populating comparison details:', err);
      alert('Could not generate comparison details.');
    }
  }

  function createCompareRow(label, valueExtractor, colleges) {
    const row = document.createElement('tr');
    row.innerHTML = `<td>${label}</td>`;
    colleges.forEach(col => {
      row.innerHTML += `<td>${valueExtractor(col)}</td>`;
    });
    compareTableBody.appendChild(row);
  }

  function closeCompareModalView() {
    compareModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // ==========================================================================
  // ADMISSION PREDICTOR TOOL
  // ==========================================================================
  predictExam.addEventListener('change', () => {
    const val = predictExam.value;
    if (val === 'JEE' || val === 'NEET') {
      scoreLabel.textContent = 'Your CRL Rank / Category Rank';
      predictScore.placeholder = 'e.g. 5000';
      predictScore.max = '';
      predictScore.min = '1';
      scoreHelp.textContent = 'Enter your numeric All India Rank (AIR) in the entrance exam.';
    } else if (val === '12th') {
      scoreLabel.textContent = 'Your 12th Board Score (Percentage)';
      predictScore.placeholder = 'e.g. 92.5';
      predictScore.max = '100';
      predictScore.min = '1';
      scoreHelp.textContent = 'Enter your best of 5 subjects board exam percentage score.';
    }
  });

  predictorForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const payload = {
      exam: predictExam.value,
      score: predictScore.value,
      stream: predictStream.value
    };

    try {
      const response = await fetch('/api/predictor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      renderPredictorResults(data);
    } catch (err) {
      console.error('Error predicting admissions:', err);
      alert('Could not calculate predictor scores. Try again later.');
    }
  });

  function renderPredictorResults(data) {
    dreamList.innerHTML = '';
    reachList.innerHTML = '';
    safeList.innerHTML = '';

    const populatePredictList = (container, list) => {
      if (!list || list.length === 0) {
        container.innerHTML = '<p class="text-muted text-center py-4">No colleges match this criteria.</p>';
        return;
      }
      
      list.forEach(col => {
        const item = document.createElement('div');
        item.className = 'predicted-college-item';
        item.innerHTML = `
          <div class="predicted-col-info">
            <h4>${col.name}</h4>
            <p><i data-lucide="map-pin"></i> ${col.city}, ${col.state} | NIRF Rank: ${col.nirf_rank || 'N/A'}</p>
          </div>
          <button class="btn-primary-outline btn-sm view-details-predicted" data-id="${col.id}">Details</button>
        `;

        item.querySelector('.view-details-predicted').addEventListener('click', () => {
          openCollegeDetails(col.id);
        });

        container.appendChild(item);
      });
    };

    populatePredictList(dreamList, data.dream);
    populatePredictList(reachList, data.reach);
    populatePredictList(safeList, data.safe);

    predictorResults.classList.remove('hidden');
    
    // Scroll results into view
    predictorResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
    lucide.createIcons();
  }

  // ==========================================================================
  // SHORTLIST/BOOKMARK MANAGEMENT
  // ==========================================================================
  function toggleShortlist(id, btnElement) {
    const idx = shortlist.indexOf(id);
    if (idx > -1) {
      shortlist.splice(idx, 1);
      if (btnElement) {
        btnElement.classList.remove('active');
        btnElement.innerHTML = '<i data-lucide="bookmark"></i>';
      }
    } else {
      shortlist.push(id);
      if (btnElement) {
        btnElement.classList.add('active');
        btnElement.innerHTML = '<i data-lucide="bookmark" fill="currentColor"></i>';
      }
    }
    
    localStorage.setItem('shortlistedColleges', JSON.stringify(shortlist));
    updateShortlistCount();
    lucide.createIcons();

    // If currently on shortlist tab, refresh lists
    if (activeTab === 'shortlist') {
      renderShortlist();
    }
  }

  function updateShortlistCount() {
    document.getElementById('shortlist-count').textContent = shortlist.length;
  }

  async function renderShortlist() {
    shortlistGrid.innerHTML = '';
    
    if (shortlist.length === 0) {
      shortlistEmpty.classList.remove('hidden');
      shortlistGrid.classList.add('hidden');
      return;
    }

    shortlistEmpty.classList.add('hidden');
    shortlistGrid.classList.remove('hidden');

    try {
      // We can fetch all matching colleges using comparison helper endpoint or fetching all and filtering
      // Using compare endpoint is perfect for this: /api/colleges/compare?ids=1,2,3
      const response = await fetch(`/api/colleges/compare?ids=${shortlist.join(',')}`);
      const colleges = await response.json();

      colleges.forEach(col => {
        const card = createCollegeCard(col);
        shortlistGrid.appendChild(card);
      });
      
      lucide.createIcons();
    } catch (err) {
      console.error('Error fetching shortlist cards:', err);
      shortlistGrid.innerHTML = '<p class="error-msg">Failed to load shortlisted colleges.</p>';
    }
  }

  // ==========================================================================
  // EVENT LISTENERS BINDING
  // ==========================================================================
  function setupEventListeners() {
    // Navbar click handlers
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        switchTab(link.getAttribute('data-tab'));
      });
    });

    document.getElementById('nav-logo').addEventListener('click', () => {
      switchTab('explore');
    });

    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);

    // Filter controls
    searchInput.addEventListener('input', debounce(fetchColleges, 500));
    searchBtn.addEventListener('click', fetchColleges);
    streamSelect.addEventListener('change', fetchColleges);
    stateSelect.addEventListener('change', fetchColleges);
    
    document.querySelectorAll('input[name="type"]').forEach(cb => {
      cb.addEventListener('change', fetchColleges);
    });

    sortSelect.addEventListener('change', fetchColleges);

    feeRange.addEventListener('input', () => {
      const val = parseInt(feeRange.value);
      if (val >= 2500000) {
        feeValue.textContent = 'No Max Limit';
      } else {
        feeValue.textContent = `₹${(val / 100000).toFixed(1)} Lakhs`;
      }
    });
    feeRange.addEventListener('change', fetchColleges);

    rankRange.addEventListener('input', () => {
      const val = parseInt(rankRange.value);
      if (val >= 100) {
        rankValue.textContent = 'All ranks';
      } else {
        rankValue.textContent = val;
      }
    });
    rankRange.addEventListener('change', fetchColleges);

    // Clear filters
    const clearAllFilters = () => {
      searchInput.value = '';
      streamSelect.value = '';
      stateSelect.value = '';
      feeRange.value = 2500000;
      feeValue.textContent = 'No Max Limit';
      rankRange.value = 100;
      rankValue.textContent = 'All ranks';
      document.querySelectorAll('input[name="type"]').forEach(cb => cb.checked = true);
      fetchColleges();
    };

    clearFiltersBtn.addEventListener('click', clearAllFilters);
    resetFiltersBtn.addEventListener('click', clearAllFilters);

    // Details Modal
    closeDetailsModal.addEventListener('click', closeCollegeDetails);
    window.addEventListener('click', (e) => {
      if (e.target === detailsModal) closeCollegeDetails();
    });

    // Compare handlers
    clearCompareBtn.addEventListener('click', clearCompare);
    openCompareBtn.addEventListener('click', openCompareModal);
    closeCompareModal.addEventListener('click', closeCompareModalView);
    window.addEventListener('click', (e) => {
      if (e.target === compareModal) closeCompareModalView();
    });

    // Go explore shortcut in shortlist page
    goExploreBtn.addEventListener('click', () => {
      switchTab('explore');
    });
  }

  // Utility Debounce Helper
  function debounce(func, delay) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), delay);
    };
  }
});
