// An empty join result means that the referenced document is missing.
db = db.getSiblingDB("job_portal");
function check(label, rows) {
  print(label + ": " + rows.length);
  if (rows.length) {
    printjson(rows[0]);
    throw new Error("Check failed: " + label);
  }
}
print("Companies:", db.companies.countDocuments(), "Vacancies:", db.vacancies.countDocuments());
print("Candidates:", db.candidates.countDocuments(), "Applications:", db.applications.countDocuments());

check("Missing companies", db.vacancies.aggregate([
  { $lookup: { from: "companies", localField: "company.id", foreignField: "_id", as: "employer" } },
  { $match: { employer: [] } }
]).toArray());

check("Missing vacancies", db.applications.aggregate([
  { $lookup: { from: "vacancies", localField: "vacancyId", foreignField: "_id", as: "job" } },
  { $match: { job: [] } }
]).toArray());

check("Missing candidates", db.applications.aggregate([
  { $lookup: { from: "candidates", localField: "candidateId", foreignField: "_id", as: "person" } },
  { $match: { person: [] } }
]).toArray());

check("Incorrect employer names", db.vacancies.aggregate([
  { $lookup: { from: "companies", localField: "company.id", foreignField: "_id", as: "employer" } },
  { $unwind: "$employer" },
  { $match: { $expr: { $ne: ["$company.name", "$employer.name"] } } }
]).toArray());

check("Incorrect application counts", db.vacancies.aggregate([
  { $lookup: { from: "applications", localField: "_id", foreignField: "vacancyId", as: "received" } },
  { $match: { $expr: { $ne: ["$applicationCount", { $size: "$received" }] } } }
]).toArray());
