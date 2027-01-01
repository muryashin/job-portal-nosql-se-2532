// Q4 (operation 4). Can ca-18 apply for va-81 and increase its total?
db = db.getSiblingDB("job_portal");
if (!db.vacancies.findOne({ _id: "va-81", status: "open" }) ||
    !db.candidates.findOne({ _id: "ca-18" })) throw Error("Check job and candidate");
printjson(db.applications.insertOne({
  _id: "ap-3201", vacancyId: "va-81", candidateId: "ca-18",
  appliedAt: ISODate("2026-12-07T08:00:00Z"), status: "submitted", interviews: []
}));
printjson(db.vacancies.updateOne(
  { _id: "va-81" }, { $inc: { applicationCount: 1 } }
));
