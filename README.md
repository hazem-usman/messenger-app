# Messenger Application

CPS 490 — Capstone I
University of Dayton
Fall 2026

## 1. Project Overview

Messenger is a web-based messaging application that allows registered users to communicate through private and group conversations. Users can create accounts, log in, start conversations, send messages, and retrieve previously stored messages.

The application supports real-time message delivery through Socket.IO and persistent storage through MongoDB. It also uses JWT authentication and conversation membership checks to restrict access to private and group messages.

## 2. Prerequisites

The application was developed and tested locally with the following software:

| Software | Version |
|---|---|
| Node.js | 24.21.0 (Node.js 24 LTS) |
| npm | 11.19.0 |
| Docker Compose | 5.6.0 |
| MongoDB | 7.0 (Docker image) |
| Git | Required for cloning and version control |

Docker Desktop or another compatible Docker installation must be installed and running before starting MongoDB.

## 3. Required Technologies and Dependencies

The application uses the prescribed technology stack:

| Technology | Purpose |
|---|---|
| Node.js | Runs the backend application |
| Express | Implements the HTTP API |
| MongoDB | Stores users, conversations, and messages |
| Mongoose | Defines database models and handles database operations |
| React | Implements the browser interface |
| Vite | Runs the frontend development server and builds the React application |
| bcrypt | Hashes user passwords |
| JSON Web Tokens (JWT) | Authenticates user sessions |
| Socket.IO | Delivers messages in real time |
| Docker Compose | Runs MongoDB locally |
| Git/GitHub | Provides version control and project submission |

The project also uses the following supporting dependencies:

| Dependency | Purpose |
|---|---|
| `jsonwebtoken` | Creates and verifies JWT authentication tokens |
| `dotenv` | Loads configuration variables from `.env` |
| `socket.io-client` | Connects the React client to the Socket.IO server |
| `react-dom` | Renders the React interface in the browser |
| `@vitejs/plugin-react` | Provides React integration for Vite |

Dependencies are declared in the root, `client`, and `server` package files.

## 4. Installation and Configuration

### 4.1 Clone the Repository

Clone the project from GitHub:

```powershell
git clone https://github.com/UD-CPS490-26F/cps490-26f-usmanh2.git
cd cps490-26f-usmanh2
```

Access to the repository may require GitHub authorization.

### 4.2 Install Dependencies

From the project root, run:

```powershell
npm ci
```

This installs the dependencies for the root project and its `client` and `server` workspaces using the committed `package-lock.json`.

### 4.3 Configure Environment Variables

Create a local `.env` file by copying the provided example:

```powershell
Copy-Item .env.example .env
```

The example file contains:

```dotenv
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27018/messenger
JWT_SECRET=replace_this_with_a_long_random_secret
```

Replace `JWT_SECRET` with a long, randomly generated secret before running the application.

The `.env` file contains local configuration and must not be committed to GitHub. The `.gitignore` file excludes `.env` while allowing `.env.example` to be tracked.

## 5. Running the Application

The application requires MongoDB, the Express backend, and the React frontend to be running.

### 5.1 Start MongoDB

Make sure Docker is running.

From the project root, execute:

```powershell
docker compose up -d mongodb
```

The Docker Compose configuration uses the MongoDB 7.0 image and maps port `27018` on the host to port `27017` inside the container.

To verify that the container is running:

```powershell
docker compose ps
```

To inspect MongoDB logs:

```powershell
docker compose logs mongodb
```

MongoDB uses a named Docker volume to preserve stored data across container restarts.

### 5.2 Start the Backend

Open a separate terminal in the project root and run:

```powershell
npm run start --workspace=server
```

The backend loads environment variables from the root `.env` file, connects to MongoDB, and starts the Express HTTP server.

By default, the backend listens on:

`http://localhost:3000`

Keep this terminal running while using the application.

### 5.3 Verify Backend and Database Connectivity

To check that the backend is running:

```powershell
curl.exe http://localhost:3000/api/health
```

A successful response contains:

```json
{
  "status": "ok",
  "message": "Messenger backend is running."
}
```

To verify that the database connection is ready:

```powershell
curl.exe http://localhost:3000/api/ready
```

When MongoDB is connected, the endpoint returns HTTP `200` with:

