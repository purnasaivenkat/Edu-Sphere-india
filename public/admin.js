/* ==========================================================================
   EDUSPHERE INDIA - ADMIN CLIENT CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Tab Management
  const tabButtons = document.querySelectorAll('.admin-tab-btn');
  const panels = document.querySelectorAll('.admin-panels .tab-panel');
  
  // API Endpoint Config
  const API_URL = ''; // Relative path

  // DOM Elements
  const enquiriesTbody = document.getElementById('enquiries-tbody');
  const adminLoader = document.getElementById('admin-loader');
  const adminEmpty = document.getElementById('admin-empty');
  const enquiriesTableContainer = document.getElementById('enquiries-table-container');

  const addCourseRowBtn = document.getElementById('add-course-row-btn');
  const coursesRowsContainer = document.getElementById('courses-rows-container');
  const adminCollegeForm = document.getElementById('admin-college-form');
  const collegeSuccessAlert = document.getElementById('college-success');

  // Initialization
  initAdmin();

  function initAdmin() {
    setupEventListeners();
    fetchEnquiries();
    lucide.createIcons();
  }

  // ==========================================================================
  // TAB NAVIGATION
  // ==========================================================================
  function switchTab(targetTab) {
    // Sync Buttons
    tabButtons.forEach(btn => {
      if (btn.getAttribute('data-target') === targetTab) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Sync Panels
    panels.forEach(panel => {
      if (panel.id === `${targetTab}-panel`) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });

    if (targetTab === 'enquiries') {
      fetchEnquiries();
    }
  }

  // ==========================================================================
  // FETCH & MANAGE ENQUIRIES
  // ==========================================================================
  async function fetchEnquiries() {
    adminLoader.classList.remove('hidden');
    enquiriesTableContainer.classList.add('hidden');
    adminEmpty.classList.add('hidden');

    try {
      const response = await fetch('/api/admin/enquiries');
      const enquiries = await response.json();

      renderEnquiries(enquiries);
    } catch (err) {
      console.error('Error fetching admin enquiries:', err);
      enquiriesTbody.innerHTML = '<tr><td colspan="6" class="text-center error-msg">Failed to query database.</td></tr>';
      adminLoader.classList.add('hidden');
      enquiriesTableContainer.classList.remove('hidden');
    }
  }

  function renderEnquiries(enquiries) {
    adminLoader.classList.add('hidden');
    enquiriesTbody.innerHTML = '';

    if (enquiries.length === 0) {
      adminEmpty.classList.remove('hidden');
      return;
    }

    enquiries.forEach(enq => {
      const date = new Date(enq.date_created).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });

      const row = document.createElement('tr');
      row.setAttribute('data-enquiry-id', enq.id);
      row.innerHTML = `
        <td><small class="text-muted">${date}</small></td>
        <td><strong>${escapeHTML(enq.student_name)}</strong></td>
        <td>
          <div style="font-size: 0.85rem;">
            <div><i data-lucide="mail" style="width: 12px; height: 12px; display:inline; vertical-align: middle;"></i> ${escapeHTML(enq.email)}</div>
            ${enq.phone ? `<div><i data-lucide="phone" style="width: 12px; height: 12px; display:inline; vertical-align: middle;"></i> ${escapeHTML(enq.phone)}</div>` : ''}
          </div>
        </td>
        <td><small>${escapeHTML(enq.college_name)}</small></td>
        <td class="enquiry-msg-cell">${escapeHTML(enq.message)}</td>
        <td>
          <button class="action-btn-red delete-enquiry-btn">Delete</button>
        </td>
      `;

      row.querySelector('.delete-enquiry-btn').addEventListener('click', () => {
        deleteEnquiry(enq.id);
      });

      enquiriesTbody.appendChild(row);
    });

    enquiriesTableContainer.classList.remove('hidden');
    lucide.createIcons();
  }

  async function deleteEnquiry(id) {
    if (!confirm('Are you sure you want to delete this enquiry from the SQL database?')) return;

    try {
      const response = await fetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
      const data = await response.json();

      if (data.success) {
        // Remove row from table directly or refetch
        const row = document.querySelector(`tr[data-enquiry-id="${id}"]`);
        if (row) {
          row.remove();
          // Check if table is now empty
          if (enquiriesTbody.children.length === 0) {
            enquiriesTableContainer.classList.add('hidden');
            adminEmpty.classList.remove('hidden');
          }
        }
      } else {
        alert(data.error || 'Failed to delete enquiry.');
      }
    } catch (err) {
      console.error('Error deleting enquiry:', err);
      alert('Error deleting enquiry. Check connection and try again.');
    }
  }

  // ==========================================================================
  // DYNAMIC COURSES FORM ROWS
  // ==========================================================================
  addCourseRowBtn.addEventListener('click', () => {
    const rowBox = document.createElement('div');
    rowBox.className = 'course-row-box';
    rowBox.innerHTML = `
      <span class="remove-course-row">&times;</span>
      <div class="form-row">
        <div class="form-group">
          <label>Course Name *</label>
          <input type="text" name="course-name[]" required placeholder="e.g. B.Tech in CSE">
        </div>
        <div class="form-group">
          <label>Course Level *</label>
          <select name="course-level[]" required>
            <option value="UG" selected>Undergraduate (UG)</option>
            <option value="PG">Postgraduate (PG)</option>
            <option value="Doctorate">Doctorate (Ph.D.)</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Academic Stream *</label>
          <select name="course-stream[]" required>
            <option value="Engineering" selected>Engineering</option>
            <option value="Medicine">Medicine</option>
            <option value="Management">Management</option>
            <option value="Science">Science</option>
            <option value="Commerce">Commerce</option>
            <option value="Arts">Arts</option>
            <option value="Law">Law</option>
          </select>
        </div>
        <div class="form-group">
          <label>Duration (Years) *</label>
          <input type="number" name="course-duration[]" required min="1" max="6" value="4">
        </div>
        <div class="form-group">
          <label>Annual Fee (INR) *</label>
          <input type="number" name="course-fee[]" required min="0" placeholder="e.g. 150000">
        </div>
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label>Eligibility Requirements</label>
        <input type="text" name="course-eligibility[]" placeholder="e.g. 12th standard passing with 75% + JEE Main Score">
      </div>
    `;

    rowBox.querySelector('.remove-course-row').addEventListener('click', () => {
      rowBox.remove();
    });

    coursesRowsContainer.appendChild(rowBox);
  });

  // ==========================================================================
  // ADD COLLEGE SUBMIT FORM
  // ==========================================================================
  adminCollegeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Gather College Details
    const name = document.getElementById('col-name').value;
    const city = document.getElementById('col-city').value;
    const state = document.getElementById('col-state').value;
    const type = document.getElementById('col-type').value;
    const nirf_rank = document.getElementById('col-rank').value;
    const rating = document.getElementById('col-rating').value;
    const image_url = document.getElementById('col-image').value;
    const description = document.getElementById('col-desc').value;

    // Contact Details
    const email = document.getElementById('col-email').value;
    const phone = document.getElementById('col-phone').value;
    const website = document.getElementById('col-web').value;
    const address = document.getElementById('col-address').value;

    // Placements
    const average_package = document.getElementById('col-pkg-avg').value;
    const highest_package = document.getElementById('col-pkg-high').value;
    const top_recruiters = document.getElementById('col-recruiters').value;

    // Facilities
    const facilitiesRaw = document.getElementById('col-facilities').value;
    const facilities = facilitiesRaw.split(',').map(f => f.trim()).filter(f => f.length > 0);

    // Courses Array Construction
    const courseNames = document.getElementsByName('course-name[]');
    const courseLevels = document.getElementsByName('course-level[]');
    const courseStreams = document.getElementsByName('course-stream[]');
    const courseDurations = document.getElementsByName('course-duration[]');
    const courseFees = document.getElementsByName('course-fee[]');
    const courseEligibilities = document.getElementsByName('course-eligibility[]');

    const courses = [];
    for (let i = 0; i < courseNames.length; i++) {
      if (courseNames[i].value.trim()) {
        courses.push({
          name: courseNames[i].value,
          level: courseLevels[i].value,
          stream: courseStreams[i].value,
          duration: courseDurations[i].value,
          annual_fees: courseFees[i].value,
          eligibility: courseEligibilities[i].value
        });
      }
    }

    const payload = {
      name, city, state, type, nirf_rank, rating, image_url, description,
      email, phone, website, address,
      average_package, highest_package, top_recruiters,
      facilities, courses
    };

    try {
      const response = await fetch('/api/admin/colleges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (data.success) {
        adminCollegeForm.classList.add('hidden');
        collegeSuccessAlert.classList.remove('hidden');
        
        // Reset form & dynamic fields after a timeout and show form again
        setTimeout(() => {
          adminCollegeForm.reset();
          coursesRowsContainer.innerHTML = '';
          // Add back one empty course row
          addCourseRowBtn.click();
          collegeSuccessAlert.classList.add('hidden');
          adminCollegeForm.classList.remove('hidden');
        }, 3000);
      } else {
        alert(data.error || 'Failed to add college.');
      }
    } catch (err) {
      console.error('Error submitting college:', err);
      alert('Error connecting to the server. Please check status.');
    }
  });

  // ==========================================================================
  // UTILITY BINDINGS
  // ==========================================================================
  function setupEventListeners() {
    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        switchTab(btn.getAttribute('data-target'));
      });
    });
  }

  // HTML escaping helper for security
  function escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
});
