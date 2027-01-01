// Q5 (operation 5). How many applications did each open non-internship at co-42 receive?
db = db.getSiblingDB("job_portal");
printjson(db.vacancies.find({
  "company.id": "co-42", status: { $ne: "closed" },
  title: { $not: /Intern/i }
}, { title: 1, applicationCount: 1 })
  .sort({ postedAt: -1, _id: -1 }).limit(10).toArray());