```json
{
  "status": "ready",
  "databaseConnected": true
}
```

If MongoDB is not connected, the readiness endpoint returns HTTP `503`.

### 5.4 Start the React Client

Open another terminal in the project root and run:

```powershell
npm run dev --workspace=client
```

Vite starts the frontend development server.

Open the URL displayed in the terminal, normally:

`http://localhost:5173`

The Vite development configuration forwards HTTP requests beginning with `/api` to the backend at `http://localhost:3000`.

The frontend, backend, and MongoDB container must be running for the complete application to function.

## 6. Verification and Build Checks

Verification procedures and recorded results are documented in `docs/verification.md`.

### 6.1 Functional and API Verification

The application was verified manually using browser interactions, PowerShell commands, and HTTP API requests. Detailed procedures and results for all 35 functional verification tests are documented in `docs/verification.md`.

After starting MongoDB, the backend, and the frontend, run the following commands in PowerShell to check the backend:

**Backend health check:**

```powershell
curl.exe -i http://localhost:3000/api/health
```

Expected result: HTTP `200 OK`, indicating that the backend is running.

**Database readiness check:**

```powershell
curl.exe -i http://localhost:3000/api/ready
```

Expected result: HTTP `200 OK` with `"databaseConnected":true`.

**Authentication protection check:**

```powershell
curl.exe -i http://localhost:3000/api/auth/me
```

Expected result: HTTP `401 Unauthorized` because no authentication token was provided.

For complete authentication, conversation, messaging, persistence, authorization, and real-time verification, follow the manual commands and procedures in `docs/verification.md`.

Section 1 of `docs/verification.md` contains 35 functional verification tests covering:

- User registration, login, logout, and JWT authentication
- Private conversation creation and duplicate prevention
- Group conversation creation and messaging
- Message persistence and offline recovery
- Input validation and error handling
- HTTP and Socket.IO authorization
- Frontend loading, empty states, and connection handling

The tests were conducted manually using browser interactions, PowerShell commands, and HTTP API requests.

The documented results were:

**35 PASS, 0 FAIL**

To reproduce these checks, start the application using Section 5 and follow the procedures and commands in `docs/verification.md`.

### Obtaining a JWT for API Verification

Some API endpoints require authentication using a JSON Web Token (JWT). A token can be obtained by registering an account through the Messenger interface and then logging in through the HTTP API.

First, create a user account through the React interface if one does not already exist.

Then, in PowerShell, authenticate using the account's username and password:

```powershell
$body = @{
    username = "your_username"
    password = "your_password"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -ContentType "application/json" -Body $body

$env:TEST_TOKEN = $response.token
```

Replace `your_username` and `your_password` with the credentials of a registered test account.

The JWT is stored in the `TEST_TOKEN` environment variable for the current PowerShell session.

To verify that authentication works, run:

```powershell
curl.exe -i -X GET "http://localhost:3000/api/auth/me" -H "Authorization: Bearer $env:TEST_TOKEN"
```

Expected result: HTTP `200 OK`, returning information about the authenticated user.

The token can also be used to access other protected API endpoints. For example:

```powershell
curl.exe -i -X GET "http://localhost:3000/api/conversations" -H "Authorization: Bearer $env:TEST_TOKEN"
```

Expected result: HTTP `200 OK`, returning the conversations accessible to the authenticated user. The response may contain an empty list if the user has not created or joined any conversations.

JWTs expire, so the user must log in again to obtain a new token when necessary. Authentication tokens and passwords should not be committed to GitHub.

For the complete API verification procedures, see `docs/verification.md`.

### 6.2 Manual Acceptance Demonstrations

Section 2 of `docs/verification.md` contains the five manual acceptance demonstrations required by IA-06:

| Test ID | Scenario |
|---|---|
| AC-01 | Alice and Bob exchange messages in a direct conversation |
| AC-02 | A message is delivered in real time without refreshing |
| AC-03 | Bob retrieves a message sent while he was logged out |
| AC-04 | Alice, Bob, and Carol participate in group messaging, while an outsider is denied access |
| AC-05 | An outsider is denied access to Alice and Bob's private conversation |

The documented results were:

**5 PASS, 0 FAIL**

These demonstrations use independent browser sessions and HTTP API verification. Screenshots are included as supplementary evidence.

### 6.3 Automated Testing

