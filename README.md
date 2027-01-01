# Job Portal

Advanced Databases (NoSQL), SE-2532, topic 11  
Murager Nurbayev, Temirlan Mukhametov and Ali Illubayev

Candidates search for jobs and track applications. Recruiters see the current candidate profile and up to five interview rounds for each application.

- [Assignment 3 report](docs/a3/A3_Nurbayev_Murager_SE-2532.pdf), [ERD](docs/a3/ERD.png), [CRD](docs/a3/CRD.png) and [four sample documents](data/samples/)
- [Midterm report](docs/midterm/Midterm_Nurbayev_Mukhametov_SE-2532.pdf), [six slides](docs/midterm/Job_Portal.pptx), [final CRD](docs/midterm/Final_CRD.png), [use cases](docs/midterm/Use_Case.png) and [sequence](docs/midterm/Sequence.png)
- [Validators](schema/create_collections.js), [generator](data/generate.py), [queries](queries/midterm/), [terminal screenshots](docs/midterm/results/) and [Python app](app/main.py)

[Assignment 3 snapshot](https://github.com/muryashin/job-portal-nosql-se-2532/tree/a3) and [Midterm snapshot](https://github.com/muryashin/job-portal-nosql-se-2532/tree/midterm)

## 1. Prepare a local test instance

Use PowerShell from the folder containing this README. Start with an empty **job_portal** database. These commands assume MongoDB Community Server 8.x or newer. The local test used MongoDB 9.0.9, MongoDB Shell 2.5.8, MongoDB Database Tools 100.20.1, Python 3.14.0, PyMongo 4.15.5 and PowerShell 7.7.0. Make sure the server, shell, mongoimport and Python are on PATH. The generator uses only the Python standard library.

```powershell
mongod --version
mongosh --version
mongoimport --version
python --version
python -m pip install -r app/requirements.txt
```

If you already have an empty local server, use its port and skip starting a second server. Otherwise open a separate PowerShell window in the project folder, run these commands and keep it open. This example uses a separate data directory and port for the class.

```powershell
New-Item -ItemType Directory -Path .demo-db -Force
mongod --dbpath .demo-db --bind_ip 127.0.0.1 --port 27117
```

In the original PowerShell window, set the variable for this session. Adjust the port if you used a different one. Set it again when opening a new terminal. The scripts read the environment directly. The .env.example file shows the variable name. Never commit credentials.

```powershell
$env:MONGODB_URI = "mongodb://127.0.0.1:27117"
mongosh "$env:MONGODB_URI" --quiet --eval 'db.runCommand({ ping: 1 })'
```

A successful ping returns ok equal to 1. Stop on any command error. The scripts never drop existing collections.

## 2. Build the database

Run these commands from the repository root in order. The first script creates four strict validators and two unique indexes. The generator regenerates the supplied JSON files and the matching samples using seed 11.

```powershell
mongosh "$env:MONGODB_URI" --quiet --file schema/create_collections.js
python data/generate.py
mongosh "$env:MONGODB_URI" --quiet --file data/insert_many.js
mongoimport --uri "$env:MONGODB_URI" --db job_portal --collection vacancies --file data/vacancies.json --jsonArray --stopOnError
mongoimport --uri "$env:MONGODB_URI" --db job_portal --collection applications --file data/applications.json --jsonArray --stopOnError
```

The insertMany script loads companies and candidates. The two mongoimport commands convert Extended JSON dates to BSON dates. IDs such as va-81 are strings. All profiles and applications are synthetic. The four files in data/samples are examples already present in the generated data. Do not reinsert them.

## 3. Check the import

```powershell
mongosh "$env:MONGODB_URI" --quiet --file checks/integrity.js
mongosh "$env:MONGODB_URI" --quiet --file checks/reject.js
```

Expected totals are 60 companies, 360 vacancies, 800 candidates and 3,200 applications. All five error counts should be zero. The 615 interview rounds are embedded. The rejection test deliberately uses the invalid status pending. It catches code 121, prints the reason and leaves the database unchanged.

## 4. Show the two live reads

Use a fresh import to match the slides. Start the shell from the repository root.

```powershell
mongosh "$env:MONGODB_URI"
```

Run the following inside mongosh. Use forward slashes on Windows too.

```javascript
use job_portal
load("queries/midterm/q01_search.js")
load("queries/midterm/q03_inbox.js")
exit
```

The search returns va-81, va-209 and va-42. The inbox shows ap-94 with Aigerim Sapar and her first video interview. Neither search changes data. Run the three Assignment 3 reads together with the following optional command in PowerShell.

```powershell
mongosh "$env:MONGODB_URI" --quiet --file queries/top3.js
```

## 5. Run the ten scripts in order

Run this block **once per fresh import** to reproduce the report. Q4 inserts ap-3201 and increases the total on va-81. Q7 depends on Q4. Q8 adds two temporary profiles and Q9 removes them. Q10 changes the employer shown by Q1 and Q2.

```powershell
mongosh "$env:MONGODB_URI" --quiet --file queries/midterm/q01_search.js
mongosh "$env:MONGODB_URI" --quiet --file queries/midterm/q02_details.js
mongosh "$env:MONGODB_URI" --quiet --file queries/midterm/q03_inbox.js
mongosh "$env:MONGODB_URI" --quiet --file queries/midterm/q04_apply.js
mongosh "$env:MONGODB_URI" --quiet --file queries/midterm/q05_dashboard.js
mongosh "$env:MONGODB_URI" --quiet --file queries/midterm/q06_history.js
mongosh "$env:MONGODB_URI" --quiet --file queries/midterm/q07_stage.js
mongosh "$env:MONGODB_URI" --quiet --file queries/midterm/q08_register.js
mongosh "$env:MONGODB_URI" --quiet --file queries/midterm/q09_cleanup.js
mongosh "$env:MONGODB_URI" --quiet --file queries/midterm/q10_rename.js
```

| File | Workload | Expected result on this run |
| --- | --- | --- |
| Q1 | 1 | Three Astana jobs sorted by publication date |
| Q2 | 2 | Junior Data Analyst with SQL and Power BI |
| Q3 | 3 | One application joined to the current candidate profile |
| Q4 | 4 | One new submission and one increment |
| Q5 | 5 | Totals of 2, 14 and 3 |
| Q6 | 6 | Active applications ap-94 and ap-1 |
| Q7 | 7 | One status change on ap-3201 |
| Q8 | 12 | New profiles ca-801 and ca-802 |
| Q9 | 13 | Two profiles deleted after checking references |
| Q10 | 11 | One company and seven vacancy names updated |

## 6. Run the driver and check the final state

```powershell
python app/main.py
mongosh "$env:MONGODB_URI" --quiet --file checks/integrity.js
```

The driver reads va-81 with Q2 and runs the Q7 status change on ap-1. It should print Saryarka Analytics and matched 1 modified 1. A second run changes zero records because the original status no longer matches. There are now 3,201 applications, 800 candidates and zero integrity errors.

## 7. Rehearse a rebuild on the disposable test database

Use the next step only for the disposable local job_portal database you created above. It deletes all its collections. Check the host and port first. If the database contains other work, use a new empty instance instead.

```powershell
mongosh "$env:MONGODB_URI"
```

In mongosh, verify the selected database before the drop.

```javascript
use job_portal
db.getName()
show collections
```

Only when the selected database is the disposable job_portal copy, run the following in mongosh.

```javascript
db.dropDatabase()
exit
```

Repeat sections 2 and 3, then run the two reads in section 4. End the separate mongod process with Ctrl+C in its own window when finished.

## Recovery notes

- A duplicate-key error usually means the seed data or Q4 ran twice. Check the IDs before doing any more writes.
- On a standalone instance Q4 has two separate writes. A failed increment can leave the total stale. Count actual applications for va-81 and set the stored total to that number. Do not add one a second time.
- If the rename stops halfway, read the current name from companies, set matching vacancy copies to that value, then rerun checks/integrity.js. No reference changes when a name changes.
- If a file is missing, check the working directory. Both load() and data/insert_many.js expect the repository root.

