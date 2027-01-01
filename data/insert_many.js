db = db.getSiblingDB("job_portal");
const fs = require("fs");
const companies = JSON.parse(fs.readFileSync("data/companies.json", "utf8"));
const candidates = JSON.parse(fs.readFileSync("data/candidates.json", "utf8"));
db.companies.insertMany(companies);
db.candidates.insertMany(candidates);
print("Companies:", db.companies.countDocuments(), "Candidates:", db.candidates.countDocuments());