Automated unit and API/integration test suites were not implemented.

The existing `npm test` scripts are placeholders and do not execute a test suite. Functional verification and acceptance testing are documented in `docs/verification.md` instead.

### 6.4 Frontend Production Build

To check that the React application builds successfully, run:

```powershell
npm run build --workspace=client
```

The build generates production frontend files in `client/dist/`.

The build was successfully verified using Vite 8.3.4, with 44 modules transformed and no reported build errors.

To preview the generated frontend build locally, run:

```powershell
npm run preview --workspace=client
```

The generated `dist` directory is excluded from Git by `.gitignore`.

## 7. Troubleshooting

### 7.1 Missing JWT Secret

If authentication fails because the JWT secret is missing, confirm that the root `.env` file exists and contains a valid `JWT_SECRET`.

Restart the backend after updating the configuration.

### 7.2 MongoDB Connection Failure

If the backend cannot connect to MongoDB:

1. Confirm Docker is running.
2. Run `docker compose ps` to check the container.
3. Run `docker compose logs mongodb` to inspect database errors.
4. Confirm that `.env` contains `MONGODB_URI=mongodb://127.0.0.1:27018/messenger`.
5. Restart the backend after MongoDB is available.

### 7.3 Backend Port Already in Use

If port `3000` is occupied, stop the process using that port or change the backend port in `.env`.

If the backend port is changed, update the frontend's API proxy and any Socket.IO connection configuration to use the new port.

### 7.4 MongoDB Port Already in Use

If port `27018` is occupied, stop the conflicting service or change the host port mapping in `compose.yaml`.

If the mapping is changed, update `MONGODB_URI` to use the new host port.

### 7.5 Frontend Port Already in Use

If port `5173` is occupied, Vite may select another available port.

Use the URL displayed in the terminal.

### 7.6 Authentication Failures

If an API request returns HTTP `401 Unauthorized`, verify that the user is authenticated and that the JWT has not expired.

Log in again to obtain a new token when necessary.

### 7.7 Real-Time Messaging Problems

If messages are not delivered in real time:

1. Confirm that the backend is running.
2. Confirm that the users are logged in.
3. Confirm that the users have opened the appropriate conversation.
4. Check the browser and backend terminals for connection errors.
5. Restart the backend if necessary and allow the client to reconnect.

Previously stored messages can be retrieved through the conversation history after reconnection.

## 8. Known Limitations

The following requirements were not implemented:

- **FR-08:** Removing members from an existing group conversation.
- **FR-09:** Blocking other users.

Additional limitations include:

- The application was tested locally and has not been deployed to a public hosting provider.
- Automated unit and integration tests were not implemented under the instructor's exception.
- The application has not undergone exhaustive production security, scalability, or performance testing.
- The documented setup is intended for local development and verification rather than production hosting.

## 9. Release and Deployment Procedure

A public deployment provider was not specified for IA-06. The required release is a reproducible local application distributed through the GitHub repository.

### 9.1 Reproduce the Application From a Clean Clone

1. Install Node.js 24 LTS, npm, Docker, Docker Compose, and Git.
2. Clone the repository.
3. Run `npm ci` from the project root.
4. Copy `.env.example` to `.env`.
5. Replace the example JWT secret with a secure local secret.
6. Start MongoDB using `docker compose up -d mongodb`.
7. Start the backend using `npm run start --workspace=server`.
8. Verify backend and database connectivity using `/api/health` and `/api/ready`.
9. Start the frontend using `npm run dev --workspace=client`.
10. Open the frontend URL and verify that registration, login, and messaging work.
11. Run `npm run build --workspace=client` to verify the production frontend build.
12. Follow `docs/verification.md` to reproduce the functional verification tests and manual acceptance demonstrations.

### 9.2 Stop Local Services

Stop the backend and frontend using `Ctrl+C` in their respective terminals.

Stop the MongoDB container using:

```powershell
docker compose down
```

The MongoDB named volume retains stored data unless the volume is explicitly removed.

### 9.3 Version Control and Submission

The source code, configuration example, documentation, and dependency manifests are maintained in GitHub.

The local `.env` file, installed dependencies, generated build files, and other ignored files are excluded from the repository.

The release is submitted through the course GitHub repository. No external hosting service or production credentials are required.