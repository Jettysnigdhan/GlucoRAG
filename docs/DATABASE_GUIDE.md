# GlucoRAG Database Architecture Guide

This document explains the database layer currently present in GlucoRAG. It is intended for developers reviewing or maintaining the project.

> **Scope:** This guide documents the repository implementation. It does not claim that every feature described here has been independently tested in every deployment environment. Demo records are synthetic and must not be treated as real patient data.

## 1. Overview

GlucoRAG uses SQLAlchemy as its Python Object Relational Mapper (ORM) and supports two relational database configurations:

- **SQLite** is the default local configuration: `sqlite:///./gluco.db`.
- **PostgreSQL** is configured in `docker-compose.yml` for the containerized stack.

The database layer is responsible for persistent application records such as users, profiles, CGM devices, glucose readings, predictions, meals, activities, alerts, insights, settings, coach messages, and refresh tokens.

## 2. Configuration

Database configuration is defined in `backend/app/config.py` using Pydantic Settings:

```python
DATABASE_URL: str = Field(default="sqlite:///./gluco.db")
```

The setting can be overridden through the environment or the backend's `.env` file. The settings model specifies:

```python
model_config = {
    "env_file": ".env",
    "extra": "ignore"
}
```

### Local SQLite

When no database URL is supplied, the application uses a local SQLite file named `gluco.db` relative to the backend process's working directory.

### Docker PostgreSQL

The root `docker-compose.yml` defines a PostgreSQL 15 Alpine service. The backend service receives a PostgreSQL URL through its `DATABASE_URL` environment variable and waits for the database health check before starting.

The compose file currently contains example credentials for local development. Replace them with securely managed environment variables before using a production deployment. Do not commit real credentials or secrets.

## 3. SQLAlchemy engine and sessions

Database connection setup is implemented in `backend/app/database/session.py`.

The module:

1. Reads `settings.DATABASE_URL`.
2. Normalizes a legacy `postgres://` prefix to `postgresql://`.
3. Creates a SQLite engine with `check_same_thread=False` when the URL starts with `sqlite`.
4. Otherwise creates a SQLAlchemy engine with `pool_pre_ping=True`, `pool_size=10`, and `max_overflow=20`.
5. Creates `SessionLocal` using `sessionmaker(autocommit=False, autoflush=False, bind=engine)`.
6. Defines `Base = declarative_base()` for the ORM models.

### Request-scoped database sessions

The `get_db()` dependency creates a session, yields it to the caller, and closes it in a `finally` block:

