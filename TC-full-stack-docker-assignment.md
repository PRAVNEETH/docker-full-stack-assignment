# Full-Stack Docker Deployment Assignment

## Objective

Build, containerize, and deploy a complete full-stack application using Docker.

The assignment is intentionally practical. You are expected to demonstrate that you can take a working application, package each component into Docker containers, connect the containers, persist database data, configure the application using environment variables, and publish the application images.

## Application to Build

Build a simple **Task Management Application**.

The application must contain three major components:

```text
                ┌─────────────────────┐
                │      Frontend       │
                │ React / Angular /   │
                │ Vue + Nginx         │
                └──────────┬──────────┘
                           │
                           │ HTTP / REST API
                           ▼
                ┌─────────────────────┐
                │       Backend       │
                │ REST API            │
                │ Node / Java / Python│
                └──────────┬──────────┘
                           │
                           │ Database connection
                           ▼
                ┌─────────────────────┐
                │      Database       │
                │ PostgreSQL / MySQL  │
                └──────────┬──────────┘
                           │
                           ▼
                    Docker Volume
```

You may choose the programming language/framework, but **Frontend, Backend, and Database must run as separate containers**.

---

# 1. Functional Requirements

## 1.1 Frontend

Create a simple UI for managing tasks.

The frontend should support:

- View all tasks
- Create a task
- Update a task
- Delete a task
- Change task status
- Display task details

Minimum task fields:

```text
id
title
description
status
created_at
updated_at
```

Suggested statuses:

```text
TODO
IN_PROGRESS
DONE
```

The frontend must communicate with the backend through REST APIs.

Do not connect the frontend directly to the database.

---

# 2. Backend Requirements

Create a REST API for the application.

Minimum APIs:

```text
GET    /api/tasks
GET    /api/tasks/{id}
POST   /api/tasks
PUT    /api/tasks/{id}
DELETE /api/tasks/{id}
```

You should also provide a simple health endpoint:

```text
GET /health
```

Example response:

```json
{
  "status": "UP"
}
```

The backend must connect to the database.

Database configuration must NOT be hardcoded in the application source code.

Use environment variables such as:

```text
DB_HOST
DB_PORT
DB_NAME
DB_USER
DB_PASSWORD
APP_ENV
```

---

# 3. Database Requirements

Use either:

- PostgreSQL
- MySQL

The database must run in its own Docker container.

Create the required table/schema for tasks.

Example:

```text
tasks
-----
id
title
description
status
created_at
updated_at
```

## Important Requirement: Data Persistence

Database data must survive container recreation.

For example:

```bash
docker compose down
docker compose up -d
```

After restarting the application, previously created tasks must still exist.

You must achieve this using a **Docker volume**.

Do NOT rely only on the container filesystem.

---

# 4. Docker Requirements

You must create Dockerfiles for the application components.

At minimum:

```text
frontend/
    Dockerfile

backend/
    Dockerfile
```

The database can use an official database image.

Your Dockerfiles should demonstrate proper Docker practices.

## Dockerfile Expectations

Your Dockerfile should demonstrate:

- Appropriate base image
- `WORKDIR`
- Dependency installation
- Application file copying
- Environment configuration where appropriate
- Appropriate `EXPOSE`
- Appropriate `CMD` and/or `ENTRYPOINT`
- Health check where appropriate
- Non-root execution where practical

Do not put passwords, tokens, API keys, or other secrets directly into the Dockerfile.

---

# 5. Docker Layer/Caching Requirement

Your Dockerfile should be written with Docker layer caching in mind.

For example, for a Node.js backend, prefer:

```dockerfile
COPY package*.json ./
RUN npm install
COPY . .
```

instead of:

```dockerfile
COPY . .
RUN npm install
```

The goal is to avoid reinstalling dependencies when only application source code changes.

You should be able to explain why your Dockerfile is structured this way.

---

# 6. .dockerignore

Create an appropriate `.dockerignore` file.

For example:

```text
node_modules
.git
*.log
.env
tmp
```

Do not unnecessarily copy local development files into the Docker image.

---

# 7. Docker Compose (Optional)

Docker Compose is **optional**.

