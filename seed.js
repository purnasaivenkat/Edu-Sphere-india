const query = require('./database');

const colleges = [
  {
    name: "Indian Institute of Technology, Bombay (IITB)",
    city: "Mumbai",
    state: "Maharashtra",
    type: "Public",
    nirf_rank: 3,
    rating: 4.8,
    image_url: "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=600&auto=format&fit=crop",
    description: "Established in 1958, IIT Bombay is a premier engineering and research institution in Powai, Mumbai. Renowned worldwide for its cutting-edge research, outstanding faculty, and top-tier placement opportunities.",
    contact: {
      email: "admissions@iitb.ac.in",
      phone: "+91-22-2572-2545",
      website: "https://www.iitb.ac.in",
      address: "Main Gate Rd, IIT Area, Powai, Mumbai, Maharashtra 400076"
    },
    placements: {
      highest_package: 85.0,
      average_package: 21.8,
      top_recruiters: "Google, Microsoft, Qualcomm, Goldman Sachs, Uber, Tata Motors"
    },
    facilities: ["Hostel", "Wi-Fi", "Library", "Labs", "Gym", "Sports Complex", "Cafeteria", "Hospital"],
    courses: [
      { name: "B.Tech in Computer Science & Engineering", level: "UG", stream: "Engineering", duration: 4, annual_fees: 220000, eligibility: "12th standard with 75% + JEE Advanced Rank" },
      { name: "B.Tech in Electrical Engineering", level: "UG", stream: "Engineering", duration: 4, annual_fees: 220000, eligibility: "12th standard with 75% + JEE Advanced Rank" },
      { name: "B.Tech in Mechanical Engineering", level: "UG", stream: "Engineering", duration: 4, annual_fees: 220000, eligibility: "12th standard with 75% + JEE Advanced Rank" },
      { name: "M.Tech in Microelectronics", level: "PG", stream: "Engineering", duration: 2, annual_fees: 80000, eligibility: "B.Tech with valid GATE Score" },
      { name: "M.Tech in Data Science", level: "PG", stream: "Engineering", duration: 2, annual_fees: 95000, eligibility: "B.Tech with valid GATE Score" }
    ]
  },
  {
    name: "Indian Institute of Science (IISc)",
    city: "Bengaluru",
    state: "Karnataka",
    type: "Public",
    nirf_rank: 1,
    rating: 4.9,
    image_url: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?q=80&w=600&auto=format&fit=crop",
    description: "IISc is a premier public university for scientific research and higher education located in Bengaluru. It was established in 1909 with active support from Jamsetji Tata.",
    contact: {
      email: "registry@iisc.ac.in",
      phone: "+91-80-2293-2004",
      website: "https://www.iisc.ac.in",
      address: "C V Raman Rd, Bengaluru, Karnataka 560012"
    },
    placements: {
      highest_package: 60.0,
      average_package: 24.5,
      top_recruiters: "Intel, NVIDIA, Texas Instruments, Apple, Shell, General Electric"
    },
    facilities: ["Hostel", "Library", "Labs", "Gym", "Wi-Fi", "Sports Complex", "Hospital"],
    courses: [
      { name: "Bachelor of Science (Research)", level: "UG", stream: "Science", duration: 4, annual_fees: 40000, eligibility: "12th standard with 60% + JEE Main/NEET/IISER Exam" },
      { name: "Master of Technology (M.Tech)", level: "PG", stream: "Engineering", duration: 2, annual_fees: 50000, eligibility: "B.E./B.Tech + valid GATE Score" },
      { name: "Ph.D. in Physics", level: "Doctorate", stream: "Science", duration: 5, annual_fees: 25000, eligibility: "M.Sc. in Physics + CSIR NET/GATE" }
    ]
  },
  {
    name: "Indian Institute of Management, Ahmedabad (IIMA)",
    city: "Ahmedabad",
    state: "Gujarat",
    type: "Autonomous",
    nirf_rank: 1,
    rating: 4.9,
    image_url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=600&auto=format&fit=crop",
    description: "Ranked as India's top management school, IIM Ahmedabad has been a leading business education provider in the Asia-Pacific region since its inception in 1961.",
    contact: {
      email: "admissionpgp@iima.ac.in",
      phone: "+91-79-7152-0000",
      website: "https://www.iima.ac.in",
      address: "Vastrapur, Ahmedabad, Gujarat 380015"
    },
    placements: {
      highest_package: 115.0,
      average_package: 32.7,
      top_recruiters: "McKinsey, Boston Consulting Group, Bain & Co, Goldman Sachs, JP Morgan, Amazon"
    },
    facilities: ["Hostel", "Wi-Fi", "Library", "Gym", "Sports Complex", "Cafeteria"],
    courses: [
      { name: "Post Graduate Program in Management (MBA)", level: "PG", stream: "Management", duration: 2, annual_fees: 1250000, eligibility: "Bachelor's Degree + High CAT percentile (99.5%+)" },
      { name: "PGP in Food and Agri-Business Management", level: "PG", stream: "Management", duration: 2, annual_fees: 1100000, eligibility: "Bachelor's Degree in Agri/Related + CAT Score" }
    ]
  },
  {
    name: "All India Institute of Medical Sciences (AIIMS)",
    city: "New Delhi",
    state: "Delhi",
    type: "Public",
    nirf_rank: 1,
    rating: 4.9,
    image_url: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?q=80&w=600&auto=format&fit=crop",
    description: "The apex body of medical education in India, AIIMS New Delhi offers top-tier clinical training, research facilities, and medical care at highly subsidized rates.",
    contact: {
      email: "registrar@aiims.edu",
      phone: "+91-11-2658-8500",
      website: "https://www.aiims.edu",
      address: "Ansari Nagar, New Delhi, Delhi 110029"
    },
    placements: {
      highest_package: 35.0,
      average_package: 14.2,
      top_recruiters: "Fortis, Apollo Hospitals, Max Healthcare, Medanta, Government Health Services"
    },
    facilities: ["Hostel", "Library", "Labs", "Gym", "Hospital", "Sports Complex", "Cafeteria"],
    courses: [
      { name: "Bachelor of Medicine, Bachelor of Surgery (MBBS)", level: "UG", stream: "Medicine", duration: 5.5, annual_fees: 1628, eligibility: "12th Physics, Chemistry, Biology (50%) + NEET UG Top Rank" },
      { name: "MD in General Medicine", level: "PG", stream: "Medicine", duration: 3, annual_fees: 2200, eligibility: "MBBS + INI-CET Score" },
      { name: "M.Ch in Cardio Thoracic Surgery", level: "PG", stream: "Medicine", duration: 3, annual_fees: 2500, eligibility: "MS in General Surgery + INI-CET" }
    ]
  },
  {
    name: "Birla Institute of Technology and Science (BITS), Pilani",
    city: "Pilani",
    state: "Rajasthan",
    type: "Private",
    nirf_rank: 25,
    rating: 4.7,
    image_url: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600&auto=format&fit=crop",
    description: "A premier private university, BITS Pilani is widely known for its zero-reservation policy, flexible dual-degree systems, and unique Practice School internship programs.",
    contact: {
      email: "admissions@pilani.bits-pilani.ac.in",
      phone: "+91-1596-242205",
      website: "https://www.bits-pilani.ac.in",
      address: "Vidya Vihar, Pilani, Rajasthan 333031"
    },
    placements: {
      highest_package: 60.7,
      average_package: 17.5,
      top_recruiters: "Microsoft, Amazon, Apple, Oracle, Uber, Micron, Credit Suisse"
    },
    facilities: ["Hostel", "Wi-Fi", "Library", "Labs", "Gym", "Sports Complex", "Cafeteria", "Medical Center"],
    courses: [
      { name: "B.E. in Computer Science", level: "UG", stream: "Engineering", duration: 4, annual_fees: 480000, eligibility: "12th standard with 75% in PCM + BITSAT Exam" },
      { name: "B.E. in Electronics & Communication", level: "UG", stream: "Engineering", duration: 4, annual_fees: 480000, eligibility: "12th standard with 75% in PCM + BITSAT Exam" },
      { name: "B.E. in Chemical Engineering", level: "UG", stream: "Engineering", duration: 4, annual_fees: 480000, eligibility: "12th standard with 75% in PCM + BITSAT Exam" },
      { name: "M.Sc. in Economics (Integrated)", level: "UG", stream: "Science", duration: 4, annual_fees: 480000, eligibility: "12th standard with 75% in PCM + BITSAT Exam" },
      { name: "M.B.A.", level: "PG", stream: "Management", duration: 2, annual_fees: 420000, eligibility: "Bachelor's degree with 60% + BAAT Exam" }
    ]
  },
  {
    name: "Delhi Technological University (DTU)",
    city: "New Delhi",
    state: "Delhi",
    type: "Public",
    nirf_rank: 29,
    rating: 4.5,
    image_url: "https://images.unsplash.com/photo-1527891751199-7225231a68dd?q=80&w=600&auto=format&fit=crop",
    description: "Formerly known as Delhi College of Engineering (DCE), DTU is one of India's oldest and most prestigious engineering institutions, offering incredible placement records and campus culture.",
    contact: {
      email: "admissions@dtu.ac.in",
      phone: "+91-11-2789-6322",
      website: "http://www.dtu.ac.in",
      address: "Shahbad Daulatpur, Bawana Road, Delhi 110042"
    },
    placements: {
      highest_package: 64.0,
      average_package: 15.3,
      top_recruiters: "Amazon, Atlassian, Texas Instruments, Sprinklr, Paytm, TCS"
    },
    facilities: ["Hostel", "Wi-Fi", "Library", "Labs", "Gym", "Sports Complex", "Cafeteria"],
    courses: [
      { name: "B.Tech in Software Engineering", level: "UG", stream: "Engineering", duration: 4, annual_fees: 219000, eligibility: "12th standard (60%) + JEE Main Rank via JAC Delhi" },
      { name: "B.Tech in Information Technology", level: "UG", stream: "Engineering", duration: 4, annual_fees: 219000, eligibility: "12th standard (60%) + JEE Main Rank via JAC Delhi" },
      { name: "M.Tech in Computer Science", level: "PG", stream: "Engineering", duration: 2, annual_fees: 115000, eligibility: "B.Tech + valid GATE score" },
      { name: "Master of Business Administration (MBA)", level: "PG", stream: "Management", duration: 2, annual_fees: 205000, eligibility: "Graduation + CAT score" }
    ]
  },
  {
    name: "St. Xavier's College",
    city: "Kolkata",
    state: "West Bengal",
    type: "Private",
    nirf_rank: 8,
    rating: 4.6,
    image_url: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5c?q=80&w=600&auto=format&fit=crop",
    description: "Founded in 1860, St. Xavier's Kolkata is an autonomous college offering exceptionally high standards of education in Arts, Science, and Commerce.",
    contact: {
      email: "principal@sxccal.edu",
      phone: "+91-33-2255-1101",
      website: "https://www.sxccal.edu",
      address: "30, Mother Teresa Sarani, Park Street, Kolkata, West Bengal 700016"
    },
    placements: {
      highest_package: 21.0,
      average_package: 6.2,
      top_recruiters: "Deloitte, PwC, EY, KPMG, HSBC, ZS Associates"
    },
    facilities: ["Library", "Labs", "Wi-Fi", "Sports Complex", "Cafeteria"],
    courses: [
      { name: "B.Com. (Hons)", level: "UG", stream: "Commerce", duration: 3, annual_fees: 65000, eligibility: "12th standard with high percentage in English and Mathematics" },
      { name: "B.Sc. in Economics (Hons)", level: "UG", stream: "Science", duration: 3, annual_fees: 55000, eligibility: "12th standard with Mathematics" },
      { name: "M.Sc. in Computer Science", level: "PG", stream: "Science", duration: 2, annual_fees: 90000, eligibility: "B.Sc. in Computer Science or equivalent" }
    ]
  },
  {
    name: "National Law School of India University (NLSIU)",
    city: "Bengaluru",
    state: "Karnataka",
    type: "Public",
    nirf_rank: 1,
    rating: 4.8,
    image_url: "https://images.unsplash.com/photo-1453733190148-c44698c265a8?q=80&w=600&auto=format&fit=crop",
    description: "NLSIU was the first National Law University established in India, in 1986. It has consistently retained the rank 1 spot under NIRF Law Rankings.",
    contact: {
      email: "admissions@nls.ac.in",
      phone: "+91-80-2426-9500",
      website: "https://www.nls.ac.in",
      address: "Gnana Bharathi Main Rd, Opp. NAAC, Bengaluru, Karnataka 560072"
    },
    placements: {
      highest_package: 32.0,
      average_package: 16.5,
      top_recruiters: "Shardul Amarchand Mangaldas, Trilegal, Khaitan & Co, AZB & Partners, Luthra & Luthra"
    },
    facilities: ["Hostel", "Library", "Gym", "Wi-Fi", "Sports Complex", "Cafeteria"],
    courses: [
      { name: "B.A., LL.B. (Hons) - Integrated", level: "UG", stream: "Law", duration: 5, annual_fees: 260000, eligibility: "12th standard + Top CLAT Score" },
      { name: "Master of Laws (LL.M.)", level: "PG", stream: "Law", duration: 1, annual_fees: 180000, eligibility: "LL.B. degree + CLAT PG Score" }
    ]
  },
  {
    name: "Christian Medical College (CMC)",
    city: "Vellore",
    state: "Tamil Nadu",
    type: "Private",
    nirf_rank: 3,
    rating: 4.7,
    image_url: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=600&auto=format&fit=crop",
    description: "CMC Vellore is a Christian minority-run educational and research institution that has pioneered many milestones in medical treatment and training in India.",
    contact: {
      email: "registrar@cmcvellore.ac.in",
      phone: "+91-416-228-4255",
      website: "https://www.cmcvellore.ac.in",
      address: "Ida Scudder Rd, Vellore, Tamil Nadu 632004"
    },
    placements: {
      highest_package: 24.0,
      average_package: 10.5,
      top_recruiters: "CMC Network, Apollo, Fortis Hospitals, Medicity, State Healthcare Departments"
    },
    facilities: ["Hostel", "Library", "Labs", "Gym", "Hospital", "Sports Complex", "Cafeteria"],
    courses: [
      { name: "Bachelor of Medicine, Bachelor of Surgery (MBBS)", level: "UG", stream: "Medicine", duration: 5.5, annual_fees: 53000, eligibility: "12th Standard with 50% in PCB + NEET UG score" },
      { name: "B.Sc. in Nursing", level: "UG", stream: "Medicine", duration: 4, annual_fees: 25000, eligibility: "12th PCB" },
      { name: "MD in Pediatrics", level: "PG", stream: "Medicine", duration: 3, annual_fees: 60000, eligibility: "MBBS + NEET PG Rank" }
    ]
  },
  {
    name: "Shri Ram College of Commerce (SRCC)",
    city: "New Delhi",
    state: "Delhi",
    type: "Public",
    nirf_rank: 11,
    rating: 4.7,
    image_url: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?q=80&w=600&auto=format&fit=crop",
    description: "SRCC is India's leading college for commerce and economics, affiliated with the University of Delhi. Known for high cutoffs and top-ranked placement cell.",
    contact: {
      email: "principaloffice@srcc.du.ac.in",
      phone: "+91-11-2766-7905",
      website: "http://www.srcc.edu",
      address: "University of Delhi, Maurice Nagar, Delhi 110007"
    },
    placements: {
      highest_package: 35.0,
      average_package: 10.1,
      top_recruiters: "McKinsey, BCG, Bain, Deutsche Bank, Citibank, EY, LEK Consulting"
    },
    facilities: ["Hostel", "Library", "Wi-Fi", "Sports Complex", "Cafeteria", "Gym"],
    courses: [
      { name: "B.Com. (Hons)", level: "UG", stream: "Commerce", duration: 3, annual_fees: 30000, eligibility: "12th Standard + high score in CUET (Common University Entrance Test)" },
      { name: "B.A. (Hons) Economics", level: "UG", stream: "Arts", duration: 3, annual_fees: 30000, eligibility: "12th Standard + CUET score containing Mathematics" },
      { name: "M.Com", level: "PG", stream: "Commerce", duration: 2, annual_fees: 32000, eligibility: "B.Com + CUET PG score" }
    ]
  },
  {
    name: "Vellore Institute of Technology (VIT)",
    city: "Vellore",
    state: "Tamil Nadu",
    type: "Private",
    nirf_rank: 11,
    rating: 4.4,
    image_url: "https://images.unsplash.com/photo-1607237138185-eedd996e5b09?q=80&w=600&auto=format&fit=crop",
    description: "VIT is a highly popular private institution offering massive campus infrastructure, diverse student cultures, and structured engineering and technology programs.",
    contact: {
      email: "ugadmissions@vit.ac.in",
      phone: "+91-416-224-3091",
      website: "https://vit.ac.in",
      address: "Tiruvalam Rd, Katpadi, Vellore, Tamil Nadu 632014"
    },
    placements: {
      highest_package: 102.0,
      average_package: 9.2,
      top_recruiters: "Amazon, Microsoft, PayPal, MotorQ, Cognizant, Wipro, TCS"
    },
    facilities: ["Hostel", "Wi-Fi", "Library", "Labs", "Gym", "Sports Complex", "Cafeteria", "Hospital"],
    courses: [
      { name: "B.Tech in Computer Science & Engineering", level: "UG", stream: "Engineering", duration: 4, annual_fees: 198000, eligibility: "12th with 60% in PCM + VITEEE Rank" },
      { name: "B.Tech in Biotech Engineering", level: "UG", stream: "Engineering", duration: 4, annual_fees: 176000, eligibility: "12th with 60% in PCM/B + VITEEE Rank" },
      { name: "Master of Computer Applications (MCA)", level: "PG", stream: "Science", duration: 2, annual_fees: 140000, eligibility: "BCA/B.Sc. Degree + VITMEE" },
      { name: "M.Tech in VLSI Design", level: "PG", stream: "Engineering", duration: 2, annual_fees: 190000, eligibility: "B.E/B.Tech in ECE/EEE + GATE/VITMEE" }
    ]
  },
  {
    name: "Symbiosis Institute of Business Management (SIBM)",
    city: "Pune",
    state: "Maharashtra",
    type: "Private",
    nirf_rank: 17,
    rating: 4.5,
    image_url: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=600&auto=format&fit=crop",
    description: "SIBM Pune, established in 1978, is the flagship MBA college under Symbiosis International University, famous for its picturesque hilltop campus and marketing/finance placements.",
    contact: {
      email: "admissions@sibmpune.edu.in",
      phone: "+91-20-2811-6000",
      website: "https://www.sibmpune.edu.in",
      address: "Gram Lavale, Tal Mulshi, Pune, Maharashtra 412115"
    },
    placements: {
      highest_package: 39.0,
      average_package: 26.7,
      top_recruiters: "HUL, P&G, ITC, Accenture, Barclays, Bain, McKinsey"
    },
    facilities: ["Hostel", "Wi-Fi", "Library", "Gym", "Sports Complex", "Cafeteria", "Medical Center"],
    courses: [
      { name: "Master of Business Administration (MBA)", level: "PG", stream: "Management", duration: 2, annual_fees: 1100000, eligibility: "Graduation (50%) + SNAP Exam Score" },
      { name: "MBA in Innovation & Entrepreneurship", level: "PG", stream: "Management", duration: 2, annual_fees: 900000, eligibility: "Graduation + SNAP Exam Score" }
    ]
  },
  {
    name: "Indian Institute of Technology, Madras (IITM)",
    city: "Chennai",
    state: "Tamil Nadu",
    type: "Public",
    nirf_rank: 1,
    rating: 4.9,
    image_url: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600&auto=format&fit=crop",
    description: "IIT Madras is an autonomous public engineering institution in Chennai. It has consistently ranked 1st in the NIRF Overall and Engineering rankings for multiple years.",
    contact: {
      email: "admissions@iitm.ac.in",
      phone: "+91-44-2257-8030",
      website: "https://www.iitm.ac.in",
      address: "IIT Madras, Adyar, Chennai, Tamil Nadu 600036"
    },
    placements: {
      highest_package: 95.8,
      average_package: 22.4,
      top_recruiters: "Google, Microsoft, Texas Instruments, ExxonMobil, Rubrik, Micron"
    },
    facilities: ["Hostel", "Wi-Fi", "Library", "Labs", "Gym", "Sports Complex", "Cafeteria", "Hospital"],
    courses: [
      { name: "B.Tech in Computer Science & Engineering", level: "UG", stream: "Engineering", duration: 4, annual_fees: 215000, eligibility: "12th standard with 75% + JEE Advanced Rank" },
      { name: "B.Tech in Aerospace Engineering", level: "UG", stream: "Engineering", duration: 4, annual_fees: 215000, eligibility: "12th standard with 75% + JEE Advanced Rank" },
      { name: "M.Tech in Biomedical Engineering", level: "PG", stream: "Engineering", duration: 2, annual_fees: 75000, eligibility: "B.Tech + valid GATE Score" },
      { name: "B.Sc. in Data Science & Applications (Online/Hybrid)", level: "UG", stream: "Science", duration: 3, annual_fees: 100000, eligibility: "10th Math, Open to all streams after passing qualifier" }
    ]
  },
  {
    name: "Manipal Academy of Higher Education (MAHE)",
    city: "Manipal",
    state: "Karnataka",
    type: "Private",
    nirf_rank: 6,
    rating: 4.6,
    image_url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=600&auto=format&fit=crop",
    description: "MAHE is a deemed university in Manipal, Karnataka, hosting students from over 50 countries. It is recognized as an Institution of Eminence by the Indian Government.",
    contact: {
      email: "admissions@manipal.edu",
      phone: "+91-92437-77700",
      website: "https://www.manipal.edu",
      address: "Tiger Circle, Madhav Nagar, Manipal, Karnataka 576104"
    },
    placements: {
      highest_package: 54.7,
      average_package: 12.5,
      top_recruiters: "Amazon, CommVault, Cisco, Intel, Philips, Microsoft"
    },
    facilities: ["Hostel", "Wi-Fi", "Library", "Labs", "Gym", "Sports Complex", "Cafeteria", "Hospital"],
    courses: [
      { name: "B.Tech in Computer Science & Engineering", level: "UG", stream: "Engineering", duration: 4, annual_fees: 410000, eligibility: "12th standard with 50% in PCM + MET Exam" },
      { name: "MBBS (Kasturba Medical College)", level: "UG", stream: "Medicine", duration: 5.5, annual_fees: 1780000, eligibility: "12th PCB + NEET UG Score" },
      { name: "M.S. in General Surgery", level: "PG", stream: "Medicine", duration: 3, annual_fees: 2200000, eligibility: "MBBS + NEET PG Score" }
    ]
  },
  {
    name: "Miranda House",
    city: "New Delhi",
    state: "Delhi",
    type: "Public",
    nirf_rank: 1,
    rating: 4.7,
    image_url: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?q=80&w=600&auto=format&fit=crop",
    description: "Miranda House is a distinguished constituent college for women at the University of Delhi. Known for producing outstanding leaders and scholars across Arts and Sciences.",
    contact: {
      email: "principal@mirandahouse.ac.in",
      phone: "+91-11-2766-6983",
      website: "https://www.mirandahouse.ac.in",
      address: "University of Delhi, North Campus, Delhi 110007"
    },
    placements: {
      highest_package: 21.5,
      average_package: 6.8,
      top_recruiters: "D.E. Shaw, Deloitte, PwC, Accenture, Barclays, McKinsey"
    },
    facilities: ["Hostel", "Library", "Labs", "Wi-Fi", "Sports Complex", "Cafeteria"],
    courses: [
      { name: "B.A. (Hons) in English Literature", level: "UG", stream: "Arts", duration: 3, annual_fees: 14160, eligibility: "12th standard + CUET Score" },
      { name: "B.Sc. (Hons) in Physics", level: "UG", stream: "Science", duration: 3, annual_fees: 19200, eligibility: "12th standard + CUET Score" },
      { name: "M.A. in History", level: "PG", stream: "Arts", duration: 2, annual_fees: 16000, eligibility: "Graduation + CUET PG Score" }
    ]
  }
];