```python
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

FastAPI endpoints can receive this session using dependency injection:

```python
db: Session = Depends(get_db)
```

For example, the glucose API router uses this dependency for reading history, creating readings, updating records, and retrieving statistics.

## 4. ORM models and relationships

The current ORM model definitions are in `backend/app/models/__init__.py`. Each model maps a Python class to a relational database table through `__tablename__`.

The main tables include:

| Table | Purpose |
|---|---|
| `users` | User identity, email, password hash, and account flags |
| `profiles` | User profile and diabetes-related profile fields |
| `devices` | CGM device/provider metadata and connection state |
| `glucose_readings` | Timestamped glucose measurements, units, trends, status, and source |
| `glucose_predictions` | Stored forecast records |
| `meals` | Meal, portion, carbohydrate, calorie, and timestamp data |
| `activities` | Activity type, duration, intensity, and timestamp |
| `notes` | User-authored notes |
| `alerts` | Alert type, message, values, horizon, and read state |
| `insights` | Generated insight descriptions and categories |
| `coach_messages` | User/assistant conversation records |
| `education_content` | Educational articles |
| `notification_preferences` | Per-user notification options |
| `user_settings` | Units, target range, forecast horizon, theme, and preferences |
| `refresh_tokens` | Refresh-token records associated with users |

### Primary keys and foreign keys

Models use primary keys such as `id` to identify rows. Several user-owned tables include a `user_id` foreign key referencing `users.id`. For example, a glucose reading is associated with the user who owns it.

### ORM relationships

The `User` model defines relationships to records such as its profile, devices, glucose readings, predictions, meals, activities, alerts, and coach messages. These relationships let application code navigate related records through ORM objects.

Some relationships use `cascade="all, delete-orphan"`, so deleting a parent user through the ORM can also delete associated child records. Review this behavior carefully before implementing account deletion or retention requirements.

## 5. Database initialization

The `init_db()` function in `backend/app/database/session.py` imports the model classes and calls:

```python
Base.metadata.create_all(bind=engine)
```

This creates tables for registered models when they do not already exist. It is a basic table-initialization mechanism; it is not a substitute for a versioned schema migration tool when the schema evolves.

The same function includes a lightweight column check for the SQLite `glucose_readings` table. It checks for `notes` and `context` columns and adds them with `ALTER TABLE` if they are missing. The code logs and skips this check if the operation raises an exception.

For a production schema-evolution workflow, consider adopting Alembic migrations and testing migrations against both supported database configurations.

## 6. Demo database seeding

Demo data generation is implemented in `backend/app/database/seed.py` through `seed_database(db)`.

The function first checks whether `alex@gluco.health` already exists. If the demo user exists, it returns that user instead of creating the demo dataset again.

If the demo user is absent, the seed function creates a demo account and related sample records, including:

- A profile and user settings.
- Notification preferences.
- Example CGM devices.
- Synthetic glucose readings at five-minute intervals over approximately 24 hours.
- Example meals and activities.
- Alerts, insights, coach messages, and education articles.

The seeded glucose series is explicitly synthetic demonstration data. It is useful for populating the interface and exercising application flows, but it is not clinical data and must not be used for clinical decisions or model validation.

The demo account credentials are defined in the seed code. Treat them as development-only credentials and do not reuse them in a public or production environment.

## 7. Startup lifecycle

The FastAPI lifespan function in `backend/app/main.py` performs database setup during application startup:

1. Calls `init_db()` to initialize the ORM tables.
2. Creates a `SessionLocal` session.
3. Calls `seed_database(db)`.
4. Closes the session.
5. Starts the background CGM simulation task.

The background simulator periodically creates a mock CGM reading for the demo user when a connected device is available, saves it through a SQLAlchemy session, and then runs the forecast/alert workflow.

This is a mock simulation workflow; it should not be confused with a live connection to a commercial CGM provider.

## 8. Glucose reading API and persistence flow

The glucose router is implemented in `backend/app/api/glucose.py` under the `/api/glucose` prefix.

Relevant endpoints include:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/glucose/current` | Get the current reading and device state |
| GET | `/api/glucose/history` | Retrieve historical readings |
| POST | `/api/glucose/readings` | Create a reading |
| POST | `/api/glucose/readings/bulk` | Create multiple readings |
| PATCH | `/api/glucose/readings/{reading_id}` | Update a reading |
| DELETE | `/api/glucose/readings/{reading_id}` | Delete a reading |
| GET | `/api/glucose/stats` | Retrieve glucose statistics |

The create-reading endpoint obtains the authenticated user and request-scoped database session, then delegates persistence to `GlucoseService.add_reading(current_user.id, reading_in, db)`.

At a high level, the request flow is:

```text
Frontend
   |
   v
FastAPI glucose endpoint
   |
   +--> authenticated user
   |
   +--> get_db() session
   |
   v
GlucoseService
   |
   v
SQLAlchemy ORM
   |
   v
SQLite or PostgreSQL
```

The service layer owns the actual record operation; the API router provides HTTP handling, authentication dependencies, and database-session injection.

## 9. Local development notes

- The default SQLite database file is relative to the backend process working directory. Check the working directory when locating `gluco.db`.
- The Docker Compose configuration starts PostgreSQL and passes its connection URL to the backend.
- The backend's startup lifespan initializes tables and seeds the demo user.
- Do not assume `create_all()` updates existing table definitions when model columns change. Use explicit migrations for schema changes.
- Use synthetic seed data only for development and demonstration.

## 10. Security and production-readiness notes

The current repository configuration is suitable as a development/demo starting point, not a production security baseline. Before production use:

1. Move database passwords and JWT secrets to secure environment/secret management; do not hard-code or commit real secrets.
2. Replace the demo account and known demo password with a controlled development-only setup.
3. Restrict CORS origins to the actual trusted frontend origins.
4. Use a migration tool such as Alembic for schema changes.
5. Define backup, restore, retention, and deletion procedures for sensitive glucose and health-related records.
6. Review database permissions, TLS requirements, connection limits, and operational monitoring.
7. Test database initialization, CRUD operations, and migrations against both SQLite and PostgreSQL.

## 11. Source files

- `backend/app/config.py` — environment-backed application settings and default database URL.
- `backend/app/database/session.py` — engine, session factory, request dependency, and initialization.
- `backend/app/database/seed.py` — synthetic demo-data seeding.
- `backend/app/models/__init__.py` — SQLAlchemy models and relationships.
- `backend/app/main.py` — FastAPI lifespan and background simulation.
- `backend/app/api/glucose.py` — glucose API endpoints and database-session usage.
- `docker-compose.yml` — PostgreSQL and backend container configuration.

---

**Contribution note:** This guide documents the existing GlucoRAG database implementation. It is a documentation contribution and does not imply authorship of the underlying database code.
