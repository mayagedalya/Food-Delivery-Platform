# 01 - Environment Setup & Execution

Our project uses a comprehensive Docker environment to run the entire full-stack architecture smoothly. The system includes a Node.js server, a C++ server, a React Web client, a React Native Mobile client, and a MongoDB database.

## Prerequisites
- Docker & Docker Compose
- Windows PowerShell

## Running the System
To simplify the startup process and automatically resolve local network IP addresses for the Expo mobile client, we created a dedicated PowerShell script.

1. Open PowerShell in the root directory of the project.
2. Execute the run script:
   ```powershell
   .\run-project.ps1

## What happens behind the scenes:

- The script identifies your LAN IP.
- It sets up the required environment variables: Node (5000), C++ (8080), React (3000), and React Native (8081).
- It provides the `JWT_SECRET` used to sign login tokens: from your environment or a `.env` file if set (see `.env.example`), otherwise a random key generated for that run. The Node server will not start without it.
- It executes docker-compose --profile seed --ansi never up --build.
- The seed profile automatically populates the MongoDB with initial data (restaurants and users) so the app is immediately usable.

## Data Persistence
All data (users, restaurants, orders) is stored in MongoDB. The data is kept safe in the mongo volume, ensuring that restarting the Docker containers does not result in data loss.

## Password Storage
Passwords are hashed with bcrypt (salted, cost factor 10) and are never stored in plain text. If your local database was created before this change, reset it once with `docker-compose --profile seed down -v` and run the script again: the seed recreates the demo data.