You may use Docker Compose if you prefer it, but it is **not mandatory**.

You are free to demonstrate the complete application using individual Docker commands, as long as you can successfully build, run, network, configure, and manage the frontend, backend, and database containers.

### Option A — Docker Compose

If you choose Docker Compose, create:

```text
docker-compose.yml
```

or:

```text
compose.yaml
```

The Compose configuration should start the complete application.

Expected services:


```text
frontend
backend
database
```

Example architecture:

```text
                 app-network
                     │
        ┌────────────┼────────────┐
        │            │            │
     frontend     backend     database
        │            │            │
        │            └────────────┘
        │
        └── User Browser

                     database
                         │
                         ▼
                  postgres-data
                     volume
```

All required containers should communicate through a Docker network.

The backend must connect to the database using the **database service/container name**, not `localhost`.

For example:

```text
DB_HOST=database
```

Do not use:

```text
DB_HOST=localhost
```

inside the backend container.

---

# 8. Environment Variables

Do not hardcode environment-specific configuration.

Your Compose configuration should provide the required environment variables.

Example:

```text
APP_ENV=development

DB_HOST=database
DB_PORT=5432
DB_NAME=taskdb
DB_USER=taskuser
DB_PASSWORD=<your-password>
```

You may use an `.env` file for local development.

**Do not commit real secrets to Git.**

---

# 9. Ports

The application must be accessible from the host machine.

For example:

```text
Frontend: http://localhost:3000
Backend:  http://localhost:8080
Database: internal Docker network
```

You may choose different ports.

Clearly document your selected ports in the README.

The database does not need to be exposed to the host unless you have a specific reason.

---

# 10. Health Checks

Add health checks where appropriate.

At minimum, the backend should expose:

```text
GET /health
```

The health endpoint should be used to verify that the backend is running correctly.

If possible, configure Docker Compose health checks for the backend and database.

---

# 11. Docker Commands You Must Demonstrate

You must demonstrate that you understand the Docker lifecycle.

At minimum, demonstrate:

```bash
docker images
docker ps
docker ps -a

docker build
docker run

docker logs
docker exec

docker stop
docker rm

docker volume ls
docker network ls
```

You should be able to explain the purpose of each command you use.

---

# 12. Build and Run the Application

The complete application must be started successfully using **either Docker Compose or individual Docker commands**.

### If using Docker Compose

```bash
docker compose up -d
```

Verify:

```bash
docker compose ps
```

Check logs:

```bash
docker compose logs
```

### If NOT using Docker Compose

Show the equivalent Docker commands used to:

- Create the network
- Start the database
- Start the backend
- Start the frontend
- Configure environment variables
- Configure port mappings
- Verify the containers

The application must be accessible from a browser.

---

# 13. Persistence Test

This is a mandatory demonstration.

### Step 1

Start the application:

```bash
docker compose up -d
```

### Step 2

Create at least 2-3 tasks through the UI.

### Step 3

Verify that the tasks are stored in the database.

### Step 4

Stop/remove the application containers.

If using Compose:

```bash
docker compose down
```

If not using Compose, stop and remove the relevant containers manually:

```bash
docker stop <container>
docker rm <container>
```

Do not remove the database volume.

### Step 5

Start the application again.

If using Compose:

```bash
docker compose up -d
```

If not using Compose, recreate the containers using your Docker commands and attach the existing database volume.

### Step 6

Open the application.

The previously created tasks must still be available.

This proves that the database volume is working correctly.

---

# 14. Networking Test

You must demonstrate that the containers can communicate with each other.

The backend should connect to the database through the Docker network, whether you use Docker Compose or individual Docker commands.

The configuration should look conceptually like:

```text
backend
   |
   | DB_HOST=database
   |
   ▼
database
```

Do not configure the backend to connect to:

```text
localhost
127.0.0.1
```

for the database connection.

Explain in your README why `localhost` would refer to the backend container itself.

---

# 15. GitHub Repository

The complete source code must be pushed to your **respective GitHub repository**.

Each participant/team must maintain their own repository.

The GitHub repository must contain:

```text
frontend/
backend/
database/
compose.yaml
.env.example
.gitignore
README.md
```

