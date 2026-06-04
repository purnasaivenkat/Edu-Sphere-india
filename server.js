const express = require('express');
const cors = require('cors');
const path = require('path');
const query = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve static frontend files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// 1. Get filtered list of colleges
app.get('/api/colleges', async (req, res) => {
  try {
    const { search, state, stream, level, type, maxFees, minRank, maxRank } = req.query;

    let sql = `
      SELECT DISTINCT c.id, c.name, c.city, c.state, c.type, c.nirf_rank, c.rating, c.image_url, c.description,
             p.average_package, p.highest_package
      FROM colleges c
      LEFT JOIN placements p ON c.id = p.college_id
      LEFT JOIN courses co ON c.id = co.college_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ` AND (c.name LIKE ? OR c.city LIKE ? OR c.state LIKE ? OR c.description LIKE ?)`;
      const searchWild = `%${search}%`;
      params.push(searchWild, searchWild, searchWild, searchWild);
    }

    if (state) {
      sql += ` AND c.state = ?`;
      params.push(state);
    }

    if (type) {
      sql += ` AND c.type = ?`;
      params.push(type);
    }

    if (stream) {
      sql += ` AND co.stream = ?`;
      params.push(stream);
    }

    if (level) {
      sql += ` AND co.level = ?`;
      params.push(level);
    }

    if (maxFees) {
      sql += ` AND co.annual_fees <= ?`;
      params.push(parseFloat(maxFees));
    }

    if (minRank) {
      sql += ` AND c.nirf_rank >= ?`;
      params.push(parseInt(minRank));
    }

    if (maxRank) {
      sql += ` AND c.nirf_rank <= ?`;
      params.push(parseInt(maxRank));
    }

    sql += ` ORDER BY c.nirf_rank ASC`;

    const colleges = await query.all(sql, params);
    res.json(colleges);
  } catch (error) {
    console.error('Error fetching colleges:', error);
    res.status(500).json({ error: 'Failed to retrieve colleges' });
  }
});

// 2. Get detailed information for a single college
app.get('/api/colleges/:id', async (req, res) => {
  const collegeId = parseInt(req.params.id);
  if (isNaN(collegeId)) {
    return res.status(400).json({ error: 'Invalid college ID' });
  }

  try {
    // Fetch core college details
    const college = await query.get('SELECT * FROM colleges WHERE id = ?', [collegeId]);
    if (!college) {
      return res.status(404).json({ error: 'College not found' });
    }

    // Fetch contact details
    const contact = await query.get('SELECT email, phone, website, address FROM contact_details WHERE college_id = ?', [collegeId]);

    // Fetch placements
    const placements = await query.get('SELECT highest_package, average_package, top_recruiters FROM placements WHERE college_id = ?', [collegeId]);

    // Fetch facilities
    const facilitiesRows = await query.all('SELECT facility_name FROM facilities WHERE college_id = ?', [collegeId]);
    const facilities = facilitiesRows.map(row => row.facility_name);

    // Fetch courses
    const courses = await query.all('SELECT name, level, stream, duration, annual_fees, eligibility FROM courses WHERE college_id = ?', [collegeId]);

    res.json({
      ...college,
      contact,
      placements,
      facilities,
      courses
    });
  } catch (error) {
    console.error('Error fetching college details:', error);
    res.status(500).json({ error: 'Failed to retrieve college details' });
  }
});

// 3. Get comparison details for multiple colleges
app.get('/api/colleges/compare', async (req, res) => {
  const idsParam = req.query.ids;
  if (!idsParam) {
    return res.status(400).json({ error: 'No college IDs provided for comparison' });
  }

  const ids = idsParam.split(',').map(id => parseInt(id)).filter(id => !isNaN(id));
  if (ids.length === 0) {
    return res.status(400).json({ error: 'Invalid college IDs' });
  }

  try {
    const placeholders = ids.map(() => '?').join(',');
    
    // Fetch all main records
    const colleges = await query.all(`SELECT * FROM colleges WHERE id IN (${placeholders})`, ids);
    
    // Combine related records for each college
    const comparisonData = [];
    for (const col of colleges) {
      const contact = await query.get('SELECT email, phone, website, address FROM contact_details WHERE college_id = ?', [col.id]);
      const placements = await query.get('SELECT highest_package, average_package, top_recruiters FROM placements WHERE college_id = ?', [col.id]);
      const facilitiesRows = await query.all('SELECT facility_name FROM facilities WHERE college_id = ?', [col.id]);
      const facilities = facilitiesRows.map(row => row.facility_name);
      const courses = await query.all('SELECT name, annual_fees FROM courses WHERE college_id = ?', [col.id]);

      comparisonData.push({
        ...col,
        contact,
        placements,
        facilities,
        courses
      });
    }

    res.json(comparisonData);
  } catch (error) {
    console.error('Error comparing colleges:', error);
    res.status(500).json({ error: 'Failed to compare colleges' });
  }
});

// 4. Save student enquiry
app.post('/api/enquiries', async (req, res) => {
  const { college_id, name, email, phone, message } = req.body;

  if (!college_id || !name || !email || !message) {
    return res.status(400).json({ error: 'Missing required enquiry fields' });
  }

  try {
    const result = await query.run(
      'INSERT INTO enquiries (college_id, name, email, phone, message) VALUES (?, ?, ?, ?, ?)',
      [parseInt(college_id), name, email, phone || null, message]
    );
    res.status(201).json({ success: true, message: 'Enquiry submitted successfully!', id: result.id });
  } catch (error) {
    console.error('Error saving enquiry:', error);
    res.status(500).json({ error: 'Failed to submit enquiry' });
  }
});

// 5. Admission eligibility predictor
app.post('/api/predictor', async (req, res) => {
  const { exam, score, stream } = req.body;

  if (!exam || !score || !stream) {
    return res.status(400).json({ error: 'Missing exam type, score/rank, or stream preference' });
  }

  const numericalScore = parseFloat(score);
  if (isNaN(numericalScore)) {
    return res.status(400).json({ error: 'Score/Rank must be a number' });
  }

  try {
    // Select all colleges offering courses in the requested stream
    const colleges = await query.all(`
      SELECT DISTINCT c.id, c.name, c.city, c.state, c.type, c.nirf_rank, c.rating, c.image_url,
             p.average_package, p.highest_package
      FROM colleges c
      INNER JOIN courses co ON c.id = co.college_id
      LEFT JOIN placements p ON c.id = p.college_id
      WHERE co.stream = ?
    `, [stream]);

    const results = {
      dream: [],  // Hard to get in, but top choice
      reach: [],  // Good probability of selection
      safe: []    // High probability of selection
    };

    colleges.forEach(col => {
      let category = null;

      if (exam === 'JEE') {
        const rank = numericalScore;
        // Evaluate based on IIT/NIT rank thresholds (simulated rules)
        if (col.name.includes('IIT')) {
          if (rank <= 3000) category = 'reach';
          else if (rank <= 8000) category = 'dream';
        } else if (col.name.includes('BITS')) {
          // BITS uses marks usually, but if using simulated rank
          if (rank <= 5000) category = 'reach';
          else if (rank <= 12000) category = 'dream';
        } else if (col.name.includes('DTU') || col.name.includes('NIT') || col.type === 'Public') {
          if (rank <= 15000) category = 'safe';
          else if (rank <= 30000) category = 'reach';
          else if (rank <= 60000) category = 'dream';
        } else {
          // Private colleges
          if (rank <= 80000) category = 'safe';
          else category = 'reach';
        }
      } else if (exam === 'NEET') {
        const rank = numericalScore;
        // Evaluate medical admission
        if (col.name.includes('AIIMS')) {
          if (rank <= 500) category = 'reach';
          else if (rank <= 1500) category = 'dream';
        } else if (col.name.includes('CMC') || col.type === 'Public') {
          if (rank <= 3000) category = 'safe';
          else if (rank <= 8000) category = 'reach';
          else if (rank <= 15000) category = 'dream';
        } else {
          // Deemed/Private medical colleges
          if (rank <= 40000) category = 'safe';
          else if (rank <= 80000) category = 'reach';
          else category = 'dream';
        }
      } else if (exam === '12th') {
        const percentage = numericalScore;
        // Evaluate general stream / CUET approximation
        if (percentage >= 95) {
          if (col.nirf_rank <= 5) category = 'reach';
          else category = 'safe';
        } else if (percentage >= 85) {
          if (col.nirf_rank <= 10) category = 'dream';
          else if (col.nirf_rank <= 25) category = 'reach';
          else category = 'safe';
        } else if (percentage >= 70) {
          if (col.nirf_rank <= 20) category = 'dream';
          else if (col.type === 'Private') category = 'safe';
          else category = 'reach';
        } else {
          if (col.type === 'Private') category = 'reach';
        }
      }

      if (category) {
        results[category].push(col);
      }
    });

    res.json(results);
  } catch (error) {
    console.error('Error predicting admissions:', error);
    res.status(500).json({ error: 'Failed to generate admissions prediction' });
  }
});

// 6. Get all enquiries (Admin Panel)
app.get('/api/admin/enquiries', async (req, res) => {
  try {
    const sql = `
      SELECT e.id, e.name AS student_name, e.email, e.phone, e.message, e.date_created,
             c.name AS college_name
      FROM enquiries e
      JOIN colleges c ON e.college_id = c.id
      ORDER BY e.date_created DESC
    `;
    const enquiries = await query.all(sql);
    res.json(enquiries);
  } catch (error) {
    console.error('Error fetching admin enquiries:', error);
    res.status(500).json({ error: 'Failed to retrieve enquiries' });
  }
});

// 7. Delete an enquiry (Admin Panel)
app.delete('/api/admin/enquiries/:id', async (req, res) => {
  const enquiryId = parseInt(req.params.id);
  if (isNaN(enquiryId)) {
    return res.status(400).json({ error: 'Invalid enquiry ID' });
  }
  try {
    await query.run('DELETE FROM enquiries WHERE id = ?', [enquiryId]);
    res.json({ success: true, message: 'Enquiry deleted successfully' });
  } catch (error) {
    console.error('Error deleting enquiry:', error);
    res.status(500).json({ error: 'Failed to delete enquiry' });
  }
});

// 8. Add a new college (Admin Panel)
app.post('/api/admin/colleges', async (req, res) => {
  const {
    name, city, state, type, nirf_rank, rating, image_url, description,
    email, phone, website, address,
    highest_package, average_package, top_recruiters,
    facilities, courses
  } = req.body;

  if (!name || !city || !state || !type) {
    return res.status(400).json({ error: 'Missing required college fields (name, city, state, type)' });
  }

  try {
    // Start transactional behavior (sequential runs since SQLite processes queries serially)
    // 1. Insert College core
    const colRes = await query.run(`
      INSERT INTO colleges (name, city, state, type, nirf_rank, rating, image_url, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      name, city, state, type,
      nirf_rank ? parseInt(nirf_rank) : null,
      rating ? parseFloat(rating) : 4.0,
      image_url || 'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=600&auto=format&fit=crop',
      description || ''
    ]);

    const collegeId = colRes.id;

    // 2. Insert Contact Details
    await query.run(`
      INSERT INTO contact_details (college_id, email, phone, website, address)
      VALUES (?, ?, ?, ?, ?)
    `, [
      collegeId,
      email || 'contact@college.edu.in',
      phone || '+91-000-0000',
      website || 'http://www.college.edu.in',
      address || `${city}, ${state}`
    ]);

    // 3. Insert Placement Records
    await query.run(`
      INSERT INTO placements (college_id, highest_package, average_package, top_recruiters)
      VALUES (?, ?, ?, ?)
    `, [
      collegeId,
      highest_package ? parseFloat(highest_package) : 0,
      average_package ? parseFloat(average_package) : 0,
      top_recruiters || 'TCS, Infosys, Cognizant'
    ]);

    // 4. Insert Facilities
    if (facilities && Array.isArray(facilities)) {
      for (const fac of facilities) {
        if (fac.trim()) {
          await query.run('INSERT INTO facilities (college_id, facility_name) VALUES (?, ?)', [collegeId, fac.trim()]);
        }
      }
    } else {
      // Seed defaults
      const defaults = ["Hostel", "Library", "Labs", "Wi-Fi"];
      for (const fac of defaults) {
        await query.run('INSERT INTO facilities (college_id, facility_name) VALUES (?, ?)', [collegeId, fac]);
      }
    }

    // 5. Insert Courses
    if (courses && Array.isArray(courses)) {
      for (const crs of courses) {
        if (crs.name && crs.annual_fees) {
          await query.run(`
            INSERT INTO courses (college_id, name, level, stream, duration, annual_fees, eligibility)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `, [
            collegeId,
            crs.name,
            crs.level || 'UG',
            crs.stream || 'Engineering',
            crs.duration ? parseInt(crs.duration) : 4,
            parseFloat(crs.annual_fees),
            crs.eligibility || '12th standard passing marks'
          ]);
        }
      }
    }

    res.status(201).json({ success: true, message: 'College added successfully to database!', collegeId });
  } catch (error) {
    console.error('Error adding college:', error);
    res.status(500).json({ error: 'Failed to insert college records' });
  }
});

// Fallback for SPA routing: serve index.html for all non-API paths
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
