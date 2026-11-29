# Messenger: Requirements

## 1. System Context

Messenger is a communication system that allows registered users to communicate through private and group-based conversations. The Messenger system includes the user interface, the system services that process user requests, and the data storage used to retain user and conversation information.

The primary actor interacting with Messenger is the registered user. Registered users interact with Messenger to initiate conversations, send and receive messages, view conversations, and manage their participation in group conversations.

The Messenger system may also depend on external services or infrastructure required for users to access and operate the system. Specific external services have not yet been determined.

## 2. Functional Requirements

- **FR-01:** The system must allow a person to register as a Messenger user using a username and password.

- **FR-02:** The system must allow a registered user to initiate a private conversation with another registered user.

- **FR-03:** The system must allow registered users in a private conversation to send, view, and respond to messages.

- **FR-04:** The system must allow a registered user to initiate a group conversation by adding multiple registered users.

- **FR-05:** The system must allow registered users in a group conversation to send, view, and respond to messages.

- **FR-06:** The system must retain registered user information, conversation history, messages, and message timestamps.

- **FR-07:** The system must allow users to view their conversations and identify the user who sent each message by the user's displayed name and, when provided, profile picture.

- **FR-08:** The system must allow a user to remove another user from a group conversation.

- **FR-09:** The system must allow a user to block another user from communicating with them.

## 3. Non-Functional Requirements

- **NFR-01:** The system must require users to authenticate before accessing their account or conversations.

- **NFR-02:** The system must prevent users from accessing messages in private or group conversations unless they are authorized participants in those conversations.

- **NFR-03:** The system must preserve the order and timestamps of retained messages so that conversation history can be viewed consistently.

- **NFR-04:** The system must provide clear feedback when an attempted action cannot be completed, such as when a message cannot be sent or a user cannot access a conversation.

## 4. Acceptance Criteria

### Functional Requirements

- **FR-01:** The system must allow a person to register as a Messenger user using a username and password.

- **FR-02:** A registered user can initiate a private conversation with another registered user, and the conversation becomes available to both users.

- **FR-03:** A registered user can send a message in a private conversation, and the other user can view and respond to the message.

- **FR-04:** A registered user can initiate a group conversation by adding multiple registered users, and the conversation becomes available to the users who were added.

- **FR-05:** A registered user can send a message in a group conversation, and the other members of the group can view and respond to the message.

- **FR-06:** Previously sent messages and their timestamps remain available when an authorized user returns to the applicable conversation.

- **FR-07:** A user can view their conversations and identify the sender of each message using the sender's displayed name and, when provided, profile picture.

- **FR-08:** A user can remove another user from a group conversation, and the removed user can no longer participate in that group conversation.

- **FR-09:** A user can block another user, and the blocked user can no longer communicate with the user who blocked them.

### Non-Functional Requirements

- **NFR-01:** A user who has not authenticated cannot access their account or conversations.

- **NFR-02:** A user who is not an authorized participant in a private or group conversation cannot access the messages in that conversation.

- **NFR-03:** When a user views retained conversation history, messages appear in their original order and retain their original timestamps.

- **NFR-04:** When an attempted action cannot be completed, the system provides the user with clear feedback indicating that the action was unsuccessful.

## 5. Assumptions and Unresolved Questions

### Assumptions

- Private and group messages are sent within an established conversation. A private conversation must be initiated between users before they can exchange messages, and a group conversation must be created with its members before users can send messages within the group.
- Registration will require a username and password, and users may optionally provide a profile picture.
- Messenger will provide an interface for users to access their conversations and account information.
- A user may participate in multiple private and group conversations.
- The specific technologies and external services used to implement and operate Messenger have not yet been determined.

### Unresolved Questions and Ambiguities

- Are there specific visual or branding requirements that the Messenger interface must follow?
- Are there specific accessibility requirements that the Messenger interface must satisfy?
- Should users be able to search for other registered users when initiating a conversation?
- What requirements should apply to usernames and passwords, such as username format, password requirements, and whether usernames can be changed?

## 6. Traceability

| Requirement | Source / Rationale |
|---|---|
| FR-01 | Engineering decision to provide a registration mechanism for users of Messenger. |
| FR-02 | In-scope private messaging capability defined in the Statement of Work. |
| FR-03 | In-scope private messaging capability and project objective defined in the Statement of Work. |
| FR-04 | In-scope group messaging capability defined in the Statement of Work. |
| FR-05 | In-scope group messaging capability and project objective defined in the Statement of Work. |
| FR-06 | In-scope requirement to retain registered user information, conversation history, messages, and timestamps. |
| FR-07 | In-scope requirement to display the sender's name and profile picture for message identification. |
| FR-08 | In-scope requirement allowing users to remove another user from a group conversation. |
| FR-09 | In-scope requirement allowing users to block another user from communicating with them. |
| NFR-01 | Engineering decision based on the need to protect user accounts and require authentication before account access. |
| NFR-02 | Engineering decision based on the private nature of conversations and the need to restrict conversation information to authorized participants. |
| NFR-03 | Engineering decision based on the need to preserve conversation history accurately and consistently. |
| NFR-04 | Engineering decision based on the need to provide users with understandable feedback when system actions cannot be completed. |