// Only the status breaks the schema. This candidate and vacancy exist.
db = db.getSiblingDB("job_portal");
try {
  db.applications.insertOne({
    _id: "ap-9001", vacancyId: "va-81", candidateId: "ca-19",
    appliedAt: ISODate("2026-12-07T10:00:00Z"), status: "pending", interviews: []
  });
  throw new Error("The invalid application was accepted.");
} catch (error) {
  if (error.code !== 121) throw error;
  print(error.code, error.message);
  const details = error.errInfo.details;
  const schema = details.clausesNotSatisfied ? details.clausesNotSatisfied[0].details : details;
  printjson(schema.schemaRulesNotSatisfied[0].propertiesNotSatisfied[0]);
}