async function seed() {
  console.log("Starting database seeding...");

  try {
    // Clear existing data (using CASCADE or manual cleanup due to foreign key constraints)
    await query.run("DELETE FROM enquiries");
    await query.run("DELETE FROM facilities");
    await query.run("DELETE FROM placements");
    await query.run("DELETE FROM contact_details");
    await query.run("DELETE FROM courses");
    await query.run("DELETE FROM colleges");
    console.log("Wiped existing tables.");

    for (const c of colleges) {
      // Insert College
      const colRes = await query.run(`
        INSERT INTO colleges (name, city, state, type, nirf_rank, rating, image_url, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [c.name, c.city, c.state, c.type, c.nirf_rank, c.rating, c.image_url, c.description]);

      const collegeId = colRes.id;

      // Insert Contact Details
      await query.run(`
        INSERT INTO contact_details (college_id, email, phone, website, address)
        VALUES (?, ?, ?, ?, ?)
      `, [collegeId, c.contact.email, c.contact.phone, c.contact.website, c.contact.address]);

      // Insert Placements
      await query.run(`
        INSERT INTO placements (college_id, highest_package, average_package, top_recruiters)
        VALUES (?, ?, ?, ?)
      `, [collegeId, c.placements.highest_package, c.placements.average_package, c.placements.top_recruiters]);

      // Insert Facilities
      for (const fac of c.facilities) {
        await query.run(`
          INSERT INTO facilities (college_id, facility_name)
          VALUES (?, ?)
        `, [collegeId, fac]);
      }

      // Insert Courses
      for (const course of c.courses) {
        await query.run(`
          INSERT INTO courses (college_id, name, level, stream, duration, annual_fees, eligibility)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [collegeId, course.name, course.level, course.stream, course.duration, course.annual_fees, course.eligibility]);
      }
    }

    console.log(`Successfully seeded ${colleges.length} colleges with full profile data!`);
  } catch (err) {
    console.error("Error during seeding process:", err);
  } finally {
    await query.close();
    console.log("Database connection closed.");
  }
}

seed();
