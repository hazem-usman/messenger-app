# Messenger: Verification

## 1. API and Functional Verification


### 1.1 Test Environment and Setup

The Messenger application was verified locally using a React frontend, a Node.js/Express backend, and MongoDB for persistent storage. Verification was performed through the application's frontend and direct HTTP API requests using Windows PowerShell.

**Test Environment:**

- Operating system: Windows
- Frontend: React
- Backend: Node.js with Express
- Database: MongoDB running through Docker Desktop
- Real-time communication: Socket.IO
- API testing tools: Windows PowerShell, `curl.exe`, `Invoke-RestMethod`, and `Invoke-WebRequest`
- Backend address: `http://localhost:3000`

**Application Setup:**

1. Open Docker Desktop and ensure that Docker is running.
2. Open a PowerShell terminal in the project's root directory.
3. Start MongoDB using Docker Compose:

   ```powershell
   docker compose up -d mongodb
   ```

4. Verify that the MongoDB container is running:

   ```powershell
   docker compose ps
   ```

   Confirm that the MongoDB service is running and healthy, if a health check is configured.

5. Start the Express backend:

   ```powershell
   npm run start --workspace=server
   ```

6. Open a separate PowerShell terminal in the project's root directory and start the React frontend:

   ```powershell
   npm run dev --workspace=client
   ```

7. Open the Messenger application in a browser.
8. Use additional browser sessions to test interactions between different registered users.

**Test Accounts:**

Three registered accounts were used for the initial verification:

| Username | Purpose |
|---|---|
| `testauth03` | Private and group messaging participant |
| `testauth03api` | Private and group messaging participant; authenticated API testing |
| `testauth04` | Group messaging participant; non-member for private conversation authorization tests |

**Verification Approach:**

The application was verified using manually executed HTTP API requests and frontend interactions. Each test documents its procedure, expected result, observed result, and outcome.

The verification covered user registration and authentication, direct and group conversations, message submission and retrieval, persistent storage, authorization, real-time message delivery, and input validation.

Multiple independent browser sessions were used to verify communication between registered users. HTTP requests were executed through Windows PowerShell to inspect API responses and verify backend behavior.

The required three-account manual acceptance demonstration is documented separately in Section 2.


### 1.2 Authentication Tests

#### AUTH-01: Access Conversations Without Authentication

**Requirement:** NFR-01

**Purpose:** Verify that unauthenticated users cannot retrieve conversations.

**Test Procedure:**

1. Start MongoDB and the Express backend.
2. Open a separate PowerShell terminal.
3. Run the following command:

   ```powershell
   curl.exe -i http://localhost:3000/api/conversations
   ```

**Expected Result:**

The server returns HTTP 401 Unauthorized because no JWT was provided.

**Observed Result:**

The server returned HTTP 401 Unauthorized with the following JSON response:

```json
{"error":"Authentication required."}
```

**Outcome:** PASS — The server rejected the unauthenticated request.


#### AUTH-02: Access Conversations With an Invalid JWT

**Requirement:** NFR-01

**Purpose:** Verify that the server rejects invalid authentication tokens.

**Test Procedure:**

1. Start MongoDB and the Express backend.
2. Open a separate PowerShell terminal.
3. Run the following command:

   ```powershell
   curl.exe -i -H "Authorization: Bearer invalid-token" http://localhost:3000/api/conversations
   ```

**Expected Result:**

The server returns HTTP 401 Unauthorized because the provided JWT is invalid.

**Observed Result:**

The server returned HTTP 401 Unauthorized with the following JSON response:

```json
{"error":"Invalid or expired authentication token."}
```

**Outcome:** PASS — The server rejected the invalid authentication token.


#### AUTH-03: Successful User Registration

**Requirement:** FR-01

**Purpose:** Verify that new users can register through the frontend and directly through the backend API.

**Test Procedure:**

1. Start MongoDB, the Express backend, and the React frontend.
2. Open Messenger in a browser.
3. Register a new account with the username `testauth03` and a valid password.
4. Open a PowerShell terminal and run:

   ```powershell
   curl.exe -i -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d '{\"username\":\"testauth03api\",\"password\":\"TestPassword12345\"}'
   ```

**Expected Result:**

Both registrations succeed. The API returns HTTP 201 Created and the new user's ID and username.

**Observed Result:**

- Frontend registration of `testauth03` succeeded.
- API registration returned HTTP 201 Created with the following response:

```json
{"user":{"id":"6ae558a43430dd3aa4a9c380","username":"testauth03api"}}
```

**Outcome:** PASS — User registration succeeded through both the frontend and backend API.


#### AUTH-04: Duplicate User Registration

**Requirement:** FR-01

**Purpose:** Verify that the backend rejects registration attempts using an existing username.

**Test Procedure:**

1. Start MongoDB and the Express backend.
2. Register an account with the username `testauth03api`.
3. Open a PowerShell terminal and run:

   ```powershell
   curl.exe -i -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d '{\"username\":\"testauth03api\",\"password\":\"TestPassword12345\"}'
   ```

**Expected Result:**

The server returns HTTP 409 Conflict because the username is already registered.

**Observed Result:**

The server returned HTTP 409 Conflict with the following JSON response:

```json
{"error":"Username is already taken."}
```

**Outcome:** PASS — The backend rejected registration with an existing username.


#### AUTH-05: Invalid Registration Input

**Requirement:** FR-01

**Purpose:** Verify that the backend rejects registration attempts with invalid passwords.

**Test Procedure:**

1. Start MongoDB and the Express backend.
2. Open a PowerShell terminal.
3. Run the following command:

   ```powershell
   curl.exe -i -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d '{\"username\":\"testauth05\",\"password\":\"short\"}'
   ```

**Expected Result:**

The server returns HTTP 400 Bad Request because the password is shorter than the required 12 characters.

**Observed Result:**

The server returned HTTP 400 Bad Request with the following JSON response:

```json
{"error":"Username must start with a letter and contain 3–32 letters, numbers, or underscores. Password must be at least 12 characters and no more than 72 UTF-8 bytes."}
```

**Outcome:** PASS — The backend rejected registration with an invalid password.


#### AUTH-06: Successful User Login

**Requirement:** NFR-01

**Purpose:** Verify that a registered user can authenticate with valid credentials.

**Test Procedure:**

1. Start MongoDB and the Express backend.
2. Open a PowerShell terminal.
3. Run:

   ```powershell
   curl.exe -i -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{\"username\":\"testauth03api\",\"password\":\"TestPassword12345\"}'
   ```

**Expected Result:**

The server returns HTTP 200 OK with a JWT, token information, and the authenticated user's details.

**Observed Result:**

The server returned HTTP 200 OK with the following information:

- `token`: JWT returned (omitted from documentation)
- `tokenType`: `Bearer`
- `expiresIn`: `900`
- `user.username`: `testauth03api`

