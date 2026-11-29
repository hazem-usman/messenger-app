# Messenger: Analysis

## Data Flow Diagram

![Data Flow Diagram](diagrams/data-flow.png)

- **1. Engineering Question:**  

  Where does information come from, where does it go, what processes transform it, and what information must persist? In particular, what actors, processes, and data stores are involved in moving information through the Messenger system, including user information, conversation information, and messages?

- **2. Requirements Represented:**  

  The data flow diagram most directly represents **FR-01**, **FR-02**, **FR-03**, **FR-06**, and **NFR-01**. The diagram shows user account information being stored, authenticated users accessing conversation management, users initiating conversations and sending messages, and conversation and message information being retained.

- **3. Design Responsibility, Dependency, or Behavior:**  

  The model makes the separation between managing user accounts, managing conversations, and processing messages visible. It also shows that message processing depends on a conversation, with messages passing through **Manage Conversation** before being processed and stored with their timestamps. This makes the relationship between conversations and their messages visible in the system.

- **4. Ambiguity, Missing Requirement, Inconsistency, or Design Question:**  

  The model raised a design question about how group membership will be represented and managed within the conversation data. **FR-04** requires users to be added to group conversations, and **FR-08** requires users to be removed from group conversations, but the requirements do not specify how group membership is stored or how the system determines which users are members of a group. This can be addressed during later design work without changing the current requirements.

## Sequence Diagram

![Sequence Diagram](diagrams/sequence.png)

### Messenger Scenario: Looking Up or Creating a Private Conversation and Sending a Message

- **1. Engineering Question:**  

  Who communicates with whom, in what order, and what happens when the scenario does not follow only the ideal path? In particular, how does the system handle looking up an existing private conversation or creating a new one, and how does it process a message sent within that conversation?

- **2. Requirements Represented:**  

  The sequence diagram most directly represents **FR-02**, **FR-03**, **FR-06**, and **NFR-04**. It shows a registered user initiating a private conversation, sending a message, storing the message and timestamp, delivering the message to the other registered user, and receiving clear feedback when message processing fails.

- **3. Design Responsibility, Dependency, or Behavior:**  

  The model makes the responsibilities of the conversation and message processes visible. **Manage Conversation** determines whether an existing private conversation can be used or a new conversation must be created. After the conversation is available, the message is passed from **Manage Conversation** to **Process Message**, which stores the message and timestamp and delivers the message to the other registered user.

- **4. Ambiguity, Missing Requirement, Inconsistency, or Design Question:**  

  The failure path raised a design question about how message-processing failures should be handled. **NFR-04** requires clear feedback when an action cannot be completed, but the requirements do not specify whether the system should automatically retry a failed message, allow the user to manually retry it, or simply report the failure. These details can be determined during later design work.