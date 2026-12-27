import { useEffect, useState } from 'react'
import { session } from './api/api'
import { Auth, Jobs, Matches, Dashboard } from './pages'

export default function App() {
  const [page, setPage] = useState(location.hash.slice(1))
  const [user, setUser] = useState(session)
  useEffect(() => { const f = () => { setPage(location.hash.slice(1)); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const admin = user?.role === 'ADMIN'
  const links = [['', 'Home'], ['jobs', admin ? 'Manage jobs' : 'Jobs'], ['about', 'About'],
    ...(!user ? [['login', 'Log in'], ['register', 'Register']] : admin ? [['dashboard', 'Dashboard']] : [['matches', 'My matches']])]
  function login(s) { localStorage.setItem('session', JSON.stringify(s)); setUser(s); location.hash = s.role === 'ADMIN' ? 'dashboard' : 'matches' }
  const home = <section className="hero"><h1>Find jobs that fit your resume</h1><p>Upload a PDF resume and see every opening ranked by how well your skills match.</p><a className="button" href={user ? (admin ? '#dashboard' : '#matches') : '#register'}>{user ? 'Continue' : 'Get started'}</a></section>
  const view = {
    jobs: <Jobs admin={admin} />,
    about: <><h1>About JobMatcher</h1><p>Each score is 70% shared skills and 30% similarity in meaning, so you can see why a job ranks where it does.</p></>,
    login: !user && <Auth key="l" onLogin={login} />,
    register: !user && <Auth key="r" register onLogin={login} />,
    matches: user && !admin && <Matches />,
    dashboard: admin && <Dashboard />,
  }[page] || home
  return <>
    <header><a className="brand" href="#">JobMatcher</a><nav>
      {links.map(([id, name]) => <a key={id} href={'#' + id} aria-current={page === id ? 'page' : undefined}>{name}</a>)}
      {user && <button onClick={() => { localStorage.removeItem('session'); setUser(null); location.hash = '' }}>Log out</button>}
    </nav></header>
    <main>{view}</main>
  </>
}
