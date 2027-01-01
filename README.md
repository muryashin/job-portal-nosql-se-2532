# Job Portal

Advanced Databases (NoSQL), SE-2532, topic 11  
Murager Nurbayev, Temirlan Mukhametov and Ali Illubayev

## Assignment 3

Candidates search for vacancies and apply for jobs. The model uses four collections. An application connects a candidate to a vacancy and holds up to five interview rounds.

- [Report](docs/a3/A3_Nurbayev_Murager_SE-2532.pdf)
- [Entity relationship diagram](docs/a3/ERD.png) and [editable ERD](docs/a3/ERD.drawio)
- [Collection relationship diagram](docs/a3/CRD.png) and [editable CRD](docs/a3/CRD.drawio)
- [One sample document per collection](data/samples/)
- [The three main reads in mongosh](queries/top3.js)

The examples use string IDs. Job va-81 belongs to co-42. Application ap-94 links ca-17 to va-81. Use an Extended JSON reader for BSON dates.

[Project repository](https://github.com/muryashin/job-portal-nosql-se-2532)
