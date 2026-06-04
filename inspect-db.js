const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log("=========================================");
console.log("   EDUSPHERE INDIA DATABASE INSPECTOR   ");
console.log("=========================================\n");

db.serialize(() => {
  // Query colleges
  db.all("SELECT id, name, city, state, type, nirf_rank FROM colleges", [], (err, rows) => {
    if (err) {
      console.error("Error querying colleges:", err.message);
      return;
    }
    console.log("--- COLLEGES TABLE ---");
    console.table(rows);
    console.log("\n");

    // Query enquiries
    db.all("SELECT e.id, c.name AS college_name, e.name AS student_name, e.email, e.message FROM enquiries e JOIN colleges c ON e.college_id = c.id", [], (err, enquiryRows) => {
      if (err) {
        console.error("Error querying enquiries:", err.message);
        return;
      }
      console.log("--- SUBMITTED ENQUIRIES TABLE ---");
      if (enquiryRows.length === 0) {
        console.log("(No enquiries submitted yet. Go to the website and submit one!)");
      } else {
        console.table(enquiryRows);
      }
      console.log("\n=========================================");
      db.close();
    });
  });
});
