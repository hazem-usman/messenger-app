# Messenger: Ethics Reflection

## Design Impact Analysis

### 1. Cultural

**Positive impacts:**  

Messenger can make it easier for people from different cultural backgrounds to communicate and maintain relationships. Private and group conversations allow people to communicate without needing to be physically together.

**Negative impacts:**  

Written communication can lead to misunderstandings because people from different cultural backgrounds may interpret wording, tone, or expressions differently. Communication norms or language assumptions could also make it more difficult for some users to participate if the system is designed around the communication practices or language of only certain groups. In a group conversation, insensitive or offensive communication could negatively affect members.

**Potential mitigations:**  

Messenger allows users to block other users and remove users from group conversations, providing ways for users to limit unwanted or harmful communication (**FR-08**, **FR-09**). A reporting mechanism could also be considered for offensive or culturally insensitive messages. The system should also avoid assuming that all users communicate in the same way or use the same language. If moderation were introduced, access to stored messages would need to be carefully controlled because messages may contain private information.

### 2. Economic

**Positive impacts:**  

Messenger can provide businesses with another way to reach potential customers and promote their products or services. Users can also recommend products or services to friends through private and group conversations, which can help businesses increase sales and revenue.

**Negative impacts:**  

Building and operating Messenger requires resources such as computing, storage, and network infrastructure, which create costs for the organization responsible for the system. Moderation and other measures used to maintain the service could also create additional costs. Messenger could also be used by individuals to repeatedly promote products or services, which could lead to unwanted advertising or solicitation in conversations. Scammers could use Messenger to deceive users into sending money or providing financial information.

**Potential mitigations:**  

The organization responsible for Messenger should account for the costs of operating the system, including infrastructure and any necessary moderation. Messenger could provide a process for businesses to register as businesses and verify their identity before receiving a business designation. This could help users distinguish verified businesses from individuals or accounts claiming to represent a business. Additional reporting and moderation mechanisms could also be considered to address suspected scams or fraudulent activity.

### 3. Environmental

**Positive impacts:**  

Messenger can allow users to share information about environmental protection and climate initiatives. Private and group conversations can also help users communicate and organize around environmental causes without needing to meet in person, potentially reducing some travel associated with communication and organization.

**Negative impacts:**  

Operating Messenger requires computing, storage, and network resources to process user requests and transmit messages. The system also needs to retain user information, conversation history, messages, and timestamps (**FR-06**), which requires ongoing data storage. The electricity and infrastructure required to operate these resources contribute to the environmental impact of the service.

**Potential mitigations:**  

The system could avoid storing unnecessary information and retain only the information required by the system's requirements. Efficient use of computing, storage, and network resources could also reduce the resources needed to operate Messenger. If external infrastructure is used, the environmental impact of that infrastructure could be considered when making deployment decisions.

### 4. Global

**Positive impacts:**  

If Messenger is scaled to support users in different regions, it could connect people across countries and continents. Communication between users in different regions could also help users learn about events, perspectives, and issues in other countries.

**Negative impacts:**  

Different countries may have different laws and regulations governing communication applications and the handling of user information. Infrastructure and network availability can also differ across countries, which could affect users' ability to access or use certain services and processes.

**Potential mitigations:**  

If Messenger is deployed in multiple countries, the organization responsible for the system should identify and comply with applicable laws and regulations in the regions where the service operates. The system should also account for differences in infrastructure and network availability when determining where and how the service can be deployed.

### 5. Public health

**Positive impacts:**  

Messenger can allow users to communicate with friends and family when dealing with health-related situations. Users in private and group conversations can also share warnings and updates about dangerous events that could affect the health and safety of others. This can allow information to be communicated to multiple people without requiring them to be physically together.

**Negative impacts:**  

Spending excessive amounts of time communicating through Messenger could reduce the time users spend interacting with family and friends in person or participating in other activities that support their well-being. Health-related misinformation could also spread through private and group conversations, potentially causing users to make decisions based on inaccurate information.

**Potential mitigations:**  

Moderation and reporting mechanisms could be considered to address health-related misinformation and other harmful content. Depending on the severity and circumstances, users who repeatedly distribute harmful misinformation could be removed from conversations or have their accounts restricted. Messenger could also provide optional reminders encouraging users to take breaks after extended periods of use. These features would need to be considered during later design work because they are not currently included in the system requirements.

### 6. Public Safety

**Positive impacts:**  

Messenger can allow users to provide updates about dangerous events occurring nearby. Private and group conversations can allow users to quickly communicate warnings and safety information to others who may be affected by an emergency or dangerous situation.

**Negative impacts:**  

Users could make threats toward other users or groups through private or group conversations, potentially creating safety concerns for individuals, schools, businesses, or other organizations. Messenger could also be used to coordinate dangerous or violent activities among groups of users.

**Potential mitigations:**  

