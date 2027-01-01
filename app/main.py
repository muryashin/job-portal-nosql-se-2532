"""Read a job and process one pending application using the MongoDB driver."""
import os

from pymongo import MongoClient


def main():
    with MongoClient(os.environ["MONGODB_URI"]) as client:
        db = client["job_portal"]
        # Q2. Display the selected job only while it is open.
        job = db.vacancies.find_one(
            {"_id": "va-81", "status": "open"},
            {"title": 1, "company.name": 1, "city": 1, "salaryKZT": 1,
             "description": 1, "skills": 1, "postedAt": 1},
        )
        print("Q2:", job)

        # Q7. Use another pending record so the shell demo can run independently.
        result = db.applications.update_one(
            {"_id": "ap-1", "status": "submitted"},
            {"$set": {"status": "rejected"}},
        )
        print("Q7 ap-1: matched", result.matched_count, "modified", result.modified_count)


if __name__ == "__main__":
    main()
