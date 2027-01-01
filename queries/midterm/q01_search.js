// Q1 (operation 1). Which three new Astana jobs fit the salary range and need SQL or Python?
db = db.getSiblingDB("job_portal");
printjson(db.vacancies.find({
  city: "Astana", status: "open",
  $and: [{ salaryKZT: { $gt: 300000 } }, { salaryKZT: { $lte: 600000 } }],
  $or: [{ skills: "SQL" }, { skills: "Python" }]
}, { title: 1, "company.name": 1, salaryKZT: 1 })
  .sort({ postedAt: -1, _id: -1 }).limit(3).toArray());
