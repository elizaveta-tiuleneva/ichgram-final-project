import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Avatar from "../../components/Avatar/Avatar.jsx";

import { useAuth } from "../../hooks/useAuth.js";
import { getAccounts } from "../../utils/accountStorage.js";

import {
  createMessageId,
  createMessageSocket,
  getConversation,
  getConversations,
} from "../../services/message.service.js";

import styles from "./Messages.module.scss";

function mergeMessages(previous, incoming) {
  const byId = new Map(
    [...previous, ...incoming].map(
      (item) => [item._id, item]
    )
  );

  return [...byId.values()].sort(
    (a, b) => a._id.localeCompare(b._id)
  );
}

function formatDate(value) {
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatRelativeTime(value) {
  const minutes = Math.max(
    0,
    Math.floor(
      (Date.now() - new Date(value).getTime()) /
        60000
    )
  );

  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes} m`;

  if (minutes < 1440) {
    return `${Math.floor(minutes / 60)} h`;
  }

  if (minutes < 10080) {
    return `${Math.floor(minutes / 1440)} d`;
  }

  return `${Math.floor(minutes / 10080)} wk`;
}

function Inbox({
  user,
  currentUserId,
  peerId,
}) {
  const [token] = useState(
    () =>
      getAccounts().find(
        (account) =>
          account.id === currentUserId
      )?.token || ""
  );

  const [conversations, setConversations] =
    useState([]);

  const [peer, setPeer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");

  const [listLoading, setListLoading] =
    useState(true);

  const [chatLoading, setChatLoading] =
    useState(Boolean(peerId));

  const [listError, setListError] =
    useState("");

  const [chatError, setChatError] =
    useState("");

  const [sendError, setSendError] =
    useState("");

  const [connected, setConnected] =
    useState(false);

  const [sending, setSending] =
    useState(false);

  const [loadingEarlier, setLoadingEarlier] =
    useState(false);

  const [hasMore, setHasMore] =
    useState(false);

  const [reload, setReload] =
    useState(0);

  const socketRef = useRef(null);
  const retryRef = useRef(null);
  const scrollRef = useRef(null);

  const lastMessageId = messages.at(-1)?._id;

  useEffect(() => {
    let active = true;

    let listController;
    let chatController;

    const socket = createMessageSocket(token);

    socketRef.current = socket;

    async function loadList() {
      listController?.abort();

      const controller = new AbortController();

      listController = controller;

      try {
        const data = await getConversations(
          token,
          controller.signal
        );

        if (
          active &&
          !controller.signal.aborted
        ) {
          setConversations(data);
          setListError("");
        }
      } catch (error) {
        if (
          active &&
          !controller.signal.aborted
        ) {
          setListError(
            error.response?.data?.message ||
              "Unable to load conversations."
          );
        }
      } finally {
        if (
          active &&
          !controller.signal.aborted
        ) {
          setListLoading(false);
        }
      }
    }

    async function loadChat() {
      if (!peerId) return;

      chatController?.abort();

      const controller = new AbortController();

      chatController = controller;

      try {
        const data = await getConversation(
          peerId,
          token,
          controller.signal
        );

        if (
          active &&
          !controller.signal.aborted
        ) {
          setPeer(data.peer);

          setMessages((previous) =>
            mergeMessages(
              previous.filter(
                (item) =>
                  !data.messages.length ||
                  item._id >=
                    data.messages[0]._id
              ),
              data.messages
            )
          );

          setHasMore(data.hasMore);

          setChatError("");
        }
      } catch (error) {
        if (
          active &&
          !controller.signal.aborted
        ) {
          setChatError(
            error.response?.data?.message ||
              "Unable to load conversation."
          );
        }
      } finally {
        if (
          active &&
          !controller.signal.aborted
        ) {
          setChatLoading(false);
        }
      }
    }

    function onMessage(message) {
      const belongsToChat =
        (
          message.sender === currentUserId &&
          message.recipient === peerId
        ) ||
        (
          message.recipient === currentUserId &&
          message.sender === peerId
        );

      if (belongsToChat) {
        setMessages((previous) =>
          mergeMessages(previous, [message])
        );
      }

      loadList();
    }

    socket.on("message:new", onMessage);

    socket.on("connect", () => {
      setConnected(true);
      setSendError("");

      loadList();
      loadChat();
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("connect_error", () => {
      setConnected(false);
    });

    loadList();
    loadChat();

    socket.connect();

    return () => {
      active = false;

      listController?.abort();
      chatController?.abort();

      socketRef.current = null;

      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [
    token,
    currentUserId,
    peerId,
    reload,
  ]);

  useEffect(() => {
    const node = scrollRef.current;

    if (node && lastMessageId) {
      node.scrollTop = node.scrollHeight;
    }
  }, [lastMessageId]);

  async function loadEarlier() {
    if (
      loadingEarlier ||
      !messages.length
    ) {
      return;
    }

    setLoadingEarlier(true);

    const socket = socketRef.current;

    try {
      const data = await getConversation(
        peerId,
        token,
        undefined,
        messages[0]._id
      );

      if (socketRef.current !== socket) {
        return;
      }

      setMessages((previous) =>
        mergeMessages(
          previous,
          data.messages
        )
      );

      setHasMore(data.hasMore);
    } catch (error) {
      if (socketRef.current === socket) {
        setSendError(
          error.response?.data?.message ||
            "Unable to load earlier messages."
        );
      }
    } finally {
      if (socketRef.current === socket) {
        setLoadingEarlier(false);
      }
    }
  }

  function handleSend(event) {
    event.preventDefault();

    const text = draft.trim();

    const socket = socketRef.current;

    if (
      !text ||
      !peer ||
      !socket?.connected ||
      sending ||
      loadingEarlier
    ) {
      return;
    }

    const clientId =
      retryRef.current?.text === text
        ? retryRef.current.clientId
        : createMessageId();

    retryRef.current = {
      text,
      clientId,
    };

    setSending(true);
    setSendError("");

    socket.timeout(10000).emit(
      "message:send",

      {
        recipientId: peerId,
        text,
        clientId,
      },

      (error, result) => {
        if (socketRef.current !== socket) {
          return;
        }

        setSending(false);

        if (error || !result?.ok) {
          setSendError(
            result?.message ||
              "Delivery not confirmed. Try again."
          );

          return;
        }

        setMessages((previous) =>
          mergeMessages(
            previous,
            [result.data]
          )
        );

        setDraft("");

        retryRef.current = null;
      }
    );
  }

  function retryLoading() {
    setConnected(false);
    setSending(false);
    setLoadingEarlier(false);

    setReload((value) => value + 1);
  }

  return (
    <section
      className={`${styles.page} ${
        peerId ? styles.chatOpen : ""
      }`}
    >
      <aside
        className={styles.inbox}
        aria-label="Conversations"
      >
        <h1 className={styles.account}>
          {user.username}
        </h1>

        {listLoading && (
          <p className={styles.status}>
            Loading conversations...
          </p>
        )}

        {listError && (
          <p
            className={styles.status}
            role="alert"
          >
            {listError}{" "}

            <button
              type="button"
              onClick={retryLoading}
            >
              Try again
            </button>
          </p>
        )}

        {!listLoading &&
          !listError &&
          !conversations.length && (
            <p className={styles.status}>
              No conversations yet. Find someone
              in Search to start a chat.
            </p>
          )}

        {conversations.map(
          ({ peer: person, lastMessage }) => (
            <Link
              key={person._id}
              to={`/messages/${person._id}`}
              className={`${styles.conversation} ${
                person._id === peerId
                  ? styles.selected
                  : ""
              }`}
            >
              <Avatar
                src={person.avatar}
                alt=""
                size={56}
              />

              <div className={styles.conversationText}>
                <strong>
                  {person.username}
                </strong>

                <p>
                  {lastMessage.sender === currentUserId
                    ? "You sent a message."
                    : `${person.username} sent a message.`}

                  {" · "}

                  {formatRelativeTime(
                    lastMessage.createdAt
                  )}
                </p>
              </div>
            </Link>
          )
        )}
      </aside>

      <section
        className={styles.chat}
        aria-label="Messages"
      >
        {!peerId ? (
          <div className={styles.empty}>
            <h2>Your messages</h2>

            <p>
              Select a conversation or find a user
              in Search to send a message.
            </p>
          </div>
        ) : chatLoading ? (
          <p className={styles.status}>
            Loading messages...
          </p>
        ) : chatError || !peer ? (
          <div className={styles.empty}>
            <p role="alert">
              {chatError || "User not found."}
            </p>

            <button
              type="button"
              onClick={retryLoading}
            >
              Try again
            </button>

            <Link to="/messages">
              Back to messages
            </Link>
          </div>
        ) : (
          <>
            <header className={styles.header}>
              <Link
                className={styles.back}
                to="/messages"
                aria-label="Back to conversations"
              >
                ←
              </Link>

              <Link
                to={`/profile/${peer._id}`}
                className={styles.headerProfile}
              >
                <Avatar
                  src={peer.avatar}
                  alt=""
                  size={44}
                />

                <strong>
                  {peer.username}
                </strong>
              </Link>
            </header>

            <div
              className={styles.history}
              ref={scrollRef}
            >
              <div className={styles.profile}>
                <Link
                  to={`/profile/${peer._id}`}
                  aria-label={`Open ${peer.username}'s profile`}
                >
                  <Avatar
                    src={peer.avatar}
                    alt=""
                    size={96}
                  />
                </Link>

                <Link
                  className={styles.name}
                  to={`/profile/${peer._id}`}
                >
                  {peer.username}
                </Link>

                <p>
                  {peer.username} · ICHgram
                </p>

                <Link
                  to={`/profile/${peer._id}`}
                  className={styles.viewProfile}
                >
                  View profile
                </Link>
              </div>

              {hasMore && (
                <button
                  type="button"
                  className={styles.earlier}
                  disabled={loadingEarlier}
                  onClick={loadEarlier}
                >
                  {loadingEarlier
                    ? "Loading..."
                    : "Load earlier messages"}
                </button>
              )}

              {messages.length > 0 && (
                <time
                  className={styles.date}
                  dateTime={messages[0].createdAt}
                >
                  {formatDate(
                    messages[0].createdAt
                  )}
                </time>
              )}

              <div
                className={styles.messageList}
                role="log"
                aria-label="Conversation history"
              >
                {messages.map((message) => {
                  const own =
                    message.sender === currentUserId;

                  const person =
                    own ? user : peer;

                  return (
                    <div
                      key={message._id}
                      className={`${styles.message} ${
                        own ? styles.own : ""
                      }`}
                    >
                      <Link
                        to={`/profile/${message.sender}`}
                        aria-label={`Open ${person.username}'s profile`}
                      >
                        <Avatar
                          src={person.avatar}
                          alt=""
                          size={28}
                        />
                      </Link>

                      <p
                        className={styles.bubble}
                        title={formatDate(
                          message.createdAt
                        )}
                      >
                        {message.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {!connected && (
              <p
                className={styles.connection}
                role="status"
              >
                Connecting to messages...{" "}

                <button
                  type="button"
                  onClick={retryLoading}
                >
                  Reconnect
                </button>
              </p>
            )}

            {sendError && (
              <p
                className={styles.error}
                role="alert"
              >
                {sendError}
              </p>
            )}

            <form
              className={styles.composer}
              onSubmit={handleSend}
            >
              <input
                type="text"
                placeholder="Write message"
                aria-label="Write message"
                value={draft}
                maxLength={2000}
                disabled={sending}
                onChange={(event) => {
                  setDraft(event.target.value);

                  retryRef.current = null;

                  setSendError("");
                }}
              />

              {draft.trim() && (
                <button
                  type="submit"
                  disabled={
                    !connected ||
                    sending ||
                    loadingEarlier
                  }
                >
                  {sending
                    ? "Sending..."
                    : "Send"}
                </button>
              )}
            </form>
          </>
        )}
      </section>
    </section>
  );
}

function Messages() {
  const { user } = useAuth();

  const { userId } = useParams();

  const currentUserId = String(
    user?._id || user?.id || ""
  );

  if (!currentUserId) return null;

  return (
    <Inbox
      key={`${currentUserId}:${userId || ""}`}
      user={user}
      currentUserId={currentUserId}
      peerId={userId || ""}
    />
  );
}

export default Messages;