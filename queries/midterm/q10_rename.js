// Q10 (operation 11). Can we rename co-42 and refresh all its vacancy cards?
db = db.getSiblingDB("job_portal");
const nameNow = "Saryarka Analytics";
printjson(db.companies.updateOne(
  { _id: "co-42" }, { $set: { name: nameNow } }
));
printjson(db.vacancies.updateMany(
  { "company.id": "co-42" }, { $set: { "company.name": nameNow } }
));
