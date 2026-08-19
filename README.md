# Task Management Application

## Technology Stack

Frontend:
React + Vite + Nginx

Backend:
FastAPI + SQLAlchemy

Database:
MySQL

Containerization:
Docker + Docker Compose

## Architecture

Browser
   ↓
React/Nginx :5173
   ↓
FastAPI :8000
   ↓
MySQL :3306
   ↓
Docker Volume

## Running

docker compose up -d

## Stop

docker compose down

## Logs

docker compose logs backend

## Ports

Frontend: 5173
Backend: 8000
Database: 3306 internal

## Environment Variables

DB_HOST
DB_PORT
DB_NAME
DB_USER
DB_PASSWORD

## Persistence

Explain task-mysql-data.

## Troubleshooting

...