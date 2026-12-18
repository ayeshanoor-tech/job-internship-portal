# ER Diagram — Group 8: Job & Internship Portal

```mermaid
erDiagram
    USERS ||--o{ COMPANIES : "creates (recruiter)"
    USERS ||--o{ JOBS : "posts (recruiter)"
    USERS ||--o| SEEKER_PROFILES : "has profile"
    USERS ||--o{ APPLICATIONS : "submits (job_seeker)"
    USERS ||--o{ SAVED_JOBS : "saves"
    COMPANIES ||--o{ JOBS : "offers"
    JOBS ||--o{ JOB_SKILLS : "requires"
    SKILLS ||--o{ JOB_SKILLS : "linked to"
    JOBS ||--o{ APPLICATIONS : "receives"
    JOBS ||--o{ SAVED_JOBS : "bookmarked by"

    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        enum role
        timestamp created_at
    }
    COMPANIES {
        int id PK
        int recruiter_id FK
        varchar name
        varchar country
        varchar website
        text description
        enum status
        timestamp created_at
    }
    JOBS {
        int id PK
        int company_id FK
        int recruiter_id FK
        varchar title
        enum type
        varchar city
        varchar country
        int salary_min
        int salary_max
        text description
        date deadline
        timestamp created_at
    }
    SKILLS {
        int id PK
        varchar name UK
    }
    JOB_SKILLS {
        int job_id PK,FK
        int skill_id PK,FK
    }
    SEEKER_PROFILES {
        int id PK
        int user_id FK,UK
        varchar education
        varchar skills_text
        varchar country
        varchar cv_url
        timestamp updated_at
    }
    APPLICATIONS {
        int id PK
        int job_id FK
        int seeker_id FK
        text cover_note
        enum status
        timestamp applied_at
    }
    SAVED_JOBS {
        int job_id PK,FK
        int seeker_id PK,FK
        timestamp saved_at
    }
```