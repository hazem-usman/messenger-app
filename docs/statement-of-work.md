# Messenger: Statement of Work

## 1. Project Purpose and Objectives

Messenger is intended to provide registered users with a way to communicate with one another through private and group-based conversations in a single communication system. Messenger is a software system similar in general purpose to Discord. The proposed system will allow registered users to communicate through both private messages between users and group-based messaging involving multiple users.

The major project objectives are:

- **Private messaging:** Allow one registered user to initiate a conversation with another registered user. A desired outcome is that the two users can communicate with each other through messages within the conversation.

- **Group-based messaging:** Allow users to initiate a conversation with multiple registered users by adding them to a group conversation. A desired outcome is that users can create a group conversation and communicate with each other through messages within the conversation.

## 2. Stakeholders

The important stakeholders for the proposed system are the client, the client's organization or company, and registered users.

- **Client:** The client represents the needs of the project and provides requirements and clarification about the proposed system. The finalized project will be delivered to the client for review and acceptance.

- **Client's organization or company:** The client's organization or company will own, maintain, and use the finalized Messenger system.

- **Registered users:** Registered users will use Messenger to communicate with other users through private and group-based conversations. Their ability to use the system effectively is an important consideration when defining and evaluating the system.

## 3. Scope

### 3.1 In Scope

- The ability for registered users to initiate a conversation and communicate with each other through private messaging.

- The ability for registered users to initiate a group conversation, add other registered users to the conversation, and communicate with multiple users through group-based messaging.

- An organized structure for displaying a user's conversations.

- Displaying the name and profile picture of the user who sent each message so that users can identify who sent the message.

- Retaining information about registered users and conversation history, including messages and timestamps.

- The ability for users to remove another user from a group conversation and block another user from communicating with them.

### 3.2 Out of Scope

- Reproducing the full functionality of Discord or other existing communication platforms.

- The ability to edit, reply to, or delete messages within a conversation.

- Voice and video communication.

- Screen sharing and live streaming.

- Bots and other automated integrations.

## 4. Deliverables

| ID | Deliverable |
|---|---|
| D1 | Messenger project specification documenting the project's purpose, objectives, scope, requirements, assumptions, constraints, and dependencies. |
| D2 | Messenger design and analysis documentation, including system diagrams describing the system's data flow and behavior. |
| D3 | Messenger application supporting the in-scope private and group-based messaging functionality. |
| D4 | Test documentation containing test cases, expected results, actual results, and test outcomes for the major in-scope functionality. |
| D5 | Final Messenger project package containing the completed application and supporting documentation for delivery to the client. |

## 5. Assumptions, Constraints, and Dependencies

### 5.1 Assumptions

- The Messenger system will have a frontend through which registered users interact with the system.
- The Messenger system will have a backend that handles communication between the frontend and the system's data storage.
- A database will be used to store registered user information, conversation history, messages, and message timestamps.
- Registered users will have a profile name and profile picture that can be displayed to other users.
- Messages will include timestamps indicating when they were sent.
- Private and group messages are sent within an established conversation. A private conversation must be initiated between users before they can exchange messages, and a group conversation must be created with its members before users can send messages within the group.

### 5.2 Constraints

- The project's preliminary planning and definition must be completed by October 12, 2026. This limits the time available to establish the initial scope, requirements, analysis, and design decisions before development begins. Additional requirements or design details that arise during development, integration, or testing may need to be addressed later as the project is refined.
- The project must be ready for final delivery to the client no later than November 2, 2026.

### 5.3 Dependencies

- The project depends on the client providing clarification and decisions when requirements or other project details are not specified.
- The project may depend on external services or infrastructure required to operate and deploy the Messenger system. The specific services and infrastructure have not yet been determined.
- The project may depend on IT services provided by the University of Dayton, such as network access, student accounts, email, or other resources required for project development and operation.

## 6. Milestones and Schedule

