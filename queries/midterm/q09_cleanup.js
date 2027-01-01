// Q9 (operation 13). Can we remove both demo profiles if neither has applied?
db = db.getSiblingDB("job_portal");
const ids = ["ca-801", "ca-802"];
if (db.applications.findOne({ candidateId: { $in: ids } }))
  throw Error("A demo profile has applied");
printjson(db.candidates.deleteMany({ _id: { $in: ids } }));