**Outcome:** PASS — The backend successfully authenticated the registered user and issued a JWT.


#### AUTH-07: Invalid User Login

**Requirement:** NFR-01

**Purpose:** Verify that the backend rejects login attempts with incorrect credentials.

**Test Procedure:**

1. Start MongoDB and the Express backend.
2. Open a PowerShell terminal.
3. Run:

   ```powershell
   curl.exe -i -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{\"username\":\"testauth03api\",\"password\":\"WrongPassword12345\"}'
   ```

**Expected Result:**

The server returns HTTP 401 Unauthorized because the password is incorrect.

**Observed Result:**

The server returned HTTP 401 Unauthorized with the following JSON response:

```json
{"error":"Invalid username or password."}
```

**Outcome:** PASS — The backend rejected the incorrect login credentials.


#### AUTH-08: Current Authenticated User

- **Requirement:** NFR-01
- **Procedure:**
  1. Log in through the frontend as `testauth03api`.
  2. Verify the welcome message in the top-right corner of the Messenger interface, next to the Logout button.
  3. Log out and log in as `testauth04`.
  4. Verify that the welcome message updates to reflect the new account.
- **Expected Result:** The welcome message in the top-right corner displays the username of the currently authenticated user.
- **Observed Result:** The welcome message displayed `testauth03api` when logged in with that account and changed to `testauth04` after switching accounts.
- **Outcome:** PASS


#### AUTH-09: Logout Verification

- **Requirement:** NFR-01
- **Procedure:**
  1. Log in through the frontend as `testauth04`.
  2. Click the Logout button in the top-right corner.
  3. Verify that the application returns to the login page.
  4. Click the browser's Back button.
  5. Click the browser's Forward button.
- **Expected Result:** Logging out returns the user to the login page, and browser navigation does not restore access to the authenticated Messenger interface.
- **Observed Result:** Clicking Logout returned the application to the login page. Clicking Back opened the previous browser page (Google/new tab), and clicking Forward returned to the Messenger login page without restoring the authenticated interface.
- **Outcome:** PASS


#### AUTH-10: Password Hashing Verification

- **Requirement:** NFR-01; IA-06 Section 4.1
- **Procedure:**
  1. Inspect `server/routes/auth.js` to verify that registration hashes passwords using bcrypt and login verifies passwords using `bcrypt.compare()`.
  2. Open the MongoDB shell using `docker compose exec mongodb mongosh`.
  3. Switch to the Messenger database using `use messenger`.
  4. Query the existing test account:

     ```javascript
     db.users.findOne(
       { username: "testauth03api" },
       { _id: 0, username: 1, passwordHash: 1, password: 1 }
     )
     ```

- **Expected Result:** Passwords are stored as bcrypt hashes rather than plaintext. The stored hash uses the configured bcrypt cost factor of 12.
- **Observed Result:** The `testauth03api` record contained a `passwordHash` beginning with `$2b$12$` and did not contain a plaintext `password` field. The registration endpoint uses `bcrypt.hash(password, 12)`, and the login endpoint uses `bcrypt.compare()` to verify submitted passwords.
- **Outcome:** PASS


#### AUTH-11: JWT Identity Verification

- **Requirement:** NFR-01; IA-06 Section 4.1
- **Procedure:**
  1. Log in as `testauth03api` using `POST /api/auth/login` and obtain a JWT.
  2. Send a GET request to `/api/auth/me` using `curl.exe` with the JWT in the Authorization header.
  3. Inspect `server/middleware/requireAuth.js` to verify that the backend derives the authenticated user ID from the verified JWT.
- **Expected Result:** The protected endpoint returns the user associated with the JWT, and the authentication middleware derives user identity from the verified token rather than a client-supplied user ID.
- **Observed Result:** The login request returned HTTP 200. The authenticated GET request to `/api/auth/me` returned HTTP 200 with username `testauth03api` and the corresponding user ID. Code inspection confirmed that `requireAuth` uses `verifyAccessToken(token)` and `User.findById(userId)` to establish the authenticated identity.
- **Outcome:** PASS


### 1.3 Direct and Group Conversation Tests


#### CONV-01: Private Conversation Creation and Retrieval

**Requirement:** FR-02

**Purpose:** Verify that two registered users can create and access a private conversation.

**Test Procedure:**

1. Start MongoDB, the Express backend, and the React frontend.
2. Log in as `testauth03` in a regular browser session.
3. Log in as `testauth03api` in a separate private browser session.
4. From `testauth03`, search for `testauth03api` and create a private conversation.
5. Verify that both accounts can access the conversation.
6. Authenticate as `testauth03api` through the API:

   ```powershell
   $body = @{ username = "testauth03api"; password = "TestPassword12345" } | ConvertTo-Json
   $response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -ContentType "application/json" -Body $body
   $token = $response.token
   ```

7. Retrieve conversations using:

   ```powershell
   curl.exe -i -H "Authorization: Bearer $token" http://localhost:3000/api/conversations
   ```

**Expected Result:**

The private conversation is accessible to both registered users. The API returns HTTP 200 OK and includes the conversation with both users listed as members.

**Observed Result:**

- The private conversation was successfully created through the frontend.
- Both users could access the conversation.
- The API returned HTTP 200 OK.
- The response included a conversation with `type` set to `direct` and both `testauth03` and `testauth03api` listed as members.

**Outcome:** PASS — Private conversation creation and authenticated retrieval succeeded.


#### CONV-02: Duplicate Private Conversation Prevention

**Requirement:** FR-02

**Purpose:** Verify that creating another private conversation between the same two users reuses the existing conversation.

**Test Procedure:**

1. Log in as `testauth03` through the Messenger frontend.
2. Create a private conversation with `testauth03api`, if one does not already exist.
3. Search for `testauth03api` again.
4. Attempt to create another private conversation with the same user.
5. Check whether the existing conversation opens or a duplicate appears.

**Expected Result:**

Messenger opens the existing private conversation without creating a duplicate.

**Observed Result:**

Messenger opened the existing private conversation between `testauth03` and `testauth03api`.

**Outcome:** PASS — The frontend reused the existing private conversation.


#### MSG-01: Private Messaging and Message Retrieval

**Requirements:** FR-03, FR-07

**Purpose:** Verify that two registered users can exchange private messages and retrieve them through the backend API.

**Test Procedure:**

1. Start MongoDB, the Express backend, and the React frontend.
2. Log in as `testauth03` and `testauth03api` in separate browser sessions.
3. Open their existing private conversation.
4. Send `Hello` from `testauth03`.
5. Send `Hello from testauth03api` from `testauth03api`.
6. Verify that both messages appear with the correct senders.
7. Authenticate through the API as `testauth03api` and store the JWT in `$token`.
8. Retrieve the conversation's messages:

   ```powershell
   curl.exe -i -H "Authorization: Bearer $token" http://localhost:3000/api/messages/6ae55c723430dd3aa4a9c382
   ```

