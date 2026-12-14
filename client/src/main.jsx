import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { io } from 'socket.io-client';
import {
  Home,
  Compass,
  TrendingUp,
  Heart,
  Search,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Volume2,
  VolumeX,
  Plus,
  Share2,
  Music2,
  LogIn,
  LogOut,
  Menu,
  X,
  Headphones,
  MoreHorizontal,
  LayoutDashboard,
  User,
  Disc3,
  ListMusic,
  Globe,
  Lock,
  Trash2,
  Copy,
  ArrowLeft,
  Maximize2,
  Timer,
  Sparkles,
  Download,
  Edit3,
  Palette,
  FileText
} from 'lucide-react';
import './style.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const fallback = [
  { _id: 'demo-1', title: 'Midnight City', artist: 'M83', album: 'Hurry Up, We’re Dreaming', genre: 'Electronic', cover: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=600', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', plays: 9821 },
  { _id: 'demo-2', title: 'Golden Hour', artist: 'JVKE', album: 'this is what ____ feels like', genre: 'Pop', cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', plays: 8750 },
  { _id: 'demo-3', title: 'Weightless', artist: 'Marconi Union', album: 'Weightless', genre: 'Ambient', cover: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=600', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', plays: 7432 },
  { _id: 'demo-4', title: 'Electric Feel', artist: 'MGMT', album: 'Oracular Spectacular', genre: 'Indie', cover: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', plays: 6910 },
  { _id: 'demo-5', title: 'Ocean Drive', artist: 'Duke Dumont', album: 'EP1', genre: 'Electronic', cover: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', plays: 6210 },
  { _id: 'demo-6', title: 'Sunset Lover', artist: 'Petit Biscuit', album: 'Presence', genre: 'Chill', cover: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?w=600', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', plays: 5900 }
];

const SAMPLE_LYRICS = {
  'demo-1': 'Waiting in a car\nWaiting for a ride in the dark\nThe night city grows\nLook and see her eyes, they glow...',
  'demo-2': 'It was just two lovers\nSittin’ in the car, listening to Blonde\nFallin’ for each other\nPink and orange skies, feelin’ super childish...',
  'demo-3': '[Instrumental Ambient Track]\nDesigned with harmonic rhythms to slow heart rate and promote deep focus.',
  'demo-4': 'All along the Western front\nPeople line up to receive\nShe got the power in her hand\nTo shock you like you won’t believe...',
  'demo-5': 'We’re riding down the boulevard\nWe’re riding into the dark night, night\nWith half the tank and an empty heart\nPretending we’re in love...',
  'demo-6': '[Instrumental Chill Electronic]\nWarm vocal chops and acoustic guitar textures over a relaxed downtempo beat.'
};

const THEMES = {
  aurora: { label: 'Aurora & Crimson', accent: '#00b87a', soft: '#00d68f', dark: '#dff9ef' },
  crimson: { label: 'Crimson', accent: '#dc143c', soft: '#f43f5e', dark: '#fde8ed' },
  emerald: { label: 'Emerald', accent: '#059669', soft: '#10b981', dark: '#dcfce7' },
  ocean: { label: 'Ocean', accent: '#0284c7', soft: '#0ea5e9', dark: '#e0f2fe' }
};

async function api(path, opts = {}) {
  const token = localStorage.getItem('tb-token');
  const r = await fetch(API + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {})
    }
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(data.message || 'Request failed');
  return data;
}

function Aurora3DBackground({ playing, enabled }) {
  const canvasRef = useRef(null);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMove = (e) => {
      mouse.tx = (e.clientX / w - 0.5) * 2;
      mouse.ty = (e.clientY / h - 0.5) * 2;
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove);

    const particles = Array.from({ length: 85 }, (_, i) => ({
      x: (Math.random() - 0.5) * 1400,
      y: (Math.random() - 0.5) * 900,
      z: Math.random() * 900 + 50,
      r: Math.random() * 2.2 + 0.8,
      color: i % 3 === 0 ? 'rgba(220, 20, 60,' : i % 3 === 1 ? 'rgba(0, 175, 115,' : 'rgba(13, 148, 104,'
    }));

    let t = 0;
    const draw = () => {
      const isPlaying = playingRef.current;
      t += isPlaying ? 0.032 : 0.012;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;

      ctx.fillStyle = 'rgba(247, 246, 242, 0.42)';
      ctx.fillRect(0, 0, w, h);

      // Soft 3D aurora & crimson radial glows
      const gx1 = w * 0.25 + mouse.x * 60 + Math.sin(t * 0.6) * 40;
      const gy1 = h * 0.3 + mouse.y * 40 + Math.cos(t * 0.5) * 30;
      const g1 = ctx.createRadialGradient(gx1, gy1, 10, gx1, gy1, Math.max(w, h) * 0.45);
      g1.addColorStop(0, isPlaying ? 'rgba(0, 196, 130, 0.20)' : 'rgba(0, 196, 130, 0.12)');
      g1.addColorStop(1, 'rgba(247, 246, 242, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const gx2 = w * 0.78 - mouse.x * 60 + Math.cos(t * 0.5) * 40;
      const gy2 = h * 0.65 - mouse.y * 40 + Math.sin(t * 0.6) * 30;
      const g2 = ctx.createRadialGradient(gx2, gy2, 10, gx2, gy2, Math.max(w, h) * 0.42);
      g2.addColorStop(0, isPlaying ? 'rgba(220, 20, 60, 0.18)' : 'rgba(220, 20, 60, 0.10)');
      g2.addColorStop(1, 'rgba(247, 246, 242, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      // 3D perspective wave ribbons
      const waves = [
        { color: 'rgba(0, 184, 122, 0.32)', amp: isPlaying ? 52 : 24, freq: 0.0045, speed: 1.2, yOff: 0.52 },
        { color: 'rgba(220, 20, 60, 0.26)', amp: isPlaying ? 44 : 20, freq: 0.0055, speed: -0.9, yOff: 0.60 }
      ];
      waves.forEach((wv) => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 18) {
          const zWave = Math.sin(x * wv.freq + t * wv.speed) * 40;
          const scale = 420 / (420 + zWave);
          const y =
            h * wv.yOff +
            Math.sin(x * wv.freq + t * wv.speed) * wv.amp * scale +
            mouse.y * 35;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = wv.color;
        ctx.lineWidth = isPlaying ? 2 : 1.3;
        ctx.stroke();
      });

      // 3D starfield particles
      const speed = isPlaying ? 4.2 : 1.3;
      const fov = 380;
      for (const p of particles) {
        p.z -= speed;
        if (p.z <= 1) {
          p.z = 950;
          p.x = (Math.random() - 0.5) * 1400;
          p.y = (Math.random() - 0.5) * 900;
        }
        const scale = fov / (fov + p.z);
        const sx = w / 2 + (p.x - mouse.x * 160) * scale;
        const sy = h / 2 + (p.y - mouse.y * 120) * scale;
        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;
        const alpha = Math.min(0.85, (1 - p.z / 950) * 0.9);
        ctx.beginPath();
        ctx.arc(sx, sy, p.r * scale * (isPlaying ? 1.35 : 1), 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${alpha.toFixed(2)})`;
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <canvas ref={canvasRef} className="bg-3d-canvas" aria-hidden="true" />;
}

const onTiltMove = (e) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  const rx = (0.5 - y) * 10;
  const ry = (x - 0.5) * 10;
  el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
  el.style.setProperty('--mx', `${x * 100}%`);
  el.style.setProperty('--my', `${y * 100}%`);
};

const onTiltLeave = (e) => {
  e.currentTarget.style.transform = '';
};

function App() {
  const [songs, setSongs] = useState(fallback);
  const [trending, setTrending] = useState(fallback);
  const [query, setQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('All');
  const [sortBy, setSortBy] = useState('plays');
  const [page, setPage] = useState('Home');

  const [current, setCurrent] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [matchVibe, setMatchVibe] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [sleepSeconds, setSleepSeconds] = useState(0);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [prevVolume, setPrevVolume] = useState(0.75);

  const [recentlyPlayed, setRecentlyPlayed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tb-recent') || '[]');
    } catch {
      return [];
    }
  });

  const [theme, setTheme] = useState(() => localStorage.getItem('tb-theme') || 'aurora');
  const [bg3d, setBg3d] = useState(true);
  const [songNotes, setSongNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tb-notes') || '{}');
    } catch {
      return {};
    }
  });

  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [profileName, setProfileName] = useState('');

  const [favorites, setFavorites] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [playlistName, setPlaylistName] = useState('');
  const [playlistDesc, setPlaylistDesc] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [detailSong, setDetailSong] = useState(null);

  const [sharedInput, setSharedInput] = useState('');
  const [sharedPlaylist, setSharedPlaylist] = useState(null);
  const [sharedError, setSharedError] = useState('');
  const [sharedLoading, setSharedLoading] = useState(false);

  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState('');
  const audio = useRef(null);

  const notify = (t) => {
    setToast(t);
    setTimeout(() => setToast(''), 2600);
  };

  // Apply custom accent theme
  useEffect(() => {
    const t = THEMES[theme] || THEMES.aurora;
    document.documentElement.style.setProperty('--purple', t.accent);
    document.documentElement.style.setProperty('--purple-soft', t.soft);
    document.documentElement.style.setProperty('--accent-dark', t.dark);
    localStorage.setItem('tb-theme', theme);
  }, [theme]);

  // Persist recently played
  useEffect(() => {
    localStorage.setItem('tb-recent', JSON.stringify(recentlyPlayed));
  }, [recentlyPlayed]);

  // Persist custom song notes
  useEffect(() => {
    localStorage.setItem('tb-notes', JSON.stringify(songNotes));
  }, [songNotes]);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepSeconds <= 0) return;
    const id = setInterval(() => {
      setSleepSeconds((s) => {
        if (s <= 1) {
          setPlaying(false);
          notify('Sleep timer ended — playback paused');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [sleepSeconds > 0]);

  const loadSharedPlaylist = async (ref) => {
    const clean = ref.trim();
    if (!clean) return;
    let target = clean;
    if (clean.includes('shared=')) {
      try {
        const u = new URL(clean, location.origin);
        target = u.searchParams.get('shared') || clean;
      } catch {
        target = clean.split('shared=')[1]?.split('&')[0] || clean;
      }
    }
    const [userId, index] = target.split(':');
    if (!userId || index === undefined) {
      setSharedError('Invalid shared playlist link or code. Expected format: userId:index');
      return;
    }
    setSharedLoading(true);
    setSharedError('');
    try {
      const data = await api(`/shared/${encodeURIComponent(userId)}/${encodeURIComponent(index)}`);
      setSharedPlaylist({ ...data, ref: `${userId}:${index}` });
      setSharedInput(`${userId}:${index}`);
    } catch (e) {
      setSharedPlaylist(null);
      setSharedError(e.message || 'Shared playlist not found or is private.');
    } finally {
      setSharedLoading(false);
    }
  };

  useEffect(() => {
    api('/songs').then((list) => {
      setSongs(list);
      const params = new URLSearchParams(location.search);
      const songParam = params.get('song');
      if (songParam) {
        const found = list.find((s) => s._id === songParam);
        if (found) {
          setCurrent(found);
          setPage('Player');
        }
      }
    }).catch(() => {});

    api('/songs/trending').then(setTrending).catch(() => {});

    if (localStorage.getItem('tb-token')) {
      api('/me')
        .then((u) => {
          setUser(u);
          setProfileName(u.name || '');
          setFavorites(u.favorites || []);
          setPlaylists(u.playlists || []);
        })
        .catch(() => localStorage.removeItem('tb-token'));
    }

    const params = new URLSearchParams(location.search);
    const sharedParam = params.get('shared');
    const pageParam = params.get('page');
    if (sharedParam) {
      setPage('Shared');
      loadSharedPlaylist(sharedParam);
    } else if (pageParam) {
      setPage(pageParam);
    }

    const socket = io(API.replace('/api', ''));
    socket.on('trending:update', setTrending);
    return () => socket.disconnect();
  }, []);

  useEffect(() => {
    if (!audio.current) return;
    audio.current.volume = volume;
    audio.current.playbackRate = playbackRate;
    if (current?.audioUrl) {
      audio.current.src = current.audioUrl;
      if (playing) audio.current.play().catch(() => setPlaying(false));
    }
  }, [current]);

  useEffect(() => {
    if (audio.current) {
      audio.current.volume = volume;
      audio.current.playbackRate = playbackRate;
      if (playing) audio.current.play().catch(() => setPlaying(false));
      else audio.current.pause();
    }
  }, [playing, volume, playbackRate]);

  // Global keyboard shortcuts & Ctrl+K / Cmd+K
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
        setCmdQuery('');
        return;
      }
      if (e.key === 'Escape') {
        setCmdOpen(false);
        setDetailSong(null);
        setRenameTarget(null);
        return;
      }
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (current) setPlaying((p) => !p);
        else play(songs[0]);
      } else if (e.key.toLowerCase() === 'n') {
        playNext();
      } else if (e.key.toLowerCase() === 'p') {
        playPrev();
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const genres = useMemo(() => ['All', ...Array.from(new Set(songs.map((s) => s.genre).filter(Boolean)))], [songs]);

  const filtered = useMemo(() => {
    const base = songs.filter((s) => {
      const matchesQuery = [s.title, s.artist, s.album, s.genre].join(' ').toLowerCase().includes(query.toLowerCase());
      const matchesGenre = genreFilter === 'All' || s.genre === genreFilter;
      return matchesQuery && matchesGenre;
    });
    return [...base].sort((a, b) => {
      if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
      if (sortBy === 'artist') return (a.artist || '').localeCompare(b.artist || '');
      if (sortBy === 'genre') return (a.genre || '').localeCompare(b.genre || '');
      return (b.plays || 0) - (a.plays || 0);
    });
  }, [songs, query, genreFilter, sortBy]);

  const navigate = (nextPage) => {
    setPage(nextPage);
    setMobileNav(false);
  };

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setError('');
    navigate('Auth');
  };

  const play = (song) => {
    if (!song) return;
    setCurrent(song);
    setPlaying(true);
    setRecentlyPlayed((prev) => [song, ...prev.filter((s) => s._id !== song._id)].slice(0, 6));
    api(`/songs/${song._id}/play`, { method: 'POST' }).catch(() => {});
  };

  const playNext = () => {
    if (!songs.length) return;
    if (repeat && current) {
      if (audio.current) audio.current.currentTime = 0;
      setProgress(0);
      setPlaying(true);
      audio.current?.play().catch(() => {});
      return;
    }
    if (matchVibe && current) {
      const sameGenre = songs.filter((s) => s.genre === current.genre && s._id !== current._id);
      if (sameGenre.length) {
        const nextVibe = sameGenre[Math.floor(Math.random() * sameGenre.length)];
        play(nextVibe);
        return;
      }
    }
    if (shuffle && songs.length > 1) {
      const candidates = songs.filter((s) => s._id !== current?._id);
      play(candidates[Math.floor(Math.random() * candidates.length)]);
      return;
    }
    const i = songs.findIndex((s) => s._id === current?._id);
    play(songs[(i + 1) % songs.length]);
  };

  const playPrev = () => {
    if (!songs.length) return;
    const i = songs.findIndex((s) => s._id === current?._id);
    play(songs[(i - 1 + songs.length) % songs.length]);
  };

  const toggleMute = () => {
    if (volume > 0) {
      setPrevVolume(volume);
      setVolume(0);
    } else {
      setVolume(prevVolume || 0.75);
    }
  };

  const toggleFavorite = async (song) => {
    if (!user) {
      openAuth('login');
      return;
    }
    try {
      const d = await api(`/me/favorites/${song._id}`, { method: 'POST' });
      setFavorites(d.favorites);
    } catch (e) {
      notify(e.message);
    }
  };

  const authenticate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const d = await api(`/auth/${authMode}`, { method: 'POST', body: JSON.stringify(authForm) });
      localStorage.setItem('tb-token', d.token);
      setUser(d.user);
      setProfileName(d.user.name || '');
      setFavorites(d.user.favorites || []);
      setPlaylists(d.user.playlists || []);
      setAuthForm({ name: '', email: '', password: '' });
      navigate('Dashboard');
      notify(`Welcome${d.user.name ? ', ' + d.user.name : ''}!`);
    } catch (e) {
      setError(e.message);
    }
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    try {
      const updated = await api('/me', { method: 'PATCH', body: JSON.stringify({ name: profileName }) });
      setUser(updated);
      notify('Profile updated');
    } catch (e) {
      notify(e.message);
    }
  };

  const signOut = () => {
    localStorage.removeItem('tb-token');
    setUser(null);
    setFavorites([]);
    setPlaylists([]);
    navigate('Home');
    notify('Signed out');
  };

  const createPlaylist = async () => {
    if (!user) {
      setShowCreate(false);
      openAuth('login');
      return;
    }
    if (!playlistName.trim()) {
      notify('Enter a playlist name');
      return;
    }
    try {
      const d = await api('/me/playlists', { method: 'POST', body: JSON.stringify({ name: playlistName, description: playlistDesc }) });
      setPlaylists(d.playlists);
      setPlaylistName('');
      setPlaylistDesc('');
      setShowCreate(false);
      notify('Playlist created');
    } catch (e) {
      notify(e.message);
    }
  };

  const renamePlaylist = async (e) => {
    e.preventDefault();
    if (renameTarget === null || !renameValue.trim()) return;
    try {
      const d = await api(`/me/playlists/${renameTarget}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: renameValue.trim() })
      });
      setPlaylists(d.playlists);
      setRenameTarget(null);
      setRenameValue('');
      notify('Playlist renamed');
    } catch (err) {
      notify(err.message);
    }
  };

  const deletePlaylist = async (index) => {
    try {
      const d = await api(`/me/playlists/${index}`, { method: 'DELETE' });
      setPlaylists(d.playlists);
      if (page === `playlist:${index}`) navigate('Playlists');
      notify('Playlist deleted');
    } catch (err) {
      notify(err.message);
    }
  };

  const exportPlaylist = (playlist) => {
    const resolved = playlist.songs.map((id) => songs.find((s) => s._id === id)).filter(Boolean);
    const payload = {
      name: playlist.name,
      description: playlist.description || '',
      exportedAt: new Date().toISOString(),
      tracks: resolved.map((s) => ({ title: s.title, artist: s.artist, album: s.album, genre: s.genre }))
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${playlist.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'playlist'}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    notify('Playlist exported as JSON');
  };

  const togglePlaylistPublic = async (index) => {
    const target = playlists[index];
    if (!target) return;
    try {
      const d = await api(`/me/playlists/${index}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublic: !target.isPublic })
      });
      setPlaylists(d.playlists);
      notify(!target.isPublic ? 'Playlist is now public' : 'Playlist is now private');
    } catch (e) {
      notify(e.message);
    }
  };

  const addToPlaylist = async (index, song) => {
    try {
      const d = await api(`/me/playlists/${index}/songs/${song._id}`, { method: 'POST' });
      setPlaylists(d.playlists);
      notify('Added to playlist');
    } catch (e) {
      notify(e.message);
    }
  };

  const removeFromPlaylist = async (index, songId) => {
    try {
      const d = await api(`/me/playlists/${index}/songs/${songId}`, { method: 'DELETE' });
      setPlaylists(d.playlists);
      notify('Removed from playlist');
    } catch (e) {
      notify(e.message);
    }
  };

  const shareSong = (song) => {
    const url = `${location.origin}/?song=${encodeURIComponent(song._id)}`;
    navigator.clipboard?.writeText(url);
    notify('Song link copied');
  };

  const sharePlaylistLink = (index) => {
    if (!user) return;
    const url = `${location.origin}/?shared=${encodeURIComponent(`${user.id}:${index}`)}`;
    navigator.clipboard?.writeText(url);
    notify('Shared playlist link copied');
  };

  const nav = [
    ['Home', Home],
    ['Dashboard', LayoutDashboard],
    ['Discover', Compass],
    ['Trending', TrendingUp],
    ['Player', Disc3],
    ['Playlists', ListMusic],
    ['Liked Songs', Heart],
    ['Shared', Share2],
    ['Profile', User]
  ];

  const activePlaylistIndex = page.startsWith('playlist:') ? Number(page.split(':')[1]) : -1;
  const activePlaylist = activePlaylistIndex >= 0 ? playlists[activePlaylistIndex] : null;
  const activePlaylistSongs = activePlaylist
    ? activePlaylist.songs.map((id) => songs.find((s) => s._id === id)).filter(Boolean)
    : [];

  const likedSongs = songs.filter((s) => favorites.includes(s._id));
  const list = page === 'Trending' ? trending : page === 'Liked Songs' ? likedSongs : filtered;

  const fmt = (n) => {
    if (!Number.isFinite(n)) return '0:00';
    return `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  };

  const renderTrackRow = (s, i, extraAction = null) => (
    <div className={`track-row ${current?._id === s._id ? 'selected' : ''}`} key={s._id}>
      <span className="track-number">{String(i + 1).padStart(2, '0')}</span>
      <button className="cover-wrap" onClick={() => play(s)}>
        <img src={s.cover} alt="" />
        <span><Play size={15} fill="currentColor" /></span>
      </button>
      <div className="track-info">
        <b>{s.title}</b>
        <small>{s.artist}</small>
      </div>
      <span className="track-album">{s.album}</span>
      <span className="track-genre">{s.genre}</span>
      <span className="track-plays">{(s.plays || 0).toLocaleString()} plays</span>
      <div className="track-actions">
        <button className="icon-btn" onClick={() => setDetailSong(s)} title="Lyrics & Info">
          <FileText size={15} />
        </button>
        <button
          className={`icon-btn ${favorites.includes(s._id) ? 'liked' : ''}`}
          onClick={() => toggleFavorite(s)}
          title="Like"
        >
          <Heart size={17} fill={favorites.includes(s._id) ? 'currentColor' : 'none'} />
        </button>
        <button className="icon-btn" onClick={() => shareSong(s)} title="Share">
          <Share2 size={16} />
        </button>
        {extraAction || (
          <div className="more-wrap">
            <button
              className="icon-btn"
              onClick={(e) => {
                e.currentTarget.nextSibling.classList.toggle('show');
              }}
            >
              <MoreHorizontal size={18} />
            </button>
            <div className="more-menu">
              {playlists.map((p, j) => (
                <button key={j} onClick={() => addToPlaylist(j, s)}>
                  Add to {p.name}
                </button>
              ))}
              {!playlists.length && <button onClick={() => setShowCreate(true)}>Create a playlist</button>}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const pageHeading = () => {
    if (page === 'Home') return ['YOUR SOUNDTRACK STARTS HERE', 'Feel the music.', 'A little rhythm can change your whole day.'];
    if (page === 'Dashboard') return ['OVERVIEW & STATS', 'Your music dashboard.', 'Track your library, recent listens, and quick actions.'];
    if (page === 'Trending') return ['UPDATED IN REAL TIME', 'What’s hot right now.', 'Live play counts powered by TuneBox listeners.'];
    if (page === 'Liked Songs') return ['YOUR COLLECTION', 'Your favourite tracks.', 'Every song you have hearted in one place.'];
    if (page === 'Playlists') return ['CURATED BY YOU', 'My playlists.', 'Organize, publish, rename, export, and share your mixes.'];
    if (page === 'Player') return ['NOW PLAYING', current ? current.title : 'Music Player', current ? `${current.artist} · ${current.album}` : 'Select any track to start listening.'];
    if (page === 'Shared') return ['COMMUNITY MIXES', 'Shared playlist.', 'Listen to public playlists shared via TuneBox links.'];
    if (page === 'Profile') return ['ACCOUNT', 'User profile.', 'Manage your listener identity, theme, and library stats.'];
    if (page === 'Auth') return ['TUNEBOX ACCOUNT', authMode === 'login' ? 'Sign in to TuneBox.' : 'Create your account.', 'Sync your playlists, liked songs, and shared mixes.'];
    if (page.startsWith('playlist:')) return ['PLAYLIST', activePlaylist?.name || 'Playlist', activePlaylist?.description || `${activePlaylistSongs.length} track(s)`];
    return ['SEARCH & EXPLORE', 'Find your next favourite.', 'Search by title, artist, album, filter by genre, or sort.'];
  };

  const [eyebrow, title, subtitle] = pageHeading();

  const cmdMatches = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    const matchedPages = nav
      .map(([label]) => label)
      .filter((label) => !q || label.toLowerCase().includes(q));
    const matchedSongs = songs
      .filter((s) => !q || [s.title, s.artist, s.genre].join(' ').toLowerCase().includes(q))
      .slice(0, 5);
    return { matchedPages, matchedSongs };
  }, [cmdQuery, songs]);

  return (
    <div className="app-shell">
      <Aurora3DBackground playing={playing} enabled={bg3d} />
      <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-icon"><Headphones size={21} /></span>
          <span>tune<span className="accent">box</span></span>
          <button className="mobile-close" onClick={() => setMobileNav(false)}><X /></button>
        </div>

        <div className="nav-label">MENU</div>
        {nav.map(([label, Icon]) => (
          <button
            key={label}
            className={`nav-item ${page === label ? 'active' : ''}`}
            onClick={() => navigate(label)}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}

        <div className="side-divider" />
        <div className="library-head">
          <span className="nav-label">YOUR PLAYLISTS</span>
          <button className="icon-btn" onClick={() => setShowCreate(true)} title="Create playlist">
            <Plus size={17} />
          </button>
        </div>
        {playlists.map((p, i) => (
          <button
            className={`playlist-link ${page === `playlist:${i}` ? 'active' : ''}`}
            key={i}
            onClick={() => navigate(`playlist:${i}`)}
          >
            <span className="playlist-dot" />
            {p.name}
          </button>
        ))}
        {!playlists.length && <p className="side-hint">Your playlists will appear here.</p>}

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">♫</div>
            <b>Music sounds better together.</b>
            <p>Create playlists and share your discoveries.</p>
            <button onClick={() => (user ? setShowCreate(true) : openAuth('register'))}>
              {user ? 'New playlist' : 'Get started'}
            </button>
          </div>
          <div className="profile-row">
            <button className="profile-trigger" onClick={() => (user ? navigate('Profile') : openAuth('login'))}>
              <div className="avatar">{user?.name?.[0]?.toUpperCase() || 'G'}</div>
              <div className="profile-text">
                <b>{user?.name || 'Guest listener'}</b>
                <small>{user ? 'View profile' : 'Sign in / Register'}</small>
              </div>
            </button>
            {user ? (
              <button className="icon-btn" onClick={signOut} title="Sign out"><LogOut size={16} /></button>
            ) : (
              <button className="icon-btn" onClick={() => openAuth('login')} title="Sign in"><LogIn size={16} /></button>
            )}
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-btn" onClick={() => setMobileNav(true)}><Menu /></button>
          <div className="search-wrap">
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (page !== 'Discover') setPage('Discover');
              }}
              placeholder="Search songs, artists, albums..."
            />
            <button
              type="button"
              className="kbd-btn"
              onClick={() => { setCmdOpen(true); setCmdQuery(''); }}
              title="Open Command Palette (Ctrl+K)"
            >
              ⌘ K
            </button>
          </div>
          <div className="top-actions">
            <button
              type="button"
              className={`chip bg-toggle ${bg3d ? 'active' : ''}`}
              onClick={() => setBg3d((v) => !v)}
              title="Toggle 3D interactive background"
            >
              3D {bg3d ? 'ON' : 'OFF'}
            </button>
            {sleepSeconds > 0 && (
              <span className="sleep-pill" title="Sleep timer active">
                <Timer size={12} /> {fmt(sleepSeconds)}
              </span>
            )}
            <span className="live-dot" />
            <span className="live-label">LIVE UPDATES</span>
            {!user && (
              <button className="text-btn" onClick={() => openAuth('login')}>Sign in</button>
            )}
            <button
              className="avatar top-avatar"
              onClick={() => (user ? navigate('Profile') : openAuth('login'))}
              title={user ? 'Open profile' : 'Sign in'}
            >
              {user?.name?.[0]?.toUpperCase() || 'G'}
            </button>
          </div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> {eyebrow}</div>
              <h1>{title}</h1>
              <p className="subhead">{subtitle}</p>
            </div>
            <div className="welcome-art">
              <div className="art-ring ring-one" />
              <div className="art-ring ring-two" />
              <div className="art-disc"><div className="disc-center"><Music2 size={27} /></div></div>
              <span className="music-note note-one">♪</span>
              <span className="music-note note-two">♫</span>
            </div>
          </section>

          {/* HOME PAGE */}
          {page === 'Home' && (
            <>
              <section className="hero tilt-card" onMouseMove={onTiltMove} onMouseLeave={onTiltLeave}>
                <div className="hero-copy">
                  <span className="pill"><span /> EDITOR’S PICK</span>
                  <h2>Let the good<br />vibes <em>find you.</em></h2>
                  <p>Discover sounds that move you. Your next favourite track is one click away.</p>
                  <button className="primary-btn" onClick={() => play(songs[0])}>
                    <Play size={16} fill="currentColor" /> Play something good
                  </button>
                </div>
                <div className="hero-visual">
                  <div className="hero-glow" />
                  <img src={songs[1]?.cover} alt="Album artwork" />
                  <div className="floating-tag">
                    <span className={`equalizer ${playing ? 'playing' : ''}`}><i /><i /><i /><i /></span>
                    <span><b>Now playing</b><small>Golden Hour · JVKE</small></span>
                  </div>
                </div>
              </section>

              <section className="section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">HANDPICKED FOR YOU</span>
                    <h2>Made for your mood</h2>
                  </div>
                  <button className="text-btn" onClick={() => navigate('Discover')}>Explore all <span>↗</span></button>
                </div>
                <div className="mood-grid">
                  {[
                    ['☀', 'Feel good', 'Pop & upbeat', 'mood-yellow', 'Pop'],
                    ['◒', 'Deep focus', 'Ambient & calm', 'mood-purple', 'Ambient'],
                    ['✦', 'Late night', 'Electronic & indie', 'mood-blue', 'Electronic'],
                    ['♫', 'Easy listening', 'Chill & acoustic', 'mood-pink', 'Chill']
                  ].map(([ico, t, s, c, g]) => (
                    <button
                      className={`mood-card tilt-card ${c}`}
                      key={t}
                      onMouseMove={onTiltMove}
                      onMouseLeave={onTiltLeave}
                      onClick={() => {
                        setGenreFilter(g);
                        setQuery('');
                        navigate('Discover');
                      }}
                    >
                      <span>{ico}</span>
                      <b>{t}</b>
                      <small>{s}</small>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* AUTHENTICATION (LOGIN / REGISTER) PAGE */}
          {page === 'Auth' && (
            <section className="page-card auth-page-card">
              <div className="auth-tabs">
                <button
                  type="button"
                  className={authMode === 'login' ? 'active' : ''}
                  onClick={() => { setAuthMode('login'); setError(''); }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className={authMode === 'register' ? 'active' : ''}
                  onClick={() => { setAuthMode('register'); setError(''); }}
                >
                  Create Account
                </button>
              </div>
              <form className="auth-form" onSubmit={authenticate}>
                {authMode === 'register' && (
                  <label>
                    <span>Display Name</span>
                    <input
                      placeholder="Your name"
                      value={authForm.name}
                      onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                      required
                    />
                  </label>
                )}
                <label>
                  <span>Email Address</span>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={authForm.email}
                    onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                    required
                  />
                </label>
                <label>
                  <span>Password</span>
                  <input
                    type="password"
                    placeholder="Password (6+ characters)"
                    minLength="6"
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                    required
                  />
                </label>
                {error && <div className="form-error">{error}</div>}
                <button className="primary-btn full-btn">
                  {authMode === 'login' ? 'Sign in to TuneBox' : 'Create TuneBox account'}
                </button>
              </form>
            </section>
          )}

          {/* MUSIC DASHBOARD PAGE */}
          {page === 'Dashboard' && (
            <>
              <section className="stats-grid">
                <div className="stat-card tilt-card" onMouseMove={onTiltMove} onMouseLeave={onTiltLeave} onClick={() => navigate('Discover')}>
                  <span className="section-kicker">CATALOGUE</span>
                  <strong>{songs.length}</strong>
                  <small>Available tracks</small>
                </div>
                <div className="stat-card tilt-card" onMouseMove={onTiltMove} onMouseLeave={onTiltLeave} onClick={() => navigate('Liked Songs')}>
                  <span className="section-kicker">FAVOURITES</span>
                  <strong>{likedSongs.length}</strong>
                  <small>Liked songs</small>
                </div>
                <div className="stat-card tilt-card" onMouseMove={onTiltMove} onMouseLeave={onTiltLeave} onClick={() => navigate('Playlists')}>
                  <span className="section-kicker">LIBRARY</span>
                  <strong>{playlists.length}</strong>
                  <small>Personal playlists</small>
                </div>
                <div className="stat-card tilt-card" onMouseMove={onTiltMove} onMouseLeave={onTiltLeave} onClick={() => navigate('Trending')}>
                  <span className="section-kicker">TOP PLAYS</span>
                  <strong>{(trending[0]?.plays || 0).toLocaleString()}</strong>
                  <small>{trending[0]?.title || 'Top track'}</small>
                </div>
              </section>

              <section className="section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">JUMP BACK IN</span>
                    <h2>Recently played</h2>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {recentlyPlayed.length > 0 && (
                      <button className="text-btn" onClick={() => { setRecentlyPlayed([]); notify('History cleared'); }}>
                        Clear history
                      </button>
                    )}
                    <button className="text-btn" onClick={() => navigate('Player')}>Open Player <span>↗</span></button>
                  </div>
                </div>
                {recentlyPlayed.length ? (
                  <div className="track-list">{recentlyPlayed.map((s, i) => renderTrackRow(s, i))}</div>
                ) : (
                  <div className="empty-state">
                    <Disc3 size={28} />
                    <h3>No recent listens yet</h3>
                    <p>Start playing any track to see your listening history here.</p>
                    <button className="primary-btn" onClick={() => play(songs[0])}>Play {songs[0]?.title}</button>
                  </div>
                )}
              </section>

              <section className="section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">QUICK ACTIONS</span>
                    <h2>Your library shortcuts</h2>
                  </div>
                </div>
                <div className="mood-grid">
                  <button className="mood-card mood-purple" onClick={() => setShowCreate(true)}>
                    <Plus size={20} />
                    <b>Create Playlist</b>
                    <small>Build a new collection</small>
                  </button>
                  <button className="mood-card mood-pink" onClick={() => navigate('Liked Songs')}>
                    <Heart size={20} />
                    <b>Favourite Songs</b>
                    <small>{likedSongs.length} saved tracks</small>
                  </button>
                  <button className="mood-card mood-blue" onClick={() => navigate('Shared')}>
                    <Share2 size={20} />
                    <b>Shared Playlists</b>
                    <small>Open a public mix</small>
                  </button>
                  <button className="mood-card mood-yellow" onClick={() => (user ? navigate('Profile') : openAuth('login'))}>
                    <User size={20} />
                    <b>{user ? 'Your Profile' : 'Sign In'}</b>
                    <small>{user ? user.email : 'Sync your account'}</small>
                  </button>
                </div>
              </section>
            </>
          )}

          {/* MUSIC PLAYER PAGE */}
          {page === 'Player' && (
            <section className="player-page">
              <div className="player-stage">
                <div className="player-art-wrap">
                  {current ? (
                    <img className={playing ? 'spinning' : ''} src={current.cover} alt={current.title} />
                  ) : (
                    <div className="player-art-empty"><Music2 size={54} /></div>
                  )}
                </div>
                <div className="player-meta">
                  <span className="pill"><span /> {playing ? 'PLAYING NOW' : 'READY TO PLAY'}</span>
                  <h2>{current?.title || 'No track selected'}</h2>
                  <p>{current ? `${current.artist} · ${current.album} · ${current.genre}` : 'Pick a track from the queue below to start.'}</p>

                  <div className="player-page-progress">
                    <input
                      type="range"
                      min="0"
                      max={duration || 100}
                      value={progress}
                      onChange={(e) => {
                        setProgress(+e.target.value);
                        if (audio.current) audio.current.currentTime = +e.target.value;
                      }}
                    />
                    <div className="time-labels">
                      <span>{fmt(progress)}</span>
                      <span>{fmt(duration)}</span>
                    </div>
                  </div>

                  <div className="player-page-controls">
                    <button
                      className={`control-btn ${shuffle ? 'active-ctrl' : ''}`}
                      onClick={() => { setShuffle(!shuffle); notify(!shuffle ? 'Shuffle on' : 'Shuffle off'); }}
                      title="Shuffle"
                    >
                      <Shuffle size={18} />
                    </button>
                    <button className="control-btn" onClick={playPrev} title="Previous (P)">
                      <SkipBack size={22} fill="currentColor" />
                    </button>
                    <button
                      className="play-main large"
                      onClick={() => (current ? setPlaying(!playing) : play(songs[0]))}
                    >
                      {playing ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
                    </button>
                    <button className="control-btn" onClick={playNext} title="Next (N)">
                      <SkipForward size={22} fill="currentColor" />
                    </button>
                    <button
                      className={`control-btn ${repeat ? 'active-ctrl' : ''}`}
                      onClick={() => { setRepeat(!repeat); notify(!repeat ? 'Repeat track on' : 'Repeat off'); }}
                      title="Repeat"
                    >
                      <Repeat size={18} />
                    </button>
                  </div>

                  <div className="player-extras">
                    <button
                      className={`secondary-btn ${matchVibe ? 'active-pill' : ''}`}
                      onClick={() => { setMatchVibe(!matchVibe); notify(!matchVibe ? 'Match Vibe auto-next ON' : 'Match Vibe auto-next OFF'); }}
                    >
                      <Sparkles size={14} /> Match Vibe: {matchVibe ? 'On' : 'Off'}
                    </button>

                    <div className="speed-group" title="Playback speed">
                      {[0.75, 1, 1.25, 1.5].map((rate) => (
                        <button
                          key={rate}
                          className={`chip ${playbackRate === rate ? 'active' : ''}`}
                          onClick={() => setPlaybackRate(rate)}
                        >
                          {rate}x
                        </button>
                      ))}
                    </div>

                    <div className="sleep-group" title="Sleep timer">
                      <Timer size={14} />
                      {[0, 5, 15, 30].map((mins) => (
                        <button
                          key={mins}
                          className={`chip ${(mins === 0 && sleepSeconds === 0) || (mins > 0 && Math.ceil(sleepSeconds / 60) === mins) ? 'active' : ''}`}
                          onClick={() => {
                            setSleepSeconds(mins * 60);
                            notify(mins ? `Sleep timer set for ${mins}m` : 'Sleep timer off');
                          }}
                        >
                          {mins === 0 ? 'Off' : `${mins}m`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {current && (
                    <div className="player-page-actions">
                      <button
                        className={`secondary-btn ${favorites.includes(current._id) ? 'liked' : ''}`}
                        onClick={() => toggleFavorite(current)}
                      >
                        <Heart size={15} fill={favorites.includes(current._id) ? 'currentColor' : 'none'} />
                        {favorites.includes(current._id) ? 'Liked' : 'Like'}
                      </button>
                      <button className="secondary-btn" onClick={() => setDetailSong(current)}>
                        <FileText size={15} /> Lyrics & Notes
                      </button>
                      <button className="secondary-btn" onClick={() => shareSong(current)}>
                        <Share2 size={15} /> Share
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">UP NEXT</span>
                    <h2>Queue</h2>
                  </div>
                </div>
                <div className="track-list">{songs.map((s, i) => renderTrackRow(s, i))}</div>
              </div>
            </section>
          )}

          {/* MY PLAYLISTS PAGE */}
          {page === 'Playlists' && (
            <section className="section">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">YOUR COLLECTION</span>
                  <h2>All playlists ({playlists.length})</h2>
                </div>
                <button className="primary-btn" onClick={() => (user ? setShowCreate(true) : openAuth('login'))}>
                  <Plus size={15} /> Create playlist
                </button>
              </div>
              {!user ? (
                <div className="empty-state">
                  <ListMusic size={28} />
                  <h3>Sign in to manage playlists</h3>
                  <p>Create custom playlists, add tracks, and share them publicly.</p>
                  <button className="primary-btn" onClick={() => openAuth('login')}>Sign in</button>
                </div>
              ) : playlists.length ? (
                <div className="playlist-grid">
                  {playlists.map((p, i) => (
                    <div className="playlist-card tilt-card" key={i} onMouseMove={onTiltMove} onMouseLeave={onTiltLeave}>
                      <div className="playlist-card-top">
                        <span className={`badge ${p.isPublic ? 'public' : ''}`}>
                          {p.isPublic ? <><Globe size={11} /> Public</> : <><Lock size={11} /> Private</>}
                        </span>
                        <small>{p.songs.length} track(s)</small>
                      </div>
                      <h3>{p.name}</h3>
                      <p>{p.description || 'Personal TuneBox playlist'}</p>
                      <div className="playlist-card-actions">
                        <button className="primary-btn" onClick={() => navigate(`playlist:${i}`)}>Open</button>
                        <button className="secondary-btn" onClick={() => togglePlaylistPublic(i)}>
                          {p.isPublic ? 'Make Private' : 'Make Public'}
                        </button>
                        <button
                          className="icon-btn"
                          onClick={() => { setRenameTarget(i); setRenameValue(p.name); }}
                          title="Rename playlist"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button className="icon-btn" onClick={() => exportPlaylist(p)} title="Export JSON">
                          <Download size={15} />
                        </button>
                        {p.isPublic && (
                          <button className="icon-btn" onClick={() => sharePlaylistLink(i)} title="Copy share link">
                            <Copy size={15} />
                          </button>
                        )}
                        <button className="icon-btn" onClick={() => deletePlaylist(i)} title="Delete playlist">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <ListMusic size={28} />
                  <h3>No playlists yet</h3>
                  <p>Create your first playlist to organize your favourite music.</p>
                  <button className="primary-btn" onClick={() => setShowCreate(true)}>Create playlist</button>
                </div>
              )}
            </section>
          )}

          {/* SINGLE PLAYLIST DETAIL PAGE */}
          {page.startsWith('playlist:') && (
            <section className="section">
              <div className="section-heading">
                <div className="playlist-detail-head">
                  <button className="text-btn" onClick={() => navigate('Playlists')}>
                    <ArrowLeft size={14} /> Back to My Playlists
                  </button>
                  <div className="playlist-meta-bar">
                    <span className={`badge ${activePlaylist?.isPublic ? 'public' : ''}`}>
                      {activePlaylist?.isPublic ? <><Globe size={11} /> Public</> : <><Lock size={11} /> Private</>}
                    </span>
                    <button className="secondary-btn" onClick={() => togglePlaylistPublic(activePlaylistIndex)}>
                      {activePlaylist?.isPublic ? 'Set Private' : 'Publish & Share'}
                    </button>
                    {activePlaylist && (
                      <>
                        <button
                          className="secondary-btn"
                          onClick={() => { setRenameTarget(activePlaylistIndex); setRenameValue(activePlaylist.name); }}
                        >
                          <Edit3 size={14} /> Rename
                        </button>
                        <button className="secondary-btn" onClick={() => exportPlaylist(activePlaylist)}>
                          <Download size={14} /> Export JSON
                        </button>
                      </>
                    )}
                    {activePlaylist?.isPublic && (
                      <button className="secondary-btn" onClick={() => sharePlaylistLink(activePlaylistIndex)}>
                        <Copy size={14} /> Copy Share Link
                      </button>
                    )}
                    {activePlaylistSongs.length > 0 && (
                      <button className="primary-btn" onClick={() => play(activePlaylistSongs[0])}>
                        <Play size={14} fill="currentColor" /> Play All
                      </button>
                    )}
                  </div>
                </div>
              </div>
              {activePlaylistSongs.length ? (
                <div className="track-list">
                  {activePlaylistSongs.map((s, i) =>
                    renderTrackRow(
                      s,
                      i,
                      <button
                        className="icon-btn"
                        title="Remove from playlist"
                        onClick={() => removeFromPlaylist(activePlaylistIndex, s._id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    )
                  )}
                </div>
              ) : (
                <div className="empty-state">
                  <Music2 size={28} />
                  <h3>This playlist is empty</h3>
                  <p>Choose a song from Discover and add it via the ⋯ menu.</p>
                  <button className="primary-btn" onClick={() => navigate('Discover')}>Discover music</button>
                </div>
              )}
            </section>
          )}

          {/* USER PROFILE PAGE */}
          {page === 'Profile' && (
            <section className="section">
              {!user ? (
                <div className="empty-state">
                  <User size={28} />
                  <h3>You are browsing as a Guest</h3>
                  <p>Sign in or create an account to view and customize your profile.</p>
                  <button className="primary-btn" onClick={() => openAuth('login')}>Sign in / Register</button>
                </div>
              ) : (
                <div className="profile-grid">
                  <div className="page-card">
                    <div className="profile-hero">
                      <div className="avatar large">{user.name?.[0]?.toUpperCase() || 'U'}</div>
                      <div>
                        <h2>{user.name}</h2>
                        <p>{user.email}</p>
                      </div>
                    </div>
                    <form className="auth-form" onSubmit={updateProfile}>
                      <label>
                        <span>Display Name</span>
                        <input value={profileName} onChange={(e) => setProfileName(e.target.value)} required />
                      </label>
                      <div className="profile-actions">
                        <button className="primary-btn">Save Changes</button>
                        <button type="button" className="secondary-btn" onClick={signOut}>
                          <LogOut size={14} /> Sign out
                        </button>
                      </div>
                    </form>
                  </div>
                  <div className="page-card">
                    <span className="section-kicker">LISTENER SUMMARY</span>
                    <h3>Account Activity</h3>
                    <div className="profile-stats">
                      <div><b>{likedSongs.length}</b><span>Favourite songs</span></div>
                      <div><b>{playlists.length}</b><span>Playlists</span></div>
                      <div><b>{playlists.filter((p) => p.isPublic).length}</b><span>Public playlists</span></div>
                    </div>
                    <div className="theme-picker">
                      <span className="section-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Palette size={12} /> ACCENT THEME
                      </span>
                      <div className="theme-swatches">
                        {Object.entries(THEMES).map(([key, t]) => (
                          <button
                            key={key}
                            type="button"
                            className={`chip ${theme === key ? 'active' : ''}`}
                            onClick={() => { setTheme(key); notify(`${t.label} theme applied`); }}
                          >
                            <span className="swatch-dot" style={{ background: t.accent }} />
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* SHARED PLAYLIST PAGE */}
          {page === 'Shared' && (
            <section className="section">
              <div className="page-card shared-loader">
                <h3>Open a Shared Playlist</h3>
                <p>Paste a TuneBox shared playlist URL or code (<code>userId:index</code>).</p>
                <form
                  className="shared-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    loadSharedPlaylist(sharedInput);
                  }}
                >
                  <input
                    placeholder="e.g. http://localhost:5173/?shared=local-123:0 or local-123:0"
                    value={sharedInput}
                    onChange={(e) => setSharedInput(e.target.value)}
                  />
                  <button className="primary-btn" disabled={sharedLoading}>
                    {sharedLoading ? 'Loading...' : 'Load Playlist'}
                  </button>
                </form>
                {user && playlists.some((p) => p.isPublic) && (
                  <div className="your-public-links">
                    <span>Your public playlists:</span>
                    {playlists.map((p, i) =>
                      p.isPublic ? (
                        <button
                          key={i}
                          className="secondary-btn"
                          onClick={() => loadSharedPlaylist(`${user.id}:${i}`)}
                        >
                          {p.name}
                        </button>
                      ) : null
                    )}
                  </div>
                )}
                {sharedError && <div className="form-error">{sharedError}</div>}
              </div>

              {sharedPlaylist ? (
                <div className="section">
                  <div className="section-heading">
                    <div>
                      <span className="section-kicker">SHARED BY {sharedPlaylist.ownerName?.toUpperCase()}</span>
                      <h2>{sharedPlaylist.name}</h2>
                    </div>
                    {sharedPlaylist.songs?.length > 0 && (
                      <button className="primary-btn" onClick={() => play(sharedPlaylist.songs[0])}>
                        <Play size={14} fill="currentColor" /> Play All
                      </button>
                    )}
                  </div>
                  {sharedPlaylist.songs?.length ? (
                    <div className="track-list">{sharedPlaylist.songs.map((s, i) => renderTrackRow(s, i))}</div>
                  ) : (
                    <div className="empty-state">
                      <Music2 size={28} />
                      <h3>No songs in this shared playlist</h3>
                      <p>The creator hasn’t added tracks to this playlist yet.</p>
                    </div>
                  )}
                </div>
              ) : (
                !sharedError && (
                  <div className="empty-state" style={{ marginTop: 24 }}>
                    <Share2 size={28} />
                    <h3>Ready to listen together</h3>
                    <p>Make one of your playlists public in My Playlists or paste a friend’s share link above.</p>
                  </div>
                )
              )}
            </section>
          )}

          {/* HOME / DISCOVER (SEARCH) / TRENDING / LIKED SONGS TRACK LIST */}
          {(page === 'Home' || page === 'Discover' || page === 'Trending' || page === 'Liked Songs') && (
            <section className="section">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">
                    {page === 'Trending'
                      ? 'UPDATED IN REAL TIME'
                      : page === 'Liked Songs'
                      ? 'YOUR COLLECTION'
                      : 'THE GOOD STUFF'}
                  </span>
                  <h2>
                    {page === 'Trending'
                      ? 'Trending now'
                      : page === 'Liked Songs'
                      ? 'Liked songs'
                      : page === 'Discover'
                      ? 'Search results'
                      : 'Popular right now'}{' '}
                    <span className="heading-spark">✳</span>
                  </h2>
                </div>
                {page !== 'Trending' && (
                  <button className="text-btn" onClick={() => navigate('Trending')}>
                    See trending <span>↗</span>
                  </button>
                )}
              </div>

              {page === 'Discover' && (
                <div className="discover-toolbar">
                  <div className="genre-chips">
                    {genres.map((g) => (
                      <button
                        key={g}
                        className={`chip ${genreFilter === g ? 'active' : ''}`}
                        onClick={() => setGenreFilter(g)}
                      >
                        {g}
                      </button>
                    ))}
                    {(query || genreFilter !== 'All') && (
                      <button
                        className="text-btn"
                        onClick={() => {
                          setQuery('');
                          setGenreFilter('All');
                        }}
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                  <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="plays">Sort: Most Played</option>
                    <option value="title">Sort: Title (A–Z)</option>
                    <option value="artist">Sort: Artist (A–Z)</option>
                    <option value="genre">Sort: Genre</option>
                  </select>
                </div>
              )}

              <div className="track-list">
                {list.length ? (
                  list.map((s, i) => renderTrackRow(s, i))
                ) : (
                  <div className="empty-state">
                    <Search />
                    <h3>{page === 'Liked Songs' ? 'No favourite songs yet' : 'No tracks found'}</h3>
                    <p>
                      {page === 'Liked Songs'
                        ? 'Tap the heart icon on any track to save it here.'
                        : 'Try another search or explore trending music.'}
                    </p>
                    <button
                      className="text-btn"
                      onClick={() => {
                        setQuery('');
                        setGenreFilter('All');
                        navigate('Trending');
                      }}
                    >
                      Explore trending ↗
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}

          {page === 'Home' && (
            <section className="section bottom-section">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">FRESH FROM THE COMMUNITY</span>
                  <h2>Trending artists</h2>
                </div>
              </div>
              <div className="artist-row">
                {[
                  ['M83', 'Electronic', 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=300'],
                  ['JVKE', 'Pop', 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=300'],
                  ['Petit Biscuit', 'Chill', 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300'],
                  ['MGMT', 'Indie', 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=300']
                ].map(([n, g, img]) => (
                  <div className="artist-card" key={n}>
                    <img src={img} alt="" />
                    <b>{n}</b>
                    <small>{g} artist</small>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* PERSISTENT BOTTOM PLAYER BAR */}
      <div className="player">
        <div className="now-playing">
          {current ? (
            <>
              <img src={current.cover} alt="" onClick={() => navigate('Player')} style={{ cursor: 'pointer' }} />
              <div onClick={() => navigate('Player')} style={{ cursor: 'pointer' }}>
                <b>{current.title}</b>
                <small>{current.artist}</small>
              </div>
              <button
                className={`icon-btn ${favorites.includes(current._id) ? 'liked' : ''}`}
                onClick={() => toggleFavorite(current)}
              >
                <Heart size={17} fill={favorites.includes(current._id) ? 'currentColor' : 'none'} />
              </button>
            </>
          ) : (
            <>
              <div className="player-placeholder" onClick={() => navigate('Player')} style={{ cursor: 'pointer' }}>
                <Music2 />
              </div>
              <div onClick={() => navigate('Player')} style={{ cursor: 'pointer' }}>
                <b>Choose a track</b>
                <small>Your music awaits</small>
              </div>
            </>
          )}
        </div>

        <div className="player-center">
          <div className="player-controls">
            <button
              className={`control-btn ${shuffle ? 'active-ctrl' : ''}`}
              onClick={() => setShuffle(!shuffle)}
              title="Shuffle"
            >
              <Shuffle size={16} />
            </button>
            <button className="control-btn" onClick={playPrev} title="Previous (P)">
              <SkipBack size={19} fill="currentColor" />
            </button>
            <button
              className="play-main"
              onClick={() => (current ? setPlaying(!playing) : play(songs[0]))}
              title="Play/Pause (Space)"
            >
              {playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
            </button>
            <button className="control-btn" onClick={playNext} title="Next (N)">
              <SkipForward size={19} fill="currentColor" />
            </button>
            <button
              className={`control-btn ${repeat ? 'active-ctrl' : ''}`}
              onClick={() => setRepeat(!repeat)}
              title="Repeat"
            >
              <Repeat size={16} />
            </button>
          </div>
          <div className="progress-row">
            <span>{fmt(progress)}</span>
            <input
              type="range"
              min="0"
              max={duration || 100}
              value={progress}
              onChange={(e) => {
                setProgress(+e.target.value);
                if (audio.current) audio.current.currentTime = +e.target.value;
              }}
            />
            <span>{fmt(duration)}</span>
          </div>
        </div>

        <div className="player-volume">
          <button className="icon-btn" onClick={toggleMute} title="Mute/Unmute (M)">
            {volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step=".01"
            value={volume}
            onChange={(e) => setVolume(+e.target.value)}
          />
          <button className="icon-btn" onClick={() => navigate('Player')} title="Open full player">
            <Maximize2 size={15} />
          </button>
        </div>
        <audio
          ref={audio}
          onTimeUpdate={(e) => setProgress(e.target.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.target.duration)}
          onEnded={playNext}
        />
      </div>

      {toast && <div className="toast">{toast}</div>}

      {/* CREATE PLAYLIST MODAL */}
      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowCreate(false)}><X /></button>
            <div className="modal-brand"><Plus /> NEW PLAYLIST</div>
            <h2>Create a playlist</h2>
            <p>Give your collection a name and optional description.</p>
            <input
              placeholder="e.g. Sunday morning"
              value={playlistName}
              onChange={(e) => setPlaylistName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && createPlaylist()}
            />
            <input
              placeholder="Description (optional)"
              value={playlistDesc}
              onChange={(e) => setPlaylistDesc(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && createPlaylist()}
            />
            <button className="primary-btn full-btn" onClick={createPlaylist}>Create playlist</button>
          </div>
        </div>
      )}

      {/* RENAME PLAYLIST MODAL */}
      {renameTarget !== null && (
        <div className="modal-backdrop" onClick={() => setRenameTarget(null)}>
          <form className="modal" onSubmit={renamePlaylist} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setRenameTarget(null)}><X /></button>
            <div className="modal-brand"><Edit3 size={16} /> RENAME PLAYLIST</div>
            <h2>Rename playlist</h2>
            <p>Enter a new name for this playlist.</p>
            <input
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              autoFocus
              required
            />
            <button className="primary-btn full-btn">Save Name</button>
          </form>
        </div>
      )}

      {/* SONG LYRICS & NOTES MODAL */}
      {detailSong && (
        <div className="modal-backdrop" onClick={() => setDetailSong(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setDetailSong(null)}><X /></button>
            <div className="modal-brand"><FileText size={16} /> TRACK DETAILS & LYRICS</div>
            <h2>{detailSong.title}</h2>
            <p>{detailSong.artist} · {detailSong.album} · {detailSong.genre} · {(detailSong.plays || 0).toLocaleString()} plays</p>
            <div className="lyrics-box">
              {SAMPLE_LYRICS[detailSong._id] || 'No lyrics available for this track yet.'}
            </div>
            <label className="notes-label">
              <span>Personal Track Notes (saved locally)</span>
              <textarea
                rows={3}
                placeholder="Write a note about this song..."
                value={songNotes[detailSong._id] || ''}
                onChange={(e) => setSongNotes({ ...songNotes, [detailSong._id]: e.target.value })}
              />
            </label>
          </div>
        </div>
      )}

      {/* COMMAND PALETTE (Ctrl+K / Cmd+K) */}
      {cmdOpen && (
        <div className="modal-backdrop" onClick={() => setCmdOpen(false)}>
          <div className="modal cmd-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cmd-head">
              <Search size={16} />
              <input
                placeholder="Jump to a page or play a track... (Space/N/P/M for shortcuts)"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                autoFocus
              />
              <button className="icon-btn" onClick={() => setCmdOpen(false)}><X size={16} /></button>
            </div>
            <div className="cmd-section">
              <span className="section-kicker">PAGES</span>
              <div className="cmd-list">
                {cmdMatches.matchedPages.map((p) => (
                  <button key={p} onClick={() => { navigate(p); setCmdOpen(false); }}>
                    Go to {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="cmd-section">
              <span className="section-kicker">TRACKS</span>
              <div className="cmd-list">
                {cmdMatches.matchedSongs.map((s) => (
                  <button key={s._id} onClick={() => { play(s); setCmdOpen(false); }}>
                    <Play size={13} /> {s.title} — <small>{s.artist}</small>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