Moderation and reporting mechanisms could be considered to identify and address threats or dangerous activity. Users who make serious threats or repeatedly engage in dangerous activity could be removed from conversations or have their accounts restricted. When appropriate, concerning activity involving credible threats or immediate safety risks could be reported to the appropriate authorities.

### 7. Public Welfare

**Positive impacts:**  

People who are able to access Messenger and register as users can benefit from private and group communication with friends, family, and other users. Messenger can also provide users with a way to receive warnings about dangerous events and share information that may benefit others, as described in the positive impacts of the public health and public safety dimensions.

**Negative impacts:**  

People who do not have reliable network infrastructure or other means of accessing Messenger may be disadvantaged because they cannot participate in conversations or receive information shared through the service. This could create unequal access to the communication and information benefits provided by Messenger. Messenger could also be used to coordinate harmful actions against people who do not use the service, although this concern is more directly related to the public safety impacts discussed above.

**Potential mitigations:**  

The system could be designed to minimize unnecessary computing and network requirements so that it can be accessible to users with a wider range of network connections and devices. When Messenger is deployed in regions with limited infrastructure, the organization responsible for the service could also consider whether the available infrastructure is sufficient for users to access the system reliably.

### 8. Social

**Positive impacts:**  

Messenger allows users to quickly communicate with others through private and group conversations. Members of a community can create group conversations to discuss topics of shared interest and share relevant information, including safety information.

**Negative impacts:**  

Users could use Messenger to harass or repeatedly contact other users, which could negatively affect their well-being and participation in conversations. Harmful or threatening communication could also negatively affect the environment within a group or community and cause some users to feel excluded from participating.

**Potential mitigations:**  

Messenger allows users to block other users and remove users from group conversations, providing ways to limit unwanted communication and participation by harmful users (**FR-08**, **FR-09**). A reporting mechanism and moderation process could also be considered to address harassment, threats, and other harmful behavior. The system could use clear policies defining behavior that is not permitted within Messenger.

## Connecting Ethics to Engineering

### 1. Cultural Impact: Communication Differences and Inclusion

**Affected parties:** Users from different cultural and linguistic backgrounds.

**Potential harm:** Written communication can lead to misunderstandings because people from different cultural backgrounds may interpret wording, tone, or expressions differently. Communication norms or language assumptions could also make it more difficult for some users to participate if the system is designed around the communication practices or language of only certain groups. In a group conversation, insensitive or offensive communication could negatively affect members.

**Potential mitigation:** Messenger allows users to block other users and remove users from group conversations, providing ways for users to limit unwanted or harmful communication (**FR-08**, **FR-09**). The system should also avoid assuming that all users communicate in the same way or use the same language.

**Engineering impact:** This mitigation should influence the system's design by ensuring that blocking and group-member removal are available to users regardless of their cultural or linguistic background. The system should also avoid unnecessary assumptions about how users communicate when designing the user interface and interaction with conversations. These considerations should be reflected in the acceptance criteria for blocking and removing users from group conversations.

**Relevant requirements:** FR-08, FR-09

### 2. Social Impact: Harassment and Harmful Communication

**Affected parties:** Users and the groups or communities they are part of.

**Potential harm:** Users could use Messenger to harass or repeatedly contact other users, which could negatively affect their well-being and participation in conversations. Harmful or threatening communication could also negatively affect a group or community and cause some users to feel excluded from participating.

**Potential mitigation:** A realistic mitigation would be allowing users to block other users and remove users from group conversations, providing ways to limit unwanted communication and participation by harmful users (**FR-08**, **FR-09**).

**Engineering impact:** This mitigation should influence the system's design decision to provide blocking and group-member removal capabilities. It should also be reflected in the acceptance criteria by verifying that users can successfully block another user and remove another user from a group conversation.

**Relevant requirements:** FR-08, FR-09

## AI-Assisted Work

An AI-assisted tool (ChatGPT) was used throughout this Messenger assignment sequence. It was mainly used to improve the English and language style of my writing. The content and ideas came from me. ChatGPT was also used to generate initial templates for tables, after which I changed the formatting and added the appropriate content myself.

I was also unfamiliar with creating Gantt charts in Markdown, so I asked ChatGPT to create one using the table from that part of the assignment. I then reviewed the generated chart and learned what needed to be changed through trial and error until I reached the version I wanted.

One output that required meaningful human review and revision was the sequence diagram. I initially provided my requirements and Statement of Work to ChatGPT to generate an initial draft of the sequence diagram so that I could work more efficiently. After reviewing the generated PlantUML code against my requirements and Statement of Work, I found that the sequence was inconsistent with the system requirements. For example, messages were required to pass through the Manage Conversation process before being sent to the Process Message process. However, the initial AI-generated sequence was missing this component and instead showed the Process Message process sending the message directly to the other user. I identified this inconsistency by comparing the generated diagram with my requirements and revised the PlantUML code so that the sequence accurately represented the system I had defined. I also viewed the generated diagram using the PlantUML website, where I could see how the code was rendered and make changes in real time. This helped me verify that the final rendered diagram matched the system behavior I intended to represent.
