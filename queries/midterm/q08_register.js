// Q8 (operation 12). Can we register two profiles for a hiring demo in one batch?
db = db.getSiblingDB("job_portal");
printjson(db.candidates.insertMany([
  { _id: "ca-801", fullName: "Dana Aral", city: "Astana",
    email: "dana.demo@example.org", skills: ["SQL"] },
  { _id: "ca-802", fullName: "Arman Turan", city: "Almaty",
    email: "arman.demo@example.org", skills: ["Python", "Git"] }
]));