**Expected Result:**

Both users can exchange messages. The API returns HTTP 200 OK with the message contents, sender information, and timestamps.

**Observed Result:**

- Both users successfully exchanged messages through the frontend.
- The API returned HTTP 200 OK.
- The response contained:
  - `Hello` from `testauth03`.
  - `Hello from testauth03api` from `testauth03api`.
- Both messages included `createdAt` timestamps and were returned in chronological order.

**Outcome:** PASS — Private messaging and authenticated message retrieval succeeded.


#### GROUP-01: Group Conversation Creation and Retrieval

**Requirement:** FR-04

**Purpose:** Verify that a group conversation can be created with multiple registered users and retrieved through the backend API.

**Test Procedure:**

1. Start MongoDB, the Express backend, and the React frontend.
2. Log in through the Messenger frontend.
3. Create a group conversation named `Test Group` with the following members:
   - `testauth03`
   - `testauth03api`
   - `testauth04`
4. Authenticate through the API as `testauth03api` and store the JWT in `$token`.
5. Run the following command:

   ```powershell
   curl.exe -i -H "Authorization: Bearer $token" http://localhost:3000/api/conversations
   ```

**Expected Result:**

The group is created successfully. The API returns HTTP 200 OK and includes `Test Group` with all three registered users listed as members.

**Observed Result:**

- The group was successfully created through the frontend.
- The API returned HTTP 200 OK.
- The response contained:
  - Group name: `Test Group`
  - Conversation type: `group`
  - Members: `testauth03`, `testauth03api`, and `testauth04`
  - Conversation ID: `6ae55fa73430dd3aa4a9c386`

**Outcome:** PASS — Group creation and authenticated retrieval succeeded.


#### GROUP-02: Group Messaging and Message Retrieval

**Requirements:** FR-05, NFR-03, IA-06 Live Message Delivery

**Purpose:** Verify that all group members can exchange messages, receive them in real time, and retrieve them through the backend API.

**Test Procedure:**

1. Start MongoDB, the Express backend, and the React frontend.
2. Log in as `testauth03`, `testauth03api`, and `testauth04` in three independent browser sessions.
3. Open the existing `Test Group` conversation in all three sessions.
4. Send the following messages:
   - `testauth03`: `Hello from testauth03`
   - `testauth03api`: `Hello from testauth03api`
   - `testauth04`: `Hello from testauth04`
5. Verify that all three members can see the messages without manually refreshing.
6. Authenticate through the API as `testauth03api` and store the JWT in `$token`.
7. Retrieve the group messages:

   ```powershell
   curl.exe -i -H "Authorization: Bearer $token" http://localhost:3000/api/messages/6ae55fa73430dd3aa4a9c386
   ```

**Expected Result:**

All three users can send and receive group messages without refreshing. The API returns HTTP 200 OK with the messages, correct senders, and timestamps.

**Observed Result:**

- All three users successfully sent and received messages without manually refreshing.
- The API returned HTTP 200 OK.
- All three messages were retrieved with the correct sender information.
- Each message contained a `createdAt` timestamp.
- The messages were returned in chronological order.

**Outcome:** PASS — Group messaging, live delivery, and authenticated message retrieval succeeded.


### 1.4 Messaging and Persistence Tests


#### MSG-02: Message Persistence After Backend Restart

**Requirements:** FR-06, NFR-03

**Purpose:** Verify that messages remain stored and accessible after restarting the Express backend.

**Test Procedure:**

1. Start MongoDB, the Express backend, and the React frontend.
2. Create a group conversation and exchange messages between `testauth03`, `testauth03api`, and `testauth04`.
3. Retrieve the messages through the API and record their contents, IDs, senders, and timestamps.
4. Stop the Express backend using `Ctrl+C`.
5. Keep MongoDB running.
6. Restart the backend:

   ```powershell
   npm run start --workspace=server
   ```

7. Authenticate as `testauth03api`:

   ```powershell
   $body = @{ username = "testauth03api"; password = "TestPassword12345" } | ConvertTo-Json
   $response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -ContentType "application/json" -Body $body
   $token = $response.token
   ```

8. Retrieve the group messages again:

   ```powershell
   curl.exe -i -H "Authorization: Bearer $token" http://localhost:3000/api/messages/6ae55fa73430dd3aa4a9c386
   ```

**Expected Result:**

The server returns HTTP 200 OK with the same messages, IDs, sender information, and timestamps that existed before the backend restart.

**Observed Result:**

- The backend successfully restarted and reconnected to MongoDB.
- The API returned HTTP 200 OK.
- All three messages remained available:
  - `Hello from testauth03`
  - `Hello from testauth03api`
  - `Hello from testauth04`
- The original message IDs, senders, and timestamps were preserved.
- The messages remained in chronological order.

**Outcome:** PASS — Messages persisted across the Express backend restart.


#### MSG-03: Empty Message Validation

**Requirement:** NFR-04

**Purpose:** Verify that the backend rejects messages with empty content and returns a descriptive error message.

**Test Procedure:**

1. Authenticate as `testauth03api` and obtain a valid JWT.
2. Prepare an empty message:

   ```powershell
   $body = @{ content = "" } | ConvertTo-Json
   ```

3. Attempt to send the empty message to the existing private conversation:

   ```powershell
   Invoke-WebRequest -Uri "http://localhost:3000/api/messages/6ae55c723430dd3aa4a9c382" -Method POST -Headers @{ Authorization = "Bearer $token" } -ContentType "application/json" -Body $body
   ```

**Expected Result:**

The server rejects the empty message and returns a descriptive validation error.

**Observed Result:**

The server rejected the request with the following JSON error:

```json
{"error":"Message content cannot be empty."}
```

**Outcome:** PASS — Empty message content was rejected with a descriptive error message.


#### MSG-04: Whitespace-Only Message Validation

**Requirement:** NFR-04

**Purpose:** Verify that the backend rejects messages containing only whitespace.

**Test Procedure:**

1. Authenticate as `testauth03api` and obtain a valid JWT.
2. Prepare a message containing only spaces:

   ```powershell
   $body = @{ content = "   " } | ConvertTo-Json
   ```

3. Attempt to send the message to the existing private conversation:

   ```powershell
   Invoke-WebRequest -Uri "http://localhost:3000/api/messages/6ae55c723430dd3aa4a9c382" -Method POST -Headers @{ Authorization = "Bearer $token" } -ContentType "application/json" -Body $body
   ```

**Expected Result:**

The server rejects the whitespace-only message and returns a descriptive validation error.

**Observed Result:**

The server rejected the request with the following JSON response:

```json
{"error":"Message content cannot be empty."}
```

**Outcome:** PASS — Whitespace-only message content was rejected.


#### MSG-05: Message Length Validation

**Requirement:** NFR-04

**Purpose:** Verify that the backend rejects messages exceeding the maximum length of 4,000 characters.