Your repository must contain the complete source code and Docker-related configuration required to reproduce the application.

## GitHub Requirements

- [ ] Create your own GitHub repository for the assignment
- [ ] Push the complete source code
- [ ] Push frontend source code
- [ ] Push backend source code
- [ ] Push database/schema files
- [ ] Push Dockerfiles
- [ ] Push Docker Compose configuration
- [ ] Push `.dockerignore` files
- [ ] Push `.env.example`
- [ ] Push `README.md`
- [ ] Do NOT commit `.env` files containing passwords or secrets
- [ ] Do NOT commit API keys, tokens, passwords, or other secrets
- [ ] Use meaningful commit messages
- [ ] Keep the repository organized and runnable

The final submission must include the **GitHub repository URL**.

---

# 16. Docker Registry

Publish your application images to a Docker registry.

For this assignment, use **Docker Hub** unless instructed otherwise.

Each participant/team must publish their own application images.

You should publish at least:

```text
<dockerhub-user>/task-frontend:<tag>
<dockerhub-user>/task-backend:<tag>
```

Use meaningful tags, for example:

```text
v1.0.0
```

or:

```text
v1
```

Do not rely only on `latest`.

Required flow:

```text
Source Code
     │
     ▼
Docker Build
     │
     ▼
Docker Image
     │
     ▼
Docker Tag
     │
     ▼
Docker Hub
     │
     ▼
Docker Pull
     │
     ▼
Run Application
```

You should demonstrate:

```bash
docker login

docker build -t <dockerhub-user>/task-backend:v1 .
docker push <dockerhub-user>/task-backend:v1
```

Do the same for the frontend.

---

# 17. Deployment Test From Docker Hub

For the final demonstration, the application should be capable of running using the published images.

The objective is to prove that the application is not dependent on your local Docker build cache.

Demonstrate the following concept:

```text
Docker Hub
    │
    ├── frontend image
    │
    └── backend image
             │
             ▼
       Docker Compose
             │
             ▼
     Running Application
```

---

# 18. Logs and Troubleshooting

Intentionally demonstrate at least one troubleshooting scenario.

For example:

- Stop the backend.
- Check the application.
- Check container status.
- Check logs.
- Identify the problem.
- Start/restart the backend.
- Verify the application works again.

Use commands such as:

```bash
docker ps
docker compose ps
docker logs <container>
docker compose logs backend
docker inspect <container>
```

You should explain how you identified the problem.

---

# 19. Required Project Structure

Your project should have a structure similar to:

```text
task-management-app/
│
├── frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── ...
│
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── ...
│
├── database/
│   └── init/
│       └── schema.sql
│
├── compose.yaml          # Optional
├── .env.example
├── .gitignore
└── README.md
```

You may modify the structure based on your technology choice.

---

# 20. README Requirements

Your repository MUST contain a `README.md`.

The README must explain:

## Application

- What the application does
- Technology stack
- Architecture

## Prerequisites

Example:

```text
Docker
Docker Compose
Git
```

## Running Locally

Provide exact commands for your chosen approach.

If using Docker Compose:

```bash
docker compose up -d
```

If not using Docker Compose, document all required `docker network` and `docker run` commands.

## Stopping

```bash
docker compose down
```

## Logs

Show how to check logs.

## Environment Variables

Document all required environment variables.

## Ports

Document all exposed ports.

## Docker Images

Document the Docker Hub image names and tags.

## Architecture

Include a simple architecture diagram.

## Troubleshooting

Document at least 3 common problems and how you solved them.

---

# 21. Mandatory Demonstration

During the review/demo, you must show the following live:

### Application

- [ ] Open frontend in browser
- [ ] Create a task
- [ ] Update a task
- [ ] Delete a task
- [ ] Show task status

### Containers

- [ ] Show running containers
- [ ] Show frontend container
- [ ] Show backend container
- [ ] Show database container

### Networking

- [ ] Show Docker network
- [ ] Explain frontend → backend communication
- [ ] Explain backend → database communication
- [ ] Explain why database uses the service name instead of localhost

### Database

