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
