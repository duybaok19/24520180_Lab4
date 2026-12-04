import { Fragment, useState } from 'react';

import { useForumMessages } from './useForumMessages';
import InputField from '../form/InputField';

const CHANNELS = ['nasa', 'esports-tribunal', 'notNasa'];

function ForumChannels() {
  const [forum, setForum] = useState('nasa');

  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const {
    data,
    loading,
    error,
    postMessage,
    retry,
  } = useForumMessages(forum);

  function handleChange(name, value) {
    if (name === 'author') {
      setAuthor(value);
    }

    if (name === 'text') {
      setText(value);
    }
  }

  function handleBlur() {
    // InputField yêu cầu callback onBlur.
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSending(true);
    setSubmitError(null);

    try {
      await postMessage({ author, text });
      setText('');
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <main>
      <h1>Forum</h1>

      <nav aria-label="Forum channels">
        {CHANNELS.map((ch) => (
          <button
            key={ch}
            type="button"
            aria-pressed={forum === ch}
            onClick={() => {
              setForum(ch);
              setSubmitError(null);
            }}
          >
            {ch}
          </button>
        ))}
      </nav>

      {loading ? (
        <section
          aria-busy="true"
          aria-live="polite"
          className="forum-skeleton"
        >
          Đang tải tin nhắn...
        </section>
      ) : error ? (
        <section role="alert">
          <p>{error}</p>
          <button type="button" onClick={retry}>
            Thử lại
          </button>
        </section>
      ) : (
        <section aria-label="Forum messages">
          <dl>
            {data.map((msg) => (
              <Fragment key={msg.id}>
                <dt>
                  {msg.author}{' '}
                  <time dateTime={msg.timestamp}>
                    {new Date(msg.timestamp).toLocaleString('vi-VN')}
                  </time>
                </dt>
                <dd>{msg.text}</dd>
              </Fragment>
            ))}
          </dl>
        </section>
      )}

      <section aria-label="Send a message">
        <h2>Gửi tin nhắn</h2>

        <form onSubmit={handleSubmit}>
          <InputField
            label="Tên"
            name="author"
            type="text"
            value={author}
            error={undefined}
            onChange={handleChange}
            onBlur={handleBlur}
          />

          <InputField
            label="Nội dung"
            name="text"
            type="text"
            value={text}
            error={undefined}
            onChange={handleChange}
            onBlur={handleBlur}
          />

          <button type="submit" disabled={sending}>
            {sending ? 'Đang gửi...' : 'Gửi'}
          </button>
        </form>

        {submitError && (
          <p role="alert">{submitError}</p>
        )}
      </section>
    </main>
  );
}

export default ForumChannels;
