// Q6 (operation 6). Which applications of ca-17 are still active?
db = db.getSiblingDB("job_portal");
printjson(db.applications.find({
  candidateId: "ca-17",
  $nor: [{ status: "hired" }, { status: "rejected" }]
}, { vacancyId: 1, status: 1, appliedAt: 1 })
  .sort({ appliedAt: -1, _id: -1 }).limit(10).toArray());
