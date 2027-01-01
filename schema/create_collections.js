// Run once in an empty database. Existing data is never dropped here.
db = db.getSiblingDB("job_portal");

db.createCollection("companies", {
  validator: { $jsonSchema: {
    bsonType: "object", additionalProperties: false,
    required: ["_id", "name", "city"],
    properties: {
      _id: { bsonType: "string", pattern: "^co-[0-9]{1,12}$" },
      name: { bsonType: "string", minLength: 1, maxLength: 120 },
      city: { bsonType: "string", minLength: 1, maxLength: 80 },
      website: { bsonType: "string", pattern: "^https://[^\\s/]+\\.[^\\s/]+(/\\S*)?$", maxLength: 250 }
    }
  } },
  validationLevel: "strict", validationAction: "error"
});

db.createCollection("candidates", {
  validator: { $jsonSchema: {
    bsonType: "object", additionalProperties: false,
    required: ["_id", "fullName", "email", "city", "skills"],
    properties: {
      _id: { bsonType: "string", pattern: "^ca-[0-9]{1,12}$" },
      fullName: { bsonType: "string", minLength: 1, maxLength: 100 },
      email: { bsonType: "string", maxLength: 254,
               pattern: "^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$" },
      city: { bsonType: "string", minLength: 1, maxLength: 80 },
      skills: { bsonType: "array", maxItems: 30, uniqueItems: true,
                items: { bsonType: "string", minLength: 1, maxLength: 50 } }
    }
  } },
  validationLevel: "strict", validationAction: "error"
});

db.createCollection("vacancies", {
  validator: { $jsonSchema: {
    bsonType: "object", additionalProperties: false,
    required: ["_id", "company", "title", "city", "status", "postedAt",
               "description", "skills", "applicationCount"],
    properties: {
      _id: { bsonType: "string", pattern: "^va-[0-9]{1,12}$" },
      company: {
        bsonType: "object", additionalProperties: false, required: ["id", "name"],
        properties: {
          id: { bsonType: "string", pattern: "^co-[0-9]{1,12}$" },
          name: { bsonType: "string", minLength: 1, maxLength: 120 }
        }
      },
      title: { bsonType: "string", minLength: 1, maxLength: 120 },
      city: { bsonType: "string", minLength: 1, maxLength: 80 },
      status: { bsonType: "string", enum: ["open", "closed"] },
      postedAt: { bsonType: "date" },
      salaryKZT: { bsonType: "int", minimum: 1, maximum: 100000000 },
      description: { bsonType: "string", minLength: 1, maxLength: 8000 },
      skills: { bsonType: "array", maxItems: 20, uniqueItems: true,
                items: { bsonType: "string", minLength: 1, maxLength: 50 } },
      applicationCount: { bsonType: "int", minimum: 0, maximum: 2147483647 }
    }
  } },
  validationLevel: "strict", validationAction: "error"
});

db.createCollection("applications", {
  validator: {
    $jsonSchema: {
      bsonType: "object", additionalProperties: false,
      required: ["_id", "vacancyId", "candidateId", "appliedAt", "status", "interviews"],
      properties: {
        _id: { bsonType: "string", pattern: "^ap-[0-9]{1,12}$" },
        vacancyId: { bsonType: "string", pattern: "^va-[0-9]{1,12}$" },
        candidateId: { bsonType: "string", pattern: "^ca-[0-9]{1,12}$" },
        appliedAt: { bsonType: "date" },
        status: { bsonType: "string", enum: ["submitted", "interview", "hired", "rejected"] },
        interviews: {
          bsonType: "array", maxItems: 5,
          items: {
            bsonType: "object", additionalProperties: false,
            required: ["round", "startsAt", "mode", "state"],
            properties: {
              round: { bsonType: "int", minimum: 1, maximum: 5 },
              startsAt: { bsonType: "date" },
              mode: { bsonType: "string", enum: ["video", "phone", "onsite"] },
              state: { bsonType: "string", enum: ["scheduled", "completed", "cancelled"] }
            }
          }
        }
      }
    },
    // Distinct round numbers. The earliest interview must follow submission.
    $expr: { $and: [
      { $eq: [{ $size: "$interviews" }, { $size: { $setUnion: ["$interviews.round", []] } }] },
      { $or: [
        { $eq: [{ $size: "$interviews" }, 0] },
        { $gt: [{ $min: "$interviews.startsAt" }, "$appliedAt"] }
      ] }
    ] }
  },
  validationLevel: "strict", validationAction: "error"
});

// These two indexes enforce business rules from the first insert.
db.candidates.createIndex({ email: 1 }, { unique: true });
db.applications.createIndex({ vacancyId: 1, candidateId: 1 }, { unique: true });
print("Created four collections and two unique business indexes.");