**Test Procedure:**

1. Authenticate as `testauth03api` and obtain a valid JWT.
2. Generate a message containing 4,001 characters:

   ```powershell
   $body = @{ content = "A" * 4001 } | ConvertTo-Json
   ```

3. Attempt to send the oversized message to the existing private conversation:

   ```powershell
   Invoke-WebRequest -Uri "http://localhost:3000/api/messages/6ae55c723430dd3aa4a9c382" -Method POST -Headers @{ Authorization = "Bearer $token" } -ContentType "application/json" -Body $body
   ```

**Expected Result:**

The server rejects the message because its content exceeds the 4,000-character limit and returns a descriptive validation error.

**Observed Result:**

The server rejected the request with the following JSON response:

```json
{"error":"Messages cannot exceed 4000 characters."}
```

**Outcome:** PASS — The backend rejected a message exceeding the maximum permitted length.


#### MSG-06: Maximum Allowed Message Length

**Requirement:** NFR-04

**Purpose:** Verify that the backend accepts a message containing exactly 4,000 characters, the maximum permitted length.

**Test Procedure:**

1. Authenticate as `testauth03api` and obtain a valid JWT.
2. Generate a message containing exactly 4,000 characters:

   ```powershell
   $body = @{ content = "A" * 4000 } | ConvertTo-Json
   ```

3. Submit the message to the existing private conversation:

   ```powershell
   $response = Invoke-RestMethod -Uri "http://localhost:3000/api/messages/6ae55c723430dd3aa4a9c382" -Method POST -Headers @{ Authorization = "Bearer $token" } -ContentType "application/json" -Body $body
   ```

4. Inspect the returned message without printing its full content:

   ```powershell
   $response.message | Select-Object @{Name="MessageLength";Expression={$_.content.Length}}, @{Name="Sender";Expression={$_.sender.username}}, _id
   ```

**Expected Result:**

The server accepts the message, saves it, and returns a message object containing exactly 4,000 characters.

**Observed Result:**

- The API request completed successfully.
- The returned message contained exactly 4,000 characters.
- The sender was `testauth03api`.
- The saved message ID was `6ae567f40528616535d5ad8b`.

**Outcome:** PASS — The backend accepted a message at the maximum permitted length.


#### MSG-07: Message Retrieval After API Submission

**Requirement:** FR-06

**Purpose:** Verify that a message submitted through the API can subsequently be retrieved from the database through a separate API request.

**Test Procedure:**

1. Use the 4,000-character message created during MSG-06.
2. Authenticate as `testauth03api` and obtain a valid JWT.
3. Retrieve the private conversation's message history:

   ```powershell
   $response = Invoke-RestMethod -Uri "http://localhost:3000/api/messages/6ae55c723430dd3aa4a9c382" -Headers @{ Authorization = "Bearer $token" }
   ```

4. Find the previously submitted message and inspect its details:

   ```powershell
   $response.messages | Where-Object { $_._id -eq "6ae567f40528616535d5ad8b" } | Select-Object _id, @{Name="MessageLength";Expression={$_.content.Length}}, @{Name="Sender";Expression={$_.sender.username}}
   ```

**Expected Result:**

The API returns the previously submitted message with its original ID, content length, and sender.

**Observed Result:**

- The previously submitted message was successfully retrieved.
- Message ID: `6ae567f40528616535d5ad8b`
- Message length: 4,000 characters.
- Sender: `testauth03api`.

**Outcome:** PASS — A message submitted through the API remained available for subsequent retrieval.


#### MSG-08: Offline Message Recovery

- **Requirement:** FR-06; IA-06 Section 4.5
- **Procedure:**
  1. Log in as `testauth03api` and open the private conversation with `testauth03`.
  2. Log out of `testauth03api`.
  3. Log in as `testauth03` and send the message `MSG-08 Offline message recovery test` to the private conversation.
  4. Confirm that the message appears, then log out of `testauth03`.
  5. Log back in as `testauth03api` and reopen the private conversation.
  6. Verify that the message sent while `testauth03api` was offline is available without the sender resending it.

- **Expected Result:** Messages sent while a recipient is offline are persisted and available when the recipient returns.
- **Observed Result:** After logging back in, `testauth03api` successfully retrieved the message `MSG-08 Offline message recovery test` from the conversation. The sender did not need to log back in or resend the message.
- **Outcome:** PASS



### 1.5 Authorization Tests


#### AUTHZ-01: Unauthorized Private Conversation Access

**Requirement:** NFR-02

**Purpose:** Verify that a registered user who is not a member of a private conversation cannot retrieve its messages.

**Test Procedure:**

1. Start MongoDB and the Express backend.
2. Use the existing private conversation between `testauth03` and `testauth03api`.
3. Authenticate as `testauth04`, who is not a member of that conversation:

   ```powershell
   $body = @{ username = "testauth04"; password = "TestPassword12345" } | ConvertTo-Json
   $response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -ContentType "application/json" -Body $body
   $outsiderToken = $response.token
   ```

4. Attempt to retrieve the private conversation's messages:

   ```powershell
   curl.exe -i -H "Authorization: Bearer $outsiderToken" http://localhost:3000/api/messages/6ae55c723430dd3aa4a9c382
   ```

**Expected Result:**

The server rejects the request and does not return the private conversation's messages.

**Observed Result:**

The server returned HTTP 404 Not Found with the following JSON response:

```json
{"error":"Conversation not found."}
```

No private messages were returned.

**Outcome:** PASS — A non-member was prevented from retrieving private messages.


#### AUTHZ-02: Unauthorized Private Message Submission

**Requirement:** NFR-02

**Purpose:** Verify that a registered user who is not a member of a private conversation cannot send messages into that conversation.

**Test Procedure:**

1. Use the existing private conversation between `testauth03` and `testauth03api`.
2. Authenticate as `testauth04`, who is not a member of the conversation.
3. Attempt to send a message through the API:

   ```powershell
   $body = @{ content = "Unauthorized test message" } | ConvertTo-Json

   Invoke-WebRequest -Uri "http://localhost:3000/api/messages/6ae55c723430dd3aa4a9c382" -Method POST -Headers @{ Authorization = "Bearer $outsiderToken" } -ContentType "application/json" -Body $body
   ```

4. Authenticate as `testauth03api`, an authorized member:

   ```powershell
   $body = @{ username = "testauth03api"; password = "TestPassword12345" } | ConvertTo-Json
   $response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -ContentType "application/json" -Body $body
   $token = $response.token
   ```

5. Retrieve the private conversation's messages:

   ```powershell
   curl.exe -i -H "Authorization: Bearer $token" http://localhost:3000/api/messages/6ae55c723430dd3aa4a9c382
   ```

**Expected Result:**

The server rejects the unauthorized message submission. The unauthorized message is not stored in the database.

**Observed Result:**

