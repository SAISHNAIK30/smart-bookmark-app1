'use client'

import { useEffect, useState, CSSProperties } from 'react'
import { supabase } from './lib/supabaseClient'

type Bookmark = {
  id: string
  title: string
  url: string
}

export default function Page() {
  const [user, setUser] = useState<any>(null)
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])

  // Authentication
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  // Load bookmarks
  useEffect(() => {
    if (!user) return
    fetchBookmarks()
  }, [user])

  const fetchBookmarks = async () => {
    const { data, error } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (error) console.log('Fetch error:', error.message)
    else setBookmarks(data ?? [])
  }

  const addBookmark = async () => {
    if (!title || !url) return alert('Title and URL required')
    const { data, error } = await supabase
      .from('bookmarks')
      .insert({ title, url, user_id: user.id })
      .select()
    if (error) return alert('Failed: ' + error.message)
    setTitle(''); setUrl('')
    setBookmarks(prev => [...data, ...prev])
  }

  const deleteBookmark = async (id: string) => {
    const { error } = await supabase.from('bookmarks').delete().eq('id', id)
    if (error) return alert('Failed: ' + error.message)
    setBookmarks(prev => prev.filter(b => b.id !== id))
  }

  // --- LOGIN PAGE ---
  if (!user) {
    return (
      <div
        style={{
          ...styles.wrapper,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
        }}
      >
        <h1 style={styles.topTitle}>Smart Bookmark App</h1>
        <div style={styles.card}>
          <button
            style={styles.saveBtn}
            onClick={() => supabase.auth.signInWithOAuth({ provider: 'google' })}
          >
            Sign in with Google
          </button>
        </div>
      </div>
    )
  }

  // --- LOGGED IN PAGE ---
  return (
    <div style={styles.wrapper}>
      {/* Animated background */}
      <div style={styles.background}>
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            style={{ ...styles.droplet, left: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 5}s` }}
          />
        ))}
      </div>

      {/* Top Title */}
      <h1 style={styles.topTitle}>Smart Bookmark App</h1>

      <div style={styles.card}>
        {/* Centered Welcome + Email */}
        <div style={styles.centerText}>
          <h2 style={styles.welcomeText}>Welcome 👋</h2>
          <p style={styles.emailText}>{user.email}</p>
        </div>

        <button style={styles.saveBtn} onClick={() => supabase.auth.signOut()}>Sign out</button>

        <hr />

        <h4>Add Bookmark</h4>
        <input style={styles.input} value={title} placeholder="Title" onChange={e => setTitle(e.target.value)} />
        <input style={styles.input} value={url} placeholder="URL" onChange={e => setUrl(e.target.value)} />
        <button style={styles.saveBtn} onClick={addBookmark}>Save</button>

        <hr />

        <h4>Your Bookmarks</h4>
        {bookmarks.length === 0 && <p>No bookmarks yet.</p>}
        {bookmarks.map(b => (
          <div key={b.id} style={styles.bookmark}>
            <div>
              <a href={b.url} target="_blank" style={styles.link}>{b.title}</a>
              <div style={{ fontSize: '14px', color: '#555' }}>{b.url}</div>
            </div>
            <button style={styles.deleteBtn} onClick={() => deleteBookmark(b.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  )
}

// Inline styles
const styles: { [key: string]: CSSProperties } = {
  wrapper: {
    position: 'relative',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #89f7fe, #66a6ff)',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
    overflow: 'hidden',
    color: 'black',
  },
  topTitle: {
    textAlign: 'center',
    fontSize: '32px',
    fontWeight: 'bold',
    marginBottom: '20px',
    zIndex: 2,
    color: 'black',
  },
  card: {
    position: 'relative',
    background: 'rgba(255,255,255,0.95)',
    padding: '25px',
    borderRadius: '12px',
    boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
    zIndex: 1,
    color: 'black',
    maxWidth: '600px',
    margin: '0 auto',
  },
  centerText: {
    textAlign: 'center',
    marginBottom: '20px',
  },
  welcomeText: {
    fontSize: '28px',
    margin: '0 0 10px 0',
  },
  emailText: {
    fontSize: '20px',
    margin: 0,
    wordBreak: 'break-word',
  },
  input: {
    display: 'block',
    width: '100%',
    padding: '10px',
    marginBottom: '10px',
    borderRadius: '6px',
    border: '1px solid #ccc',
    fontSize: '16px',
    color: 'black',
  },
  saveBtn: {
    padding: '10px 15px',
    border: 'none',
    borderRadius: '6px',
    backgroundColor: '#0070f3',
    color: 'white',
    cursor: 'pointer',
    fontSize: '16px',
    marginBottom: '10px',
  },
  deleteBtn: {
    padding: '5px 10px',
    border: 'none',
    borderRadius: '5px',
    backgroundColor: '#e00',
    color: 'white',
    cursor: 'pointer',
  },
  bookmark: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '10px 0',
    borderBottom: '1px solid #eee',
    alignItems: 'center',
    color: 'black',
  },
  link: {
    color: '#0070f3',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '16px',
  },
  background: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    top: 0,
    left: 0,
    overflow: 'hidden',
    zIndex: 0,
  },
  droplet: {
    position: 'absolute',
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    backgroundColor: 'rgba(255,255,255,0.6)',
    animation: 'fall 6s linear infinite',
  },
}

// Keyframes for droplet animation
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style')
  styleEl.innerHTML = `
  @keyframes fall {
    0% { transform: translateY(-10px); opacity: 0.5; }
    50% { opacity: 1; }
    100% { transform: translateY(110vh); opacity: 0; }
  }
  `
  document.head.appendChild(styleEl)
}
