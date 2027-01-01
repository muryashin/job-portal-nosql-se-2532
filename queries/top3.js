// Q1 (operation 1). Which three new Astana jobs fit the salary range and need SQL or Python?
db = db.getSiblingDB("job_portal");
printjson(db.vacancies.find({
  city: "Astana", status: "open",
  $and: [{ salaryKZT: { $gt: 300000 } }, { salaryKZT: { $lte: 600000 } }],
  $or: [{ skills: "SQL" }, { skills: "Python" }]
}, { title: 1, "company.name": 1, salaryKZT: 1 })
  .sort({ postedAt: -1, _id: -1 }).limit(3).toArray());

// Q2 (operation 2). What are the details of vacancy va-81 if it is still open?
db = db.getSiblingDB("job_portal");
printjson(db.vacancies.findOne(
  { _id: "va-81", status: "open" },
  { title: 1, "company.name": 1, city: 1, salaryKZT: 1,
    description: 1, skills: 1, postedAt: 1 }
));

// Q3 (operation 3). Who is interviewing for va-81 and what are their current skills?
db = db.getSiblingDB("job_portal");
printjson(db.applications.aggregate([
  { $match: { vacancyId: "va-81", status: "interview" } },
  { $sort: { appliedAt: -1, _id: -1 } }, { $limit: 25 },
  { $lookup: { from: "candidates", localField: "candidateId",
               foreignField: "_id", as: "person" } },
  { $unwind: "$person" },
  { $project: { "person.fullName": 1, "person.skills": 1, interviews: 1 } }
]).toArray());
