"""Rebuild the Job Portal dataset from a fixed seed, without external packages."""
import json
import random
from datetime import datetime, timedelta
from pathlib import Path

folder = Path(__file__).resolve().parent
(folder / "samples").mkdir(exist_ok=True)
rng = random.Random(11)


def date(value):
    return {"$date": value.strftime("%Y-%m-%dT%H:%M:%SZ")}


def save(name, rows, sample):
    with (folder / (name + ".json")).open("w", encoding="utf-8", newline="\n") as f:
        json.dump(rows, f, indent=2)
    with (folder / "samples" / (name + ".json")).open("w", encoding="utf-8", newline="\n") as f:
        json.dump(rows[sample - 1], f, indent=2)
    print(name, len(rows))


cities = ["Astana", "Astana", "Almaty", "Almaty", "Shymkent", "Karaganda", "Aktobe"]
brands = ["Arka", "Alatau", "Samal", "Orda", "Tumar", "Zhetisu",
          "Altai", "Aspan", "Tarlan", "Baiterek"]
sectors = ["Systems", "Logistics", "Studio", "Retail", "Finance", "Software"]
companies = []
for i in range(1, 61):
    name = brands[(i - 1) % 10] + " " + sectors[(i - 1) // 10]
    companies.append({"_id": f"co-{i}", "name": name, "city": rng.choice(cities),
                      "website": "https://" + name.lower().replace(" ", "-") + ".example"})
# Keep the four linked examples from Assignment 3 in this larger dataset.
companies[41].update(name="Saryarka Labs", city="Astana", website="https://saryarka.example")
save("companies", companies, 42)

first = ["Dias", "Aruzhan", "Ayan", "Madina", "Alan", "Aliya", "Nurlan",
         "Diana", "Amina", "Arman", "Adil", "Asel", "Madi", "Zarina"]
last = ["Turan", "Askar", "Bulat", "Daulet", "Nazar", "Sultan", "Akan",
        "Zhan", "Rakhim", "Amir", "Serik", "Nuraly", "Kairat", "Aral"]
skills = ["SQL", "Python", "Power BI", "Excel", "Go", "Git", "JavaScript",
          "CSS", "Figma", "Java", "Docker", "Postman", "Linux"]
candidates = []
for i in range(1, 801):
    name = rng.choice(first) + " " + rng.choice(last)
    email = name.lower().replace(" ", ".") + str(i) + "@example.org"
    candidates.append({"_id": f"ca-{i}", "fullName": name, "email": email,
                       "city": rng.choice(cities), "skills": rng.sample(skills, rng.randint(2, 6))})
candidates[16].update(fullName="Aigerim Sapar", email="aigerim.sapar@example.org",
                      city="Astana", skills=["SQL", "Python", "Power BI"])
save("candidates", candidates, 17)

roles = [
    ("Data Analyst", ["SQL", "Power BI"], "Build sales reports and check incoming data."),
    ("Python Developer", ["Python", "Git"], "Develop APIs and maintain import scripts."),
    ("Backend Developer", ["Go", "SQL"], "Build services for customer accounts."),
    ("QA Engineer", ["Postman", "SQL"], "Test releases and reproduce API defects."),
    ("Business Analyst", ["Excel", "SQL"], "Track costs and document business rules."),
    ("DevOps Engineer", ["Linux", "Docker"], "Deploy services and monitor uptime."),
    ("Frontend Developer", ["JavaScript", "CSS"], "Build accessible web forms."),
    ("Design Intern", ["Figma"], "Prepare prototypes and test page layouts.")
]
vacancies = []
published = {}
for i in range(1, 361):
    employer = companies[(i - 1) % 60]
    title, required, description = rng.choice(roles)
    posted = datetime(2026, 3, 1, 8) + timedelta(days=rng.randrange(274), hours=rng.randrange(9))
    status = "open" if posted.month >= 10 else "closed"
    job = {"_id": f"va-{i}", "company": {"id": employer["_id"], "name": employer["name"]},
           "title": title, "city": employer["city"], "status": status,
           "postedAt": date(posted), "salaryKZT": rng.randrange(5, 17) * 50000,
           "description": description, "skills": required, "applicationCount": 0}
    if i == 81:
        posted = datetime(2026, 12, 2, 8)
        job.update(company={"id": "co-42", "name": "Saryarka Labs"},
                   title="Junior Data Analyst", city="Astana", status="open",
                   postedAt=date(posted), salaryKZT=450000, skills=["SQL", "Power BI"],
                   description="Build weekly sales reports and check data quality.")
    vacancies.append(job)
    published[i] = posted

applications = []
pairs = set()
for i in range(1, 3201):
    # A square makes low-numbered vacancies more popular than high-numbered ones.
    while True:
        v = 1 + int(rng.random() ** 2 * 360)
        c = rng.randint(1, 800)
        if v != 81 and c != 17 and (v, c) not in pairs:
            break
    if i == 1:
        v, c = 1, 17
    if i == 94:
        v, c = 81, 17
    pairs.add((v, c))
    vacancies[v - 1]["applicationCount"] += 1
    start = published[v] + timedelta(hours=rng.randint(1, 240))
    status = rng.choices(["submitted", "rejected", "interview", "hired"], [44, 39, 13, 4])[0]
    if i == 1:
        status = "submitted"
    if i == 94:
        start = datetime(2026, 12, 5, 9, 15)
        status = "interview"
    rounds = []
    if status in ("interview", "hired"):
        total = rng.choice([1, 1, 1, 1, 2])
        for n in range(1, total + 1):
            when = (start + timedelta(days=4 * n)).replace(hour=10)
            state = "completed" if status == "hired" or n < total else "scheduled"
            rounds.append({"round": n, "startsAt": date(when),
                           "mode": rng.choice(["video", "phone", "onsite"]), "state": state})
    if i == 94:
        rounds = [{"round": 1, "startsAt": date(datetime(2026, 12, 10, 10)),
                   "mode": "video", "state": "scheduled"}]
    applications.append({"_id": f"ap-{i}", "vacancyId": f"va-{v}", "candidateId": f"ca-{c}",
                         "appliedAt": date(start), "status": status, "interviews": rounds})

save("vacancies", vacancies, 81)
save("applications", applications, 94)