- The unauthorized POST request was rejected with `{"error":"Conversation not found."}`.
- The authorized GET request returned HTTP 200 OK.
- The conversation contained only the two original messages:
  - `Hello` from `testauth03`
  - `Hello from testauth03api` from `testauth03api`
- The message `Unauthorized test message` was not present.

**Outcome:** PASS — A non-member could not send a message into the private conversation, and no unauthorized message was stored.


#### AUTHZ-03: Conversation List Authorization

**Requirement:** NFR-02

**Purpose:** Verify that an authenticated user can retrieve only conversations in which they are a member.

**Test Procedure:**

1. Use the existing account `testauth04`, which belongs to `Test Group` but is not a member of the private conversation between `testauth03` and `testauth03api`.
2. Authenticate as `testauth04` and store the JWT in `$outsiderToken`.
3. Retrieve the user's conversations:

   ```powershell
   curl.exe -i -H "Authorization: Bearer $outsiderToken" http://localhost:3000/api/conversations
   ```

**Expected Result:**

The server returns HTTP 200 OK with conversations that include `testauth04`. Conversations in which the user is not a member are excluded.

**Observed Result:**

- The server returned HTTP 200 OK.
- The response contained `Test Group` (`6ae55fa73430dd3aa4a9c386`).
- The group included `testauth03`, `testauth03api`, and `testauth04`.
- The private conversation (`6ae55c723430dd3aa4a9c382`) was not returned.

**Outcome:** PASS — The conversation list excluded a private conversation in which the authenticated user was not a member.


#### AUTHZ-04: Invalid Conversation ID

**Requirement:** NFR-04

**Purpose:** Verify that the backend handles malformed conversation IDs by returning an appropriate HTTP status and error message.

**Test Procedure:**

1. Authenticate as `testauth03api` and obtain a valid JWT.
2. Attempt to retrieve messages using a malformed conversation ID:

   ```powershell
   curl.exe -i -H "Authorization: Bearer $token" http://localhost:3000/api/messages/invalid-id
   ```

**Expected Result:**

The server returns HTTP 400 Bad Request with an error message indicating that the conversation ID is invalid.

**Observed Result:**

The server returned HTTP 400 Bad Request with the following JSON response:

```json
{"error":"Invalid conversation ID."}
```

**Outcome:** PASS — The backend rejected the malformed conversation ID and returned a descriptive error message.


#### AUTHZ-05: Sender Identity Enforcement

- **Requirement:** NFR-01, NFR-02; IA-06 Section 4.1
- **Procedure:**
  1. Log in as `testauth03api` and obtain a valid JWT.
  2. Send a POST request to `/api/messages/6ae55c723430dd3aa4a9c382` using the JWT for `testauth03api`.
  3. Include `senderId` and `sender` fields containing the user ID of `testauth03` (`6ae557b93430dd3aa4a9c37f`), attempting to impersonate that user.
  4. Inspect the sender information in the API response.
- **Expected Result:** The backend ignores client-supplied sender identities and uses the authenticated user ID from the JWT when saving the message.
- **Observed Result:** The API returned HTTP 201 Created. Although the request included `testauth03`'s ID in both sender fields, the saved message had content `AUTHZ-05-test` and identified `testauth03api` (`6ae558a43430dd3aa4a9c380`) as the sender.
- **Outcome:** PASS


#### AUTHZ-06: Unauthorized Socket.IO Subscription

- **Requirement:** NFR-02; IA-06 Section 4.4
- **Procedure:**
  1. Log in as `testauth04` and obtain a valid JWT.
  2. Store the JWT in the `TEST_TOKEN` environment variable.
  3. Use `socket.io-client` to establish an authenticated Socket.IO connection to `http://localhost:3000`.
  4. Emit `conversation:join` with the private conversation ID `6ae55c723430dd3aa4a9c382`, which belongs to `testauth03` and `testauth03api`.
  5. Inspect the server's acknowledgment.

- **Expected Result:** The authenticated user can connect to Socket.IO but cannot join a conversation they do not belong to.
- **Observed Result:** The Socket.IO connection succeeded and printed `Socket connected`. The server rejected the conversation join request with `{"ok":false,"error":"Conversation not found or access denied."}`.
- **Outcome:** PASS


#### AUTHZ-07: Unauthorized Socket.IO Message Sending

- **Requirement:** NFR-02; IA-06 Section 4.4
- **Procedure:**
  1. Log in as `testauth04`, a user who is not a member of the private conversation.
  2. Obtain a valid JWT and establish an authenticated Socket.IO connection.
  3. Attempt to send a message to the private conversation using `conversation:send`.
  4. Inspect the server's response.

**Test Commands (PowerShell):**

```powershell
$response = curl.exe -s -X POST "http://localhost:3000/api/auth/login" -H "Content-Type: application/json" --data-raw '{\"username\":\"testauth04\",\"password\":\"TestPassword12345\"}' | ConvertFrom-Json

$env:TEST_TOKEN = $response.token
```

```powershell
node --input-type=module -e "import { io } from 'socket.io-client'; const socket = io('http://localhost:3000', { auth: { token: process.env.TEST_TOKEN }, reconnection: false, timeout: 5000 }); socket.on('connect', () => { console.log('Socket connected'); socket.timeout(5000).emit('conversation:send', { conversationId: '6ae55c723430dd3aa4a9c382', content: 'AUTHZ-07 unauthorized message test' }, (err, response) => { if (err) console.log('No acknowledgment:', err.message); else console.log('Send response:', JSON.stringify(response)); socket.disconnect(); }); }); socket.on('connect_error', (err) => { console.log('Connection error:', err.message); socket.disconnect(); });"
```

- **Expected Result:** The server rejects an attempt to send a message to a conversation that the authenticated user does not belong to.
- **Observed Result:**

```text
Socket connected
Send response: {"ok":false,"error":"Conversation not found."}
```

- **Outcome:** PASS


### 1.6 Frontend Usability and Failure Handling Tests

#### UI-01: Empty Conversation State

- **Requirement:** NFR-04; IA-06 Section 4.6
- **Procedure:**
  1. Log in as `testauth03` through the Messenger frontend.
  2. Open a private conversation with `testauth04` that contains no messages.
  3. Inspect the conversation interface.

- **Expected Result:** The frontend displays an appropriate empty-conversation message without errors.
- **Observed Result:** The conversation displayed the username `testauth04` and the message `No messages yet. Start the conversation!`.
- **Outcome:** PASS


#### UI-02: Frontend Message Validation

- **Requirement:** NFR-04; IA-06 Section 4.6
- **Procedure:**
  1. Log in as `testauth03` through the Messenger frontend.
  2. Open the private conversation with `testauth04`.
  3. Leave the message input empty and click Send.
  4. Enter only whitespace in the message input and click Send.
  5. Verify that neither attempt creates a message.

