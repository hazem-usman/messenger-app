import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const [conversations, setConversations] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [conversationError, setConversationError] = useState('');
  const [showNewConversation, setShowNewConversation] = useState(false);
  const [newConversationType, setNewConversationType] = useState('direct');
  const [userSearch, setUserSearch] = useState('');
  const [userSearchResults, setUserSearchResults] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [creatingConversation, setCreatingConversation] = useState(false);
  const [createConversationError, setCreateConversationError] = useState('');
  const [userSearchError, setUserSearchError] = useState('');

  const [selectedConversation, setSelectedConversation] = useState(null);
  const [showManageMembers, setShowManageMembers] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messageError, setMessageError] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const socketRef = useRef(null);

  // Restore the user's session.
  useEffect(() => {
    async function restoreSession() {
      const token = localStorage.getItem('token');

      if (!token) {
        setCheckingSession(false);
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error('Session is no longer valid.');
        }

        setCurrentUser(data.user);
      } catch {
        localStorage.removeItem('token');
        setCurrentUser(null);
      } finally {
        setCheckingSession(false);
      }
    }

    restoreSession();
  }, []);

  // Connect to Socket.IO when the user is logged in.
  useEffect(() => {
    if (!currentUser) {
      setSocketConnected(false);
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      setSocketConnected(false);
      return;
    }

    const socket = io('http://localhost:3000', {
      auth: { token },
      reconnection: true,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to Socket.IO:', socket.id);
      setSocketConnected(true);
    });

    socket.on('disconnect', (reason) => {
      console.log('Disconnected from Socket.IO:', reason);
      setSocketConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket.IO connection error:', error.message);
      setSocketConnected(false);
    });

    return () => {
      socket.disconnect();

      if (socketRef.current === socket) {
        socketRef.current = null;
      }

      setSocketConnected(false);
    };
  }, [currentUser]);

  // Join the selected conversation's Socket.IO room.
  useEffect(() => {
    if (!socketConnected || !selectedConversation) {
      return;
    }

    const socket = socketRef.current;

    if (!socket) {
      return;
    }

    const conversationId = selectedConversation._id;

    socket.timeout(5000).emit(
      'conversation:join',
      conversationId,
      (error, response) => {
        if (error) {
          console.error('Failed to join conversation:', error.message);
          setMessageError('Could not join the conversation.');
          return;
        }

        if (!response?.ok) {
          console.error('Conversation join rejected:', response?.error);
          setMessageError(
            response?.error || 'Could not join the conversation.'
          );
          return;
        }

        console.log('Joined conversation room:', conversationId);
        // Retrieve messages missed while disconnected.
        async function refreshMessages() {
          try {
            const token = localStorage.getItem('token');

            const historyResponse = await fetch(
              `/api/messages/${conversationId}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            const data = await historyResponse.json();

            if (!historyResponse.ok) {
              throw new Error(data.error || 'Failed to refresh messages.');
            }

            setMessages((previousMessages) => {
              const combined = [...previousMessages, ...(data.messages || [])];

              const uniqueMessages = Array.from(
                new Map(combined.map((item) => [item._id, item])).values()
              );

              return uniqueMessages.sort(
                (a, b) =>
                  new Date(a.createdAt) - new Date(b.createdAt) ||
                  a._id.localeCompare(b._id)
              );
            });
          } catch (error) {
            console.error('Failed to recover messages:', error.message);
          }
        }

        refreshMessages();
      }
    );

    return () => {
      socket.emit('conversation:leave', conversationId);
      console.log('Left conversation room:', conversationId);
    };
  }, [socketConnected, selectedConversation]);

  // Receive new messages through Socket.IO.
  useEffect(() => {
    if (!socketConnected || !selectedConversation) {
      return;
    }

    const socket = socketRef.current;

    if (!socket) {
      return;
    }

    const conversationId = selectedConversation._id;

    function handleNewMessage(incomingMessage) {
      // Ignore messages from other conversations.
      if (incomingMessage.conversation !== conversationId) {
        return;
      }

      setMessages((previousMessages) => {
        // Prevent duplicate messages.
        const alreadyExists = previousMessages.some(
          (item) => item._id === incomingMessage._id
        );

        if (alreadyExists) {
          return previousMessages;
        }

        return [...previousMessages, incomingMessage];
      });
    }

    socket.on('message:new', handleNewMessage);

    return () => {
      socket.off('message:new', handleNewMessage);
    };
  }, [socketConnected, selectedConversation]);

  // Load the user's conversations.
  useEffect(() => {
    if (!currentUser) {
      setConversations([]);
      setConversationError('');
      setSelectedConversation(null);
      return;
    }

    let cancelled = false;

    async function loadConversations() {
      setLoadingConversations(true);
      setConversationError('');

      try {
        const token = localStorage.getItem('token');

        const response = await fetch('/api/conversations', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || 'Failed to load conversations.'
          );
        }

        if (!cancelled) {
          setConversations(data.conversations || []);
        }
      } catch (err) {
        if (!cancelled) {
          setConversationError(
            err.message || 'Unable to load conversations.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingConversations(false);
        }
      }
    }

        loadConversations();

        const socket = socketRef.current;

        function handleConversationUpdated() {
          loadConversations();
        }

        if (socket) {
          socket.on('conversation:updated', handleConversationUpdated);
        }

        return () => {
          cancelled = true;

          if (socket) {
            socket.off('conversation:updated', handleConversationUpdated);
          }
        };
      }, [currentUser]);

  // Load saved messages whenever the selected conversation changes.
  useEffect(() => {
    if (!currentUser || !selectedConversation) {
      setMessages([]);
      setMessageError('');
      setLoadingMessages(false);
      return;
    }

    let cancelled = false;

    async function loadMessages() {
      setLoadingMessages(true);
      setMessageError('');
      setMessages([]);

      try {
        const token = localStorage.getItem('token');

        const response = await fetch(
          `/api/messages/${selectedConversation._id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to load messages.');
        }

        if (!cancelled) {
          setMessages((previousMessages) => {
            const combined = [...(data.messages || []), ...previousMessages];

            const uniqueMessages = Array.from(
              new Map(combined.map((item) => [item._id, item])).values()
            );

            return uniqueMessages.sort(
              (a, b) =>
                new Date(a.createdAt) - new Date(b.createdAt) ||
                a._id.localeCompare(b._id)
            );
          });
        }
      } catch (err) {
        if (!cancelled) {
          setMessageError(
            err.message || 'Unable to load messages.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingMessages(false);
        }
      }
    }

    loadMessages();

    return () => {
      cancelled = true;
    };
  }, [currentUser, selectedConversation]);

  // Select or deselect a user for a new conversation.
  function handleToggleUser(user) {
    setSelectedUsers((previousUsers) => {
      const alreadySelected = previousUsers.some(
        (item) => item._id === user._id
      );

      if (alreadySelected) {
        return previousUsers.filter((item) => item._id !== user._id);
      }

      if (newConversationType === 'direct') {
        return [user];
      }

      return [...previousUsers, user];
    });
  }

  // Create a private or group conversation.
  async function handleCreateConversation() {
    if (creatingConversation) {
      return;
    }

    setCreateConversationError('');

    if (newConversationType === 'direct' && selectedUsers.length !== 1) {
      setCreateConversationError('Select one user for a private conversation.');
      return;
    }

    if (newConversationType === 'group') {
      if (selectedUsers.length < 2) {
        setCreateConversationError('Select at least two users for a group.');
        return;
      }

      if (!newGroupName.trim()) {
        setCreateConversationError('Enter a group name.');
        return;
      }
    }

    setCreatingConversation(true);

    try {
      const token = localStorage.getItem('token');

      const requestBody = {
        type: newConversationType,
        memberIds: selectedUsers.map((user) => user._id),
      };

      if (newConversationType === 'group') {
        requestBody.name = newGroupName.trim();
      }

      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create conversation.');
      }

      const conversation = data.conversation;

      // Add the conversation to the sidebar without duplicating it.
      setConversations((previousConversations) => [
        conversation,
        ...previousConversations.filter(
          (item) => item._id !== conversation._id
        ),
      ]);

      // Open the new or existing conversation.
      setSelectedConversation(conversation);
      setNewMessage('');
      setMessageError('');

      // Reset and close the creation form.
      setShowNewConversation(false);
      setNewConversationType('direct');
      setSelectedUsers([]);
      setUserSearch('');
      setUserSearchResults([]);
      setUserSearchError('');
      setNewGroupName('');
    } catch (error) {
      setCreateConversationError(
        error.message || 'Unable to create conversation.'
      );
    } finally {
      setCreatingConversation(false);
    }
  }

  // Search for registered users by username.
  async function handleUserSearch(event) {
    event.preventDefault();

    const search = userSearch.trim();

    setUserSearchError('');
    setUserSearchResults([]);

    if (!search) {
      setUserSearchError('Enter a username to search.');
      return;
    }

    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        `/api/users?search=${encodeURIComponent(search)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to search users.');
      }

      setUserSearchResults(data.users || []);
    } catch (error) {
      setUserSearchError(error.message || 'Unable to search users.');
    }
  }

  // Send a message through Socket.IO.
  function handleSendMessage(event) {
    event.preventDefault();

    const content = newMessage.trim();
    const socket = socketRef.current;

    if (!content || !selectedConversation || sendingMessage) {
      return;
    }

    if (!socket?.connected) {
      setMessageError('Real-time connection is unavailable.');
      return;
    }

    setSendingMessage(true);
    setMessageError('');

    const conversationId = selectedConversation._id;

    socket.timeout(5000).emit(
      'conversation:send',
      { conversationId, content },
      (error, response) => {
        setSendingMessage(false);

        if (error) {
          setMessageError(
            'Message confirmation timed out. Check the conversation before retrying.'
          );
          return;
        }

        if (!response?.ok) {
          setMessageError(response?.error || 'Failed to send message.');
          return;
        }

        // The message:new listener handles displaying the saved message.
        setNewMessage('');
      }
    );
  }

  // Handle login and registration.
  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    const endpoint =
      mode === 'login' ? '/api/auth/login' : '/api/auth/register';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong.');
      }

      if (mode === 'login') {
        localStorage.setItem('token', data.token);
        setCurrentUser(data.user);
      } else {
        const loginResponse = await fetch('/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password }),
        });

        const loginData = await loginResponse.json();

        if (!loginResponse.ok) {
          throw new Error(
            loginData.error ||
              'Account created, but automatic login failed.'
          );
        }

        localStorage.setItem('token', loginData.token);
        setCurrentUser(loginData.user);
      }
    } catch (err) {
      setError(err.message || 'Unable to reach the server.');
    } finally {
      setLoading(false);
    }
  }

  // Display a loading screen while restoring the session.
  if (checkingSession) {
    return <p>Checking your session...</p>;
  }

  // Display the Messenger application for a logged-in user.
  if (currentUser) {
    return (
      <main style={styles.homePage}>
        <header style={styles.homeHeader}>
          <h1>Messenger</h1>

          <div style={styles.headerActions}>
            <span>Welcome, {currentUser.username}</span>

            <button
              type="button"
              style={styles.logoutButton}
              onClick={() => {
                localStorage.removeItem('token');
                setCurrentUser(null);
                setSelectedConversation(null);
                setMessages([]);
                setUsername('');
                setPassword('');
                setMessage('');
                setError('');
                setMode('login');
              }}
            >
              Log out
            </button>
          </div>
        </header>

        <section style={styles.conversationLayout}>
          <aside style={styles.sidebar}>
            <h2>Conversations</h2>
            <button
              type="button"
              style={styles.newConversationButton}
              onClick={() => setShowNewConversation(!showNewConversation)}
            >
              {showNewConversation ? 'Cancel' : '+ New Conversation'}
            </button>

            {showNewConversation && (
              <div style={{ marginTop: '16px' }}>
                <label htmlFor="conversationType">Conversation type</label>

                <select
                  id="conversationType"
                  value={newConversationType}
                  onChange={(event) => {
                    setNewConversationType(event.target.value);
                    setSelectedUsers([]);
                    setNewGroupName('');
                  }}
                  style={{ ...styles.input, width: '100%' }}
                >
                  <option value="direct">Private conversation</option>
                  <option value="group">Group conversation</option>
                </select>
                {newConversationType === 'group' && (
                  <div style={{ marginTop: '12px' }}>
                    <label htmlFor="newGroupName">Group name</label>

                    <input
                      id="newGroupName"
                      type="text"
                      value={newGroupName}
                      onChange={(event) => setNewGroupName(event.target.value)}
                      placeholder="Enter a group name"
                      maxLength={80}
                      style={{
                        ...styles.input,
                        width: '100%',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                )}
                <form onSubmit={handleUserSearch} style={{ marginTop: '12px' }}>
                  <label htmlFor="userSearch">Find users</label>

                  <input
                    id="userSearch"
                    type="text"
                    value={userSearch}
                    onChange={(event) => setUserSearch(event.target.value)}
                    placeholder="Search by username"
                    maxLength={50}
                    style={{ ...styles.input, width: '100%', boxSizing: 'border-box' }}
                  />

                  <button type="submit" style={styles.newConversationButton}>
                    Search
                  </button>
                </form>

                {userSearchError && (
                  <p role="alert" style={styles.error}>
                    {userSearchError}
                  </p>
                )}

                {userSearchResults.length > 0 && (
                  <div style={{ marginTop: '12px' }}>
                    <strong>Search results</strong>

                    {userSearchResults.map((user) => {
                      const isSelected = selectedUsers.some(
                        (item) => item._id === user._id
                      );

                      return (
                        <label
                          key={user._id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            marginTop: '10px',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type={newConversationType === 'direct' ? 'radio' : 'checkbox'}
                            name="conversationMember"
                            checked={isSelected}
                            onChange={() => handleToggleUser(user)}
                          />

                          {user.username}
                        </label>
                      );
                    })}
                  </div>
                )}

                {selectedUsers.length > 0 && (
                  <div style={{ marginTop: '12px' }}>
                    <strong>Selected users:</strong>
                    <p>{selectedUsers.map((user) => user.username).join(', ')}</p>
                  </div>
                )}

                {createConversationError && (
                  <p role="alert" style={styles.error}>
                    {createConversationError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleCreateConversation}
                  disabled={creatingConversation}
                  style={{
                    ...styles.newConversationButton,
                    marginTop: '12px',
                  }}
                >
                  {creatingConversation ? 'Creating...' : 'Create Conversation'}
                </button>

                <p>
                  {newConversationType === 'direct'
                    ? 'Select one user to start a private conversation.'
                    : 'Select at least two users to create a group conversation.'}
                </p>
              </div>
            )}

            {loadingConversations && (
              <p role="status">Loading conversations...</p>
            )}

            {conversationError && (
              <p role="alert" style={styles.error}>
                {conversationError}
              </p>
            )}

            {!loadingConversations &&
              !conversationError &&
              conversations.length === 0 && (
                <p>You don't have any conversations yet.</p>
              )}

            {!loadingConversations &&
              conversations.map((conversation) => {
                const otherMembers = conversation.members.filter(
                  (member) =>
                    member._id !== (currentUser._id || currentUser.id)
                );

                const title =
                  conversation.type === 'group'
                    ? conversation.name
                    : otherMembers
                        .map((member) => member.username)
                        .join(', ') || 'Private conversation';

                const isSelected =
                  selectedConversation?._id === conversation._id;

                return (
                  <button
                    key={conversation._id}
                    type="button"
                    style={{
                      ...styles.conversationItem,
                      ...(isSelected ? styles.selectedConversation : {}),
                    }}
                    onClick={() => {
                      setSelectedConversation(conversation);
                      setNewMessage('');
                      setMessageError('');
                    }}
                  >
                    <strong>{title}</strong>
                    <p style={styles.conversationType}>
                      {conversation.type === 'group'
                        ? 'Group conversation'
                        : 'Private conversation'}
                    </p>
                  </button>
                );
              })}
          </aside>

          <section style={styles.chatPanel}>
            {!selectedConversation ? (
              <>
                <h2>Welcome to Messenger</h2>
                <p>Select a conversation to view messages.</p>
              </>
            ) : (
              <>
                <h2 style={styles.chatTitle}>
                  {selectedConversation.type === 'group'
                    ? selectedConversation.name
                    : selectedConversation.members
                        .filter(
                          (member) =>
                            member._id !==
                            (currentUser._id || currentUser.id)
                        )
                        .map((member) => member.username)
                        .join(', ') || 'Private conversation'}
                </h2>
                {selectedConversation.type === 'group' && (
                  <div style={{ marginBottom: '16px' }}>
                    <button
                      type="button"
                      onClick={() => setShowManageMembers(!showManageMembers)}
                      style={styles.newConversationButton}
                    >
                      {showManageMembers ? 'Hide Members' : 'Manage Members'}
                    </button>

                    {showManageMembers && (
                      <div style={{ marginTop: '12px' }}>
                        <h3>Group Members</h3>

                        {selectedConversation.members.map((member) => (
                          <p key={member._id}>{member.username}</p>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div
                  style={styles.messageList}
                  aria-live="polite"
                  aria-label="Message history"
                >
                  {loadingMessages && (
                    <p role="status">Loading messages...</p>
                  )}

                  {messageError && (
                    <p role="alert" style={styles.error}>
                      {messageError}
                    </p>
                  )}

                  {!loadingMessages &&
                    !messageError &&
                    messages.length === 0 && (
                      <p>No messages yet. Start the conversation!</p>
                    )}

                  {!loadingMessages &&
                    messages.map((item) => (
                      <article key={item._id} style={styles.messageItem}>
                        <div style={styles.messageHeader}>
                          <strong>
                            {item.sender?.username || 'Unknown user'}
                          </strong>
                          <time style={styles.messageTime}>
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleString()
                              : ''}
                          </time>
                        </div>
                        <p style={styles.messageContent}>{item.content}</p>
                      </article>
                    ))}
                </div>

                <p style={styles.connectionStatus}>
                  {socketConnected
                    ? 'Connected to real-time messaging'
                    : 'Real-time connection not connected yet'}
                </p>

                <form onSubmit={handleSendMessage} style={styles.messageForm}>
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(event) => setNewMessage(event.target.value)}
                    placeholder="Type a message..."
                    aria-label="New message"
                    maxLength={4000}
                    disabled={sendingMessage || !socketConnected}
                    style={styles.messageInput}
                  />

                  <button
                    type="submit"
                    disabled={
                      sendingMessage ||
                      !socketConnected ||
                      !newMessage.trim()
                    }
                    style={styles.sendButton}
                  >
                    {sendingMessage ? 'Sending...' : 'Send'}
                  </button>
                </form>
              </>
            )}
          </section>
        </section>
      </main>
    );
  }

  // Login and registration screen.
  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <h1 style={styles.title}>Messenger</h1>
        <div style={styles.tabs}>
          <button
            type="button"
            style={mode === 'login' ? styles.activeTab : styles.tab}
            onClick={() => {
              setMode('login');
              setMessage('');
              setError('');
            }}
          >
            Log in
          </button>

          <button
            type="button"
            style={mode === 'register' ? styles.activeTab : styles.tab}
            onClick={() => {
              setMode('register');
              setMessage('');
              setError('');
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            minLength={3}
            maxLength={32}
            required
            autoComplete="username"
            placeholder="Enter your username"
            style={styles.input}
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={mode === 'register' ? 12 : undefined}
            required
            autoComplete={
              mode === 'login' ? 'current-password' : 'new-password'
            }
            placeholder="Enter your password"
            style={styles.input}
          />

          {error && (
            <p role="alert" style={styles.error}>
              {error}
            </p>
          )}

          {message && (
            <p role="status" style={styles.success}>
              {message}
            </p>
          )}

          <button type="submit" disabled={loading} style={styles.submit}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Log in'
                : 'Create account'}
          </button>
        </form>
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f3f5f9',
    fontFamily: 'Arial, sans-serif',
    padding: '24px',
    boxSizing: 'border-box',
  },
  card: {
    width: '100%',
    maxWidth: '400px',
    background: '#ffffff',
    padding: '32px',
    borderRadius: '16px',
    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)',
    boxSizing: 'border-box',
  },
  title: {
    textAlign: 'center',
    marginBottom: '8px',
    color: '#202b46',
  },
  subtitle: {
    textAlign: 'center',
    color: '#667085',
    marginBottom: '28px',
  },
  tabs: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
  },
  tab: {
    flex: 1,
    padding: '10px',
    border: '1px solid #d0d5dd',
    borderRadius: '8px',
    background: '#ffffff',
    cursor: 'pointer',
  },
  activeTab: {
    flex: 1,
    padding: '10px',
    border: '1px solid #315efb',
    borderRadius: '8px',
    background: '#eaf0ff',
    color: '#2148d8',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  input: {
    padding: '12px',
    border: '1px solid #d0d5dd',
    borderRadius: '8px',
    fontSize: '15px',
    marginBottom: '8px',
  },
  submit: {
    padding: '12px',
    border: 'none',
    borderRadius: '8px',
    background: '#315efb',
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: '15px',
    cursor: 'pointer',
    marginTop: '8px',
  },
  error: {
    color: '#b42318',
    margin: '4px 0',
  },
  success: {
    color: '#067647',
    margin: '4px 0',
  },
  homePage: {
    minHeight: '100vh',
    background: '#f3f5f9',
    fontFamily: 'Arial, sans-serif',
    color: '#202b46',
  },
  homeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    padding: '16px 24px',
    background: '#ffffff',
    borderBottom: '1px solid #d0d5dd',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  logoutButton: {
    padding: '8px 12px',
    border: '1px solid #d0d5dd',
    borderRadius: '8px',
    background: '#ffffff',
    cursor: 'pointer',
  },
  conversationLayout: {
    display: 'grid',
    gridTemplateColumns: '300px minmax(0, 1fr)',
    minHeight: 'calc(100vh - 81px)',
  },
  sidebar: {
    padding: '24px',
    background: '#ffffff',
    borderRight: '1px solid #d0d5dd',
  },
  conversationItem: {
    display: 'block',
    width: '100%',
    textAlign: 'left',
    padding: '12px',
    marginTop: '12px',
    border: '1px solid #e4e7ec',
    borderRadius: '8px',
    background: '#ffffff',
    overflowWrap: 'anywhere',
    cursor: 'pointer',
    color: '#202b46',
  },
  selectedConversation: {
    border: '1px solid #315efb',
    background: '#eaf0ff',
  },
  conversationType: {
    color: '#667085',
    fontSize: '13px',
    marginBottom: 0,
  },
  chatPanel: {
    display: 'flex',
    flexDirection: 'column',
    padding: '24px',
    minWidth: 0,
  },
  chatTitle: {
    marginTop: 0,
    paddingBottom: '16px',
    borderBottom: '1px solid #e4e7ec',
  },
  messageList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    flex: 1,
    minHeight: '300px',
    maxHeight: '65vh',
    overflowY: 'auto',
    padding: '8px 0',
  },
  messageItem: {
    padding: '12px',
    border: '1px solid #e4e7ec',
    borderRadius: '8px',
    background: '#ffffff',
    overflowWrap: 'anywhere',
  },
  messageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '8px',
  },
  messageTime: {
    fontSize: '12px',
    color: '#667085',
  },
  messageContent: {
    marginBottom: 0,
    whiteSpace: 'pre-wrap',
  },
  connectionStatus: {
    color: '#667085',
    fontSize: '13px',
  },
  placeholderText: {
    color: '#667085',
    fontSize: '14px',
  },

  messageForm: {
    display: 'flex',
    gap: '12px',
    marginTop: '12px',
  },

  messageInput: {
    flex: 1,
    minWidth: 0,
    padding: '12px',
    border: '1px solid #d0d5dd',
    borderRadius: '8px',
    fontSize: '15px',
  },

  sendButton: {
    padding: '12px 20px',
    border: 'none',
    borderRadius: '8px',
    background: '#315efb',
    color: '#ffffff',
    fontWeight: 'bold',
    cursor: 'pointer',
  },

  newConversationButton: {
    width: '100%',
    padding: '12px',
    background: '#315efb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
};

export default App;
