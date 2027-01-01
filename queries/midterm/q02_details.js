// Q2 (operation 2). What are the details of vacancy va-81 if it is still open?
db = db.getSiblingDB("job_portal");
printjson(db.vacancies.findOne(
  { _id: "va-81", status: "open" },
  { title: 1, "company.name": 1, city: 1, salaryKZT: 1,
    description: 1, skills: 1, postedAt: 1 }
));