- **Expected Result:** The frontend prevents empty and whitespace-only messages from being submitted.
- **Observed Result:** Clicking Send with an empty input did not submit a message. Entering only spaces and clicking Send also did not submit a message.
- **Outcome:** PASS


#### UI-03: Backend Connectivity Failure

- **Requirement:** NFR-04; IA-06 Section 4.6
- **Procedure:**
  1. Log in as `testauth03` and open the private conversation with `testauth04`.
  2. Stop the Express backend while keeping the React frontend and MongoDB running.
  3. Observe the frontend's behavior while the backend is unavailable.
  4. Restart the Express backend without refreshing the browser.
  5. Verify that the frontend automatically reconnects.

- **Expected Result:** The frontend indicates that the connection is unavailable, prevents misleading message submissions, and recovers when the backend becomes available again.
- **Observed Result:** After the backend stopped, the frontend displayed `Real-time connection not connected yet` and prevented typing in the message input. After restarting the backend, the warning disappeared and the message input became usable again without refreshing the browser.
- **Outcome:** PASS


#### UI-04: Duplicate Message Prevention

- **Requirement:** NFR-04; IA-06 Section 4.6
- **Procedure:**
  1. Log in as `testauth03` and open the private conversation with `testauth04`.
  2. Enter `UI-04 duplicate message test` and click Send once.
  3. Verify that the message appears once and the input field clears.
  4. Enter `UI-04 rapid click test` and click Send twice rapidly.
  5. Check whether duplicate messages appear.

- **Expected Result:** Each submission creates only one message, including when the Send button is clicked twice rapidly.
- **Observed Result:** The first message appeared exactly once and the input field cleared. The rapid double-click also resulted in only one visible message.
- **Outcome:** PASS


#### UI-05: Loading State

- **Requirement:** NFR-04; IA-06 Section 4.6
- **Procedure:**
  1. Log in as `testauth03` through the Messenger frontend.
  2. Refresh the browser tab.
  3. Observe the interface while the application checks the existing login session.

- **Expected Result:** The frontend displays a loading indicator while checking the user's session rather than presenting an unclear or misleading state.
- **Observed Result:** The frontend briefly displayed `Checking your session...` during the session verification process.
- **Outcome:** PASS


### 1.7 Verification Results


The Messenger application was verified through manually executed frontend interactions, HTTP API requests, Socket.IO tests, and database inspection. Testing was performed locally using React, Node.js/Express, MongoDB, and multiple browser sessions.

A total of 35 individual verification tests were completed, with all 35 passing under the tested conditions.

| Test Category | Tests Completed | Passed | Failed |
|---|---:|---:|---:|
| Authentication | 11 | 11 | 0 |
| Private and Group Conversations | 4 | 4 | 0 |
| Messaging and Persistence | 8 | 8 | 0 |
| Authorization | 7 | 7 | 0 |
| Frontend Usability and Failure Handling | 5 | 5 | 0 |
| **Total** | **35** | **35** | **0** |

The verification confirmed the following:

- **Authentication:** Users could register, log in, log out, and retrieve their authenticated identities. Invalid credentials and authentication tokens were rejected. Passwords were stored as bcrypt hashes, and sender identity was enforced using verified JWTs.
- **Private and group conversations:** Users could create private and group conversations, exchange messages, and retrieve conversation information. Attempting to create an existing private conversation reopened the original conversation.
- **Messaging and persistence:** Messages were stored and retrieved with their contents, sender information, and timestamps. Messages remained available after a backend restart and after an offline recipient logged back in. Message length boundaries and invalid content were also verified.
- **Authorization:** Users who were not members of a conversation could not retrieve its messages, submit unauthorized messages, or join and send messages through unauthorized Socket.IO conversations.
- **Real-time delivery:** Messages sent between connected users appeared in other active browser sessions without requiring a refresh.
- **Frontend usability:** The frontend displayed appropriate empty-conversation and loading states, prevented empty and whitespace-only message submissions, displayed connection failure feedback, automatically recovered after the backend restarted, and did not display duplicate messages during the tested normal and rapid-click submission scenarios.

**Limitations:** Testing was performed manually in a local development environment rather than through an automated test suite or production deployment. The results demonstrate the tested scenarios but do not establish behavior under all possible network failures, concurrent requests, or deployment conditions. Removing group members (FR-08) and blocking users (FR-09) were not implemented as part of the reduced minimum scope for IA-06.

The required three-account manual acceptance demonstration is documented separately in Section 2.


## 2. Manual Acceptance Demonstration

### 2.1 Test Environment and Accounts

The manual acceptance demonstration uses four registered accounts to verify direct messaging, real-time delivery, offline message recovery, group messaging, and authorization.

| Account | Username | Purpose |
|---|---|---|
| Alice | `alice_demo` | Direct and group messaging |
| Bob | `bob_demo` | Direct and group messaging |
| Carol | `carol_demo` | Group messaging |
| Outsider | `outsider_demo` | Unauthorized access testing |

**Test Environment:**
- Frontend: React application running locally.
- Backend: Node.js/Express server running at `http://localhost:3000`.
- Database: MongoDB running through Docker Compose.
- Real-time communication: Socket.IO.
- Browser sessions: Independent sessions for each test account.

**Application Startup Commands:**

```powershell
# Start MongoDB from the project root
docker compose up -d mongodb

# Start the backend in a separate terminal
npm run start --workspace=server

# Start the frontend in a separate terminal
npm run dev --workspace=client
```

**Observed Result:** All four demonstration accounts were registered successfully.

**Outcome:** PASS



### 2.2 AC-01: Direct Messaging Between Alice and Bob

**Scenario:** Alice and Bob exchange messages in a direct conversation while signed in through independent browser sessions.

**Test Procedure:**
1. Log in as `alice_demo` in a regular Chrome window.
2. Log in as `bob_demo` in a Chrome Incognito window.
3. Arrange both browser windows side by side.
4. Alice creates a direct conversation with `bob_demo`.
5. Verify that Bob can open the same conversation.
6. Alice sends `AC-01: Hello Bob, this is Alice.`
7. Bob sends `AC-01: Hello Alice, this is Bob.`
8. Verify that both browser sessions display both messages with the correct sender information.
9. Authenticate as Alice through the HTTP API.
10. Retrieve Alice's conversations through the API.
11. Retrieve the private conversation's message history through the API.

**API Verification Commands:**

Authenticate as Alice:

```powershell
$response = curl.exe -s -X POST "http://localhost:3000/api/auth/login" -H "Content-Type: application/json" --data-raw '{\"username\":\"alice_demo\",\"password\":\"DemoPassword12345\"}' | ConvertFrom-Json

$env:TEST_TOKEN = $response.token

Write-Output "Authenticated as: $($response.user.username)"
Write-Output "Token received: $([bool]$env:TEST_TOKEN)"
```

Retrieve Alice's conversations:

```powershell
curl.exe -s -X GET "http://localhost:3000/api/conversations" -H "Authorization: Bearer $env:TEST_TOKEN"
```