The project-definition and planning artifacts will be completed by October 12, 2026. Development of the Messenger product will begin after these artifacts are completed. The schedule targets having the completed product ready for delivery by October 30, 2026, leaving November 2, 2026 as the final delivery deadline. The dates below are planning targets and may be adjusted as the project progresses.

| Period | Milestone | Evidence of Completion |
|---|---|---|
| By Oct. 12 | Project definition and planning complete | Statement of work, requirements, analysis and diagrams, and ethics reflection are completed |
| Oct. 13 - Oct. 19 | Messenger development complete | In-scope private and group messaging functionality, conversation organization, user/message information, and user management functionality are implemented |
| Oct. 20 - Oct. 24 | System integration complete | Frontend, backend, and database components work together as an integrated system |
| Oct. 25 - Oct. 28 | Verification and testing complete | Major in-scope functionality has been tested and test results documented |
| Oct. 28 - Oct. 29 | Corrections and re-verification complete | Identified issues are corrected and affected functionality is tested again |
| Oct. 30 - Nov. 1 | Final review and ready for delivery | Final application and supporting documentation are reviewed and the project is determined ready for delivery |
| Nov. 2 | Final delivery | Completed Messenger project is delivered to the client |

### Gantt Chart

```mermaid
gantt
    title Messenger Project Timeline
    dateFormat YYYY-MM-DD
    axisFormat %b %d
    todayMarker off

    section Planning
    Project definition and planning     :p1, 2026-10-01, 12d
    Planning complete                   :milestone, m1, 2026-10-12, 0d

    section Development
    Messenger development               :p2, 2026-10-13, 7d
    Development complete                :milestone, m2, 2026-10-19, 0d

    section Integration
    System integration                  :p3, 2026-10-20, 5d
    Integration complete                :milestone, m3, 2026-10-24, 0d

    section Testing
    Verification and testing            :p4, 2026-10-25, 4d
    Testing complete                    :milestone, m4, 2026-10-28, 0d
    Corrections and re-verification     :p5, 2026-10-28, 2d
    Corrections complete                :milestone, m5, 2026-10-29, 0d

    section Delivery
    Final review and ready for delivery :p6, 2026-10-30, 3d
    Ready for delivery                  :milestone, m6, 2026-11-01, 0d
    Final delivery - Nov. 2             :milestone, crit, m7, 2026-11-02, 0d
```

**Schedule Dependencies:** The Gantt chart shows the major project dependencies by placing the activities in sequence. Project definition and planning must be completed before development begins. Development must be completed before system integration, integration must be completed before verification and testing, and testing must be completed before corrections and re-verification. Final review follows completion of corrections, and final delivery follows final review. These dependencies provide time for integration, verification, correction, and final review before the November 2, 2026 delivery deadline.

## 7. Acceptance

The major deliverables will be reviewed using their observable contents and demonstrated functionality. The project will be considered complete when the following criteria are met:

- **Project specification:** The Statement of Work and requirements documentation are complete and internally consistent with the agreed project scope.

- **Design and analysis documentation:** The analysis documentation and system diagrams are complete and accurately represent the Messenger system's data flow and behavior.

- **Messenger application:** The following in-scope functionality can be demonstrated:
  - One registered user can initiate a private conversation with another registered user and send messages that both users can view and respond to.
  - A registered user can initiate a group conversation by adding other registered users. Users in the group conversation can view and respond to messages sent by other group members.
  - Users can view an organized list of their conversations and identify the user who sent each message by the displayed name and profile picture.
  - User information, conversation history, messages, and message timestamps are retained and can be viewed as part of the appropriate conversations.
  - A user can remove another user from a group conversation, and the removed user can no longer participate in that group conversation.
  - A user can block another user from communicating with them.

- **Test documentation:** Test cases, expected results, actual results, and test outcomes are documented for the major in-scope functionality.

- **Final project package:** The completed application and supporting documentation are included and are ready for delivery to the client by November 2, 2026.