- [ ] Show database data
- [ ] Show Docker volume
- [ ] Stop/remove containers
- [ ] Start containers again
- [ ] Prove that data still exists

### Docker

- [ ] Show Dockerfiles
- [ ] Explain Dockerfile layer ordering
- [ ] Explain CMD vs ENTRYPOINT
- [ ] Explain image vs container
- [ ] Show logs
- [ ] Show container inspection
- [ ] Show environment variables

### GitHub

- [ ] Show the respective GitHub repository
- [ ] Show frontend source code
- [ ] Show backend source code
- [ ] Show Dockerfiles
- [ ] Show Docker Compose configuration
- [ ] Show README
- [ ] Provide the GitHub repository URL

### Docker Registry

- [ ] Show published frontend image
- [ ] Show published backend image
- [ ] Show image tags
- [ ] Pull images from Docker Hub
- [ ] Run using the published images
- [ ] Provide the Docker Hub repository/image URLs

---

# 22. Expected Final Result

At the end of the assignment, you should have:

```text
                     Browser
                        │
                        ▼
                 ┌─────────────┐
                 │  Frontend   │
                 │  Container  │
                 └──────┬──────┘
                        │
                        ▼
                 ┌─────────────┐
                 │   Backend   │
                 │  Container  │
                 └──────┬──────┘
                        │
                        ▼
                 ┌─────────────┐
                 │  Database   │
                 │  Container  │
                 └──────┬──────┘
                        │
                        ▼
                 ┌─────────────┐
                 │   Volume    │
                 │ Persistent  │
                 │    Data     │
                 └─────────────┘
```

The complete stack should be reproducible using Docker Compose **or an equivalent set of Docker commands**.

---

# 23. What Will Be Evaluated

The assignment will be evaluated based on practical implementation, not only whether the application works.

| Area | Evaluation |
|---|---|
| Frontend | Functional UI and API integration |
| Backend | REST APIs and proper error handling |
| Database | Correct schema and persistence |
| Dockerfile | Correct and efficient Dockerfile |
| Container Orchestration | Docker Compose is optional; equivalent individual Docker commands are accepted |
| Networking | Correct container-to-container communication |
| Volumes | Database data persistence |
| Environment Variables | No hardcoded environment-specific configuration |
| Docker Hub | Images successfully pushed and pulled |
| Troubleshooting | Ability to diagnose container problems |
| Documentation | Clear README and architecture |
| Docker Knowledge | Ability to explain implementation decisions |

---

# 24. Important Rules

1. Do not run the frontend, backend, and database directly on the host for the final demonstration.
2. Frontend, backend, and database must run as separate containers.
3. Do not hardcode database credentials in application source code.
4. Do not use `localhost` for backend-to-database communication.
5. Database data must persist through container recreation.
6. Use Docker Compose for the complete application.
7. Use a Docker network for service communication.
8. Use Docker volumes for persistent database data.
9. Create proper Dockerfiles for the application components.
10. Publish frontend and backend images to Docker Hub.
11. Document everything in `README.md`.
12. Be prepared to explain every important Docker configuration you use.

---

# 25. Final Submission

Submit the following:

### 1. GitHub Repository

```text
GitHub Repository:
<your-github-repository-url>
```

### 2. Docker Hub Images

```text
Frontend Image:
<dockerhub-user>/task-frontend:<tag>

Backend Image:
<dockerhub-user>/task-backend:<tag>
```

### 3. Application Access

Provide the URL/port used to access the application during the demonstration.

### 4. README

The GitHub repository must contain complete instructions for:

- Building the application
- Starting the application
- Stopping the application
- Environment variables
- Docker Compose (if used)
- Individual Docker commands (if Compose is not used)
- Database persistence
- Docker Hub images
- Troubleshooting

The evaluator should be able to clone the GitHub repository, pull the required images, and understand how to run the complete application.

---

# 26. Final Goal

The goal of this assignment is not simply:

> "Can you write a Dockerfile?"

The goal is:

> **Can you take a complete application and package, configure, network, persist, troubleshoot, publish, and run the entire application using Docker?**

You should be able to take your project to another machine with Docker installed and reproduce the application with minimal manual setup.