Retrieve the direct conversation's messages:

```powershell
curl.exe -s -X GET "http://localhost:3000/api/messages/6ae6f0e99462137da7658291" -H "Authorization: Bearer $env:TEST_TOKEN"
```

**Expected Result:**
- Alice and Bob can exchange messages in a private conversation using independent browser sessions.
- Both users can view the exchanged messages with the correct sender information.
- The API returns the direct conversation containing Alice and Bob as members.
- The message history API returns both messages with the correct content, sender usernames, and timestamps.

**Observed Result:**
- Alice successfully created a direct conversation with Bob.
- Alice and Bob exchanged messages through separate browser sessions.
- Both browser sessions displayed both messages with the correct sender information and timestamps.
- API authentication returned `alice_demo` and a valid authentication token.
- `GET /api/conversations` returned the direct conversation with ID `6ae6f0e99462137da7658291`, type `direct`, and members `alice_demo` and `bob_demo`.
- `GET /api/messages/6ae6f0e99462137da7658291` returned both messages:
  - `AC-01: Hello Bob, this is Alice.` — sender `alice_demo`, timestamp `2026-11-01T07:59:20.507Z`.
  - `AC-01: Hello Alice, this is Bob.` — sender `bob_demo`, timestamp `2026-11-01T07:59:37.553Z`.
- Both messages were returned in chronological order.

**Outcome:** PASS

**Screenshot Evidence:**

![AC-01: Direct Messaging Between Alice and Bob](screenshots/AC1.png)

### 2.3 AC-02: Real-Time Message Delivery

**Scenario:** A message sent by Alice appears to Bob without a manual refresh.

**Test Procedure:**
1. Keep `alice_demo` logged in through a regular Chrome window.
2. Keep `bob_demo` logged in through an independent Chrome Incognito window.
3. Open the same direct conversation in both browser sessions.
4. Alice sends `AC-02: Testing real-time delivery without refreshing.`
5. Observe Bob's browser without refreshing the page or reopening the conversation.
6. Verify that the new message appears automatically in Bob's conversation.
7. Retrieve the conversation's message history through the HTTP API to verify that the message was stored.

**API Verification Command:**

Using Alice's authentication token from AC-01:

```powershell
curl.exe -s -X GET "http://localhost:3000/api/messages/6ae6f0e99462137da7658291" -H "Authorization: Bearer $env:TEST_TOKEN"
```

**Expected Result:**
- Alice's new message appears automatically in Bob's browser without a manual refresh.
- The message displays the correct content and sender information.
- The HTTP API returns the new message in the conversation history with its sender and timestamp.

**Observed Result:**
- Alice sent `AC-02: Testing real-time delivery without refreshing.`
- The message appeared automatically in Bob's browser without refreshing or reopening the conversation.
- `GET /api/messages/6ae6f0e99462137da7658291` returned the AC-02 message along with the two earlier AC-01 messages.
- The new message contained:
  - Message ID: `6ae6f3e29462137da7658294`
  - Conversation ID: `6ae6f0e99462137da7658291`
  - Sender: `alice_demo`
  - Content: `AC-02: Testing real-time delivery without refreshing.`
  - Timestamp: `2026-11-01T08:10:10.539Z`
- The API returned the messages in chronological order.

**Outcome:** PASS

**Screenshot Evidence:**

![AC-02: Real-Time Message Delivery](screenshots/AC2.png)

### 2.4 AC-03: Offline Message Recovery

**Scenario:** Bob logs out; Alice sends another message; Bob logs back in and retrieves the missed message from persistent history.

**Test Procedure:**
1. Keep `alice_demo` logged in through a regular Chrome window.
2. Log out of `bob_demo` in the independent Chrome Incognito window.
3. While Bob is logged out, Alice sends `AC-03: Hello Bob, I sent this while you were logged out.` in their existing direct conversation.
4. Verify that Alice's message appears in her conversation.
5. Log back in as `bob_demo` through the Incognito window.
6. Open the direct conversation with `alice_demo`.
7. Verify that Bob can retrieve the message Alice sent while he was logged out, without Alice resending it.
8. Retrieve the conversation's message history through the HTTP API to verify that the message is stored.

**API Verification Command:**

Using Alice's authentication token from AC-01:

```powershell
curl.exe -s -X GET "http://localhost:3000/api/messages/6ae6f0e99462137da7658291" -H "Authorization: Bearer $env:TEST_TOKEN"
```

**Expected Result:**
- Alice can send a message to Bob's direct conversation while Bob is logged out.
- The message is stored in the conversation history.
- After Bob logs back in, he can retrieve the missed message without Alice resending it.
- The HTTP API returns the message with the correct content, sender information, and timestamp.

**Observed Result:**
- Bob logged out of his Chrome Incognito session.
- Alice successfully sent `AC-03: Hello Bob, I sent this while you were logged out.` while Bob was logged out.
- Bob logged back in and opened the direct conversation with Alice.
- The missed message appeared in Bob's conversation history without Alice resending it.
- `GET /api/messages/6ae6f0e99462137da7658291` returned all four messages from AC-01 through AC-03, including the message sent while Bob was logged out.
- The missed message contained:
  - Message ID: `6ae6f5099462137da7658295`
  - Conversation ID: `6ae6f0e99462137da7658291`
  - Sender: `alice_demo`
  - Content: `AC-03: Hello Bob, I sent this while you were logged out.`
  - Timestamp: `2026-11-01T08:15:05.681Z`
- The messages were returned in chronological order.

**Outcome:** PASS

**Screenshot Evidence:**

![AC-03: Offline Message Recovery](screenshots/AC3.png)

### 2.5 AC-04: Group Messaging and Access Control

**Scenario:** Alice creates a group with Bob and Carol. Each member can read and contribute; an unrelated user cannot.

**Test Procedure:**
1. Log in as `alice_demo`, `bob_demo`, and `carol_demo` through three independent browser sessions.
2. Alice creates a group named `AC-04 Test Group` and adds Bob and Carol.
3. Authenticate as Alice through the HTTP API and retrieve her conversations.
4. Verify that the group exists and contains Alice, Bob, and Carol.
5. Open the group conversation in all three browser sessions.
6. Alice sends `AC-04: Hello Bob and Carol, this is Alice.`
7. Bob sends `AC-04: Hello Alice and Carol, this is Bob.`
8. Carol sends `AC-04: Hello Alice and Bob, this is Carol.`
9. Verify that all three users can read all three messages, with the correct sender information.
10. Retrieve the group message history through the HTTP API.
11. Authenticate as `outsider_demo`, who is not a group member.
12. Attempt to retrieve the group's messages using the outsider's authentication token.
13. Verify that the backend rejects the unauthorized request without returning group messages.

**API Verification Commands:**

Authenticate as Alice:

```powershell
$response = curl.exe -s -X POST "http://localhost:3000/api/auth/login" -H "Content-Type: application/json" --data-raw '{\"username\":\"alice_demo\",\"password\":\"DemoPassword12345\"}' | ConvertFrom-Json

$env:TEST_TOKEN = $response.token

Write-Output "Authenticated as: $($response.user.username)"
Write-Output "Token received: $([bool]$env:TEST_TOKEN)"
```

Retrieve Alice's conversations and verify group membership:

```powershell
curl.exe -s -X GET "http://localhost:3000/api/conversations" -H "Authorization: Bearer $env:TEST_TOKEN"
```

Retrieve group message history:

```powershell
curl.exe -s -X GET "http://localhost:3000/api/messages/6ae7e1f9745e0617f90c742f" -H "Authorization: Bearer $env:TEST_TOKEN"
```

Authenticate as the unrelated user:

```powershell
$outsiderResponse = curl.exe -s -X POST "http://localhost:3000/api/auth/login" -H "Content-Type: application/json" --data-raw '{\"username\":\"outsider_demo\",\"password\":\"DemoPassword12345\"}' | ConvertFrom-Json

$env:OUTSIDER_TOKEN = $outsiderResponse.token

Write-Output "Authenticated as: $($outsiderResponse.user.username)"
Write-Output "Token received: $([bool]$env:OUTSIDER_TOKEN)"
```

Attempt unauthorized group message retrieval:

```powershell
curl.exe -s -i -X GET "http://localhost:3000/api/messages/6ae7e1f9745e0617f90c742f" -H "Authorization: Bearer $env:OUTSIDER_TOKEN"
```

**Expected Result:**
- Alice successfully creates a group containing Alice, Bob, and Carol.
- All three group members can send and read messages through independent browser sessions.
- The HTTP API returns the group and its correct membership information.
- The message history API returns all three messages with correct content, sender usernames, and timestamps.
- An unrelated authenticated user cannot retrieve the group's messages.

**Observed Result:**
- Alice successfully created `AC-04 Test Group`.
- `GET /api/conversations` returned:
  - Group ID: `6ae7e1f9745e0617f90c742f`
  - Type: `group`
  - Name: `AC-04 Test Group`
  - Members: `alice_demo`, `bob_demo`, `carol_demo`
  - Created by: `alice_demo`
- All three users successfully sent messages, and each browser session displayed all three messages.
- `GET /api/messages/6ae7e1f9745e0617f90c742f` returned:
  - Alice: `AC-04: Hello Bob and Carol, this is Alice.` — `2026-11-02T01:09:28.500Z`
  - Bob: `AC-04: Hello Alice and Carol, this is Bob.` — `2026-11-02T01:10:02.197Z`
  - Carol: `AC-04: Hello Alice and Bob, this is Carol.` — `2026-11-02T01:10:16.958Z`
- All three messages contained the correct conversation ID, sender information, and timestamps and were returned in chronological order.
- `outsider_demo` authenticated successfully and received a JWT.
- The outsider's attempt to retrieve the group's messages returned:

  ```http
  HTTP/1.1 404 Not Found

  {"error":"Conversation not found."}
  ```

- No group messages were disclosed to the unauthorized user.

**Outcome:** PASS

**Screenshot Evidence:**

![AC-04: Alice, Bob, and Carol Group Messaging](screenshots/AC4.png)

### 2.6 AC-05: Unauthorized Private Conversation Access

**Scenario:** A user outside Alice and Bob's private conversation attempts direct API or Socket.IO access and is rejected.

**Test Procedure:**
1. Use the existing direct conversation between `alice_demo` and `bob_demo`.
2. Authenticate as `outsider_demo`, who is not a member of the private conversation.
3. Store the outsider's authentication token separately from Alice's token.
4. Attempt to retrieve Alice and Bob's private conversation messages through the HTTP API using the outsider's token.
5. Verify that the backend rejects the request and does not return any private messages.

**API Verification Commands:**

Authenticate as the unrelated user:

```powershell
$outsiderResponse = curl.exe -s -X POST "http://localhost:3000/api/auth/login" -H "Content-Type: application/json" --data-raw '{\"username\":\"outsider_demo\",\"password\":\"DemoPassword12345\"}' | ConvertFrom-Json

$env:OUTSIDER_TOKEN = $outsiderResponse.token

Write-Output "Authenticated as: $($outsiderResponse.user.username)"
Write-Output "Token received: $([bool]$env:OUTSIDER_TOKEN)"
```

Attempt unauthorized private message retrieval:

```powershell
curl.exe -s -i -X GET "http://localhost:3000/api/messages/6ae6f0e99462137da7658291" -H "Authorization: Bearer $env:OUTSIDER_TOKEN"
```

**Expected Result:**
- The outsider can authenticate successfully as a registered user.
- The backend denies access to Alice and Bob's private conversation because the outsider is not a member.
- The HTTP response indicates that access was rejected.
- No private messages are disclosed.

**Observed Result:**
- `outsider_demo` authenticated successfully and received a JWT.
- The outsider attempted to retrieve messages from Alice and Bob's private conversation, ID `6ae6f0e99462137da7658291`.
- The backend returned:

  ```http
  HTTP/1.1 404 Not Found

  {"error":"Conversation not found."}
  ```

- The response did not contain any private messages or sender information.

**Outcome:** PASS


### 2.7 Manual Acceptance Demonstration Results

The Messenger application was evaluated against the five manual acceptance scenarios specified in Section 5.3 of the IA-06 assignment. Testing used four registered accounts: `alice_demo`, `bob_demo`, `carol_demo`, and `outsider_demo`.

The demonstration combined independent browser sessions, HTTP API verification using `curl.exe`, and screenshots of the Messenger interface.

| Test ID | Acceptance Scenario | Outcome |
|---|---|---|
| AC-01 | Alice and Bob exchange messages in a direct conversation using independent browser sessions. | PASS |
| AC-02 | Alice's message appears in Bob's browser without a manual refresh. | PASS |
| AC-03 | Bob retrieves a message sent while he was logged out. | PASS |
| AC-04 | Alice, Bob, and Carol exchange group messages, while an unrelated user is denied access. | PASS |
| AC-05 | An unrelated authenticated user is denied API access to Alice and Bob's private conversation. | PASS |
| **Total** | **5 acceptance scenarios** | **5 PASS, 0 FAIL** |

**Summary:**

All five manual acceptance scenarios passed under the tested conditions. The browser demonstrations confirmed direct messaging, real-time delivery, offline message recovery, and group participation. HTTP API tests confirmed conversation membership, message persistence, and rejection of unauthorized access.

The unauthorized group and private conversation requests both returned HTTP `404 Not Found` with `{"error":"Conversation not found."}`, without exposing message contents.

Screenshots provide supplementary evidence of the browser demonstrations. The documented procedures and commands allow the tests to be reproduced in the local development environment.

**Overall Outcome:** PASS