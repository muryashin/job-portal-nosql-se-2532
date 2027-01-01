// Q7 (operation 7). Can the recruiter reject ap-3201 only if it is still submitted?
db = db.getSiblingDB("job_portal");
printjson(db.applications.updateOne(
  { _id: "ap-3201", status: "submitted" },
  { $set: { status: "rejected" } }
));
