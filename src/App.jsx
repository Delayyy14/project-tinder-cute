import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion';
import confetti from 'canvas-confetti';
import ReactConfetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { Heart, X, Upload, CheckCircle2, UserCircle2, ArrowRight } from 'lucide-react';
import './App.css';

const FAKE_PROFILES = [
  {
    id: 1,
    name: "Daud Si Paling Lucu",
    age: 21,
    bio: "Hobi bikin ketawa, tapi sering garing.",
    img: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=600",
    msg: "Seperti nya kamu nggak cocok deh sama yang ini..."
  },
  {
    id: 2,
    name: "Alex Si Cool",
    age: 23,
    bio: "Diam itu emas, tapi emas itu mahal.",
    img: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=600",
    msg: "Duh, yang ini terlalu kaku buat kamu!"
  },
  {
    id: 3,
    name: "Bimo Atletis",
    age: 22,
    bio: "Lari dari kenyataan sejauh 10km.",
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=600",
    msg: "Yakin mau sama yang sibuk latihan terus?"
  },
  {
    id: 4,
    name: "Vandi Sang Seniman",
    age: 24,
    bio: "Melukis masa lalu yang kelam.",
    img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=600",
    msg: "Eh, yang ini mah asik sendiri sama dunianya."
  }
];

const DEV_PROFILE = {
  id: 99,
  name: "Nopal",
  age: '67',
  bio: "Orang nya agak freaky, stres sama anime, tapi orang nya effort bangett (paling)",
  img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600"
};

const TinderCard = ({ profile, onSwipe, swipeDirection }) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);

  useEffect(() => {
    if (swipeDirection) {
      if (swipeDirection === 'right') animate(x, 500, { duration: 0.5 });
      if (swipeDirection === 'left') animate(x, -500, { duration: 0.5 });
    }
  }, [swipeDirection, x]);

  const handleDragEnd = (event, info) => {
    if (info.offset.x > 80 || info.velocity.x > 500) {
      onSwipe('right');
    } else if (info.offset.x < -80 || info.velocity.x < -500) {
      onSwipe('left');
    }
  };

  return (
    <motion.div
      style={{ x, rotate, opacity }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      className="tinder-card"
      whileTap={{ scale: 1.05 }}
      onTap={(event, info) => {
        if (Math.abs(info.point.x - info.offset.x) < 5) onSwipe('click');
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      exit={{ x: x.get() > 0 ? 500 : -500, opacity: 0, transition: { duration: 0.3 } }}
    >
      <img src={profile.img} alt={profile.name} className="tinder-img" draggable="false" />
      <div className="tinder-info">
        <h3>{profile.name}, {profile.age}</h3>
        <p>{profile.bio}</p>
      </div>

      <motion.div
        className="swipe-indicator right"
        style={{ opacity: useTransform(x, [10, 80], [0, 1]) }}
      >
        <Heart size={48} color="#4ade80" />
      </motion.div>
      <motion.div
        className="swipe-indicator left"
        style={{ opacity: useTransform(x, [-10, -80], [0, 1]) }}
      >
        <X size={48} color="#f87171" />
      </motion.div>
    </motion.div>
  );
};

function App() {
  const { width, height } = useWindowSize();
  const [phase, setPhase] = useState('upload'); // upload, preview, swipe, match
  const [confettiPieces, setConfettiPieces] = useState(0);
  const [userImg, setUserImg] = useState(null);
  const [profileIndex, setProfileIndex] = useState(0);
  const [message, setMessage] = useState('');
  const [profiles] = useState([...FAKE_PROFILES, DEV_PROFILE]);
  const [swipeDirection, setSwipeDirection] = useState(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserImg(reader.result);
        setPhase('preview');
      };
      reader.readAsDataURL(file);
    }
  };

  const onSwipe = (direction) => {
    if (message) return;
    const currentProfile = profiles[profileIndex];

    // Check if it's the special profile and they try to swipe left
    if (currentProfile.id === 99 && direction === 'left') {
      setMessage("Eits, masa yang ini ditolak sih? Coba geser ke kanan deh");
      setTimeout(() => setMessage(''), 2000);
      return; // Stop here, don't trigger the fly-away animation
    }

    if (direction === 'left' || direction === 'right') {
      setSwipeDirection(direction);
      // Reset swipe direction after animation
      setTimeout(() => setSwipeDirection(null), 500);
    }

    if (currentProfile.id === 99) {
      if (direction === 'right' || direction === 'click') {
        triggerMatch();
      } else {
        setMessage("Eits, masa yang ini ditolak sih? Coba lagi!");
        setTimeout(() => setMessage(''), 2000);
      }
    } else {
      setMessage(currentProfile.msg);
      if (direction !== 'click') {
        setTimeout(() => {
          setMessage('');
          setProfileIndex(prev => prev + 1);
        }, 1200);
      } else {
        setTimeout(() => setMessage(''), 1500);
      }
    }
  };

  const triggerMatch = () => {
    setPhase('match');
    setConfettiPieces(150); // Start with a decent amount (not too crazy)

    // Stop producing new pieces after 4 seconds
    setTimeout(() => {
      setConfettiPieces(0);
    }, 4000);

    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min, max) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  };

  return (
    <div className="app-main">
      <div className="premium-bg" />
      <div className="blob" style={{ top: '10%', left: '10%' }} />
      <div className="blob" style={{ bottom: '10%', right: '10%', animationDelay: '-5s' }} />

      <AnimatePresence mode="wait">
        {phase === 'upload' && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="glass-card upload-container"
          >
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>Haiii manisss!</h1>
            <p style={{ color: 'var(--text-light)', fontSize: '1.2rem' }}>Sebelum lanjut, upload foto tercantik kamu dulu yaaaaa!</p>

            <label className="upload-button">
              <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                <Upload size={20} />
                Pilih Foto Kamu
              </div>
            </label>
            <div style={{ marginTop: '1rem', border: '2px dashed var(--glass-border)', padding: '2rem', borderRadius: '20px' }}>
              <UserCircle2 size={80} color="#ddd" />
            </div>
          </motion.div>
        )}

        {phase === 'preview' && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, x: -100 }}
            className="glass-card upload-container"
            style={{ padding: '2rem' }}
          >
            <h2 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Cantik bangeettt anjjaay!</h2>
            <div className="match-photo-container" style={{ width: '100%', height: '350px', marginBottom: '1.5rem' }}>
              <img src={userImg} alt="Preview" className="match-photo" />
            </div>
            <button
              className="upload-button"
              onClick={() => setPhase('swipe')}
              style={{ background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', gap: '0.8rem', justifyContent: 'center' }}
            >
              Cari Pasanganmu <ArrowRight size={20} />
            </button>
          </motion.div>
        )}

        {phase === 'swipe' && (
          <motion.div
            key="swipe"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="tinder-container"
          >
            <AnimatePresence>
              {profileIndex < profiles.length ? (
                <TinderCard
                  key={profiles[profileIndex].id}
                  profile={profiles[profileIndex]}
                  onSwipe={onSwipe}
                  swipeDirection={swipeDirection}
                />
              ) : null}
            </AnimatePresence>

            {message && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="overlay-msg"
              >
                {message}
              </motion.div>
            )}

            <div style={{ position: 'absolute', bottom: '-40px', textAlign: 'center', width: '100%', color: 'var(--text-light)' }}>
              Geser ke kanan kalo suka, kiri kalo enggak 😉
            </div>

            <div className="action-buttons">
              <button className="action-btn reject" onClick={() => onSwipe('left')}>
                <X size={32} />
              </button>
              <button className="action-btn like" onClick={() => onSwipe('right')}>
                <Heart size={32} fill="currentColor" />
              </button>
            </div>
          </motion.div>
        )}

        {phase === 'match' && (
          <motion.div
            key="match"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="match-screen"
          >
            <ReactConfetti width={width} height={height} numberOfPieces={confettiPieces} gravity={0.15} />
            <div className="match-bg-animated" />

            <motion.h1
              initial={{ scale: 0, y: -50 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', damping: 10, stiffness: 200 }}
              className="match-text"
            >
              Ciee Matching Nihh!
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="match-desc"
            >
              Selamat! Kamu baru saja menemukan pasangan yang paling pas,, tapi sedikit freaky sihh orang nya
            </motion.p>

            <div className="match-photos">
              <motion.div
                initial={{ x: -800, rotate: -20, opacity: 0 }}
                animate={{ x: 0, rotate: -5, opacity: 1 }}
                transition={{ duration: 0.8, type: 'spring', delay: 0.3 }}
                className="match-photo-container"
              >
                <div className="match-photo-label">Si Cantik</div>
                <img src={userImg} alt="User" className="match-photo" />
              </motion.div>

              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.5, 1] }}
                transition={{ delay: 1, duration: 0.5 }}
                style={{ zIndex: 10 }}
              >
                <Heart className="match-heart" fill="var(--primary)" />
              </motion.div>

              <motion.div
                initial={{ x: 800, rotate: 20, opacity: 0 }}
                animate={{ x: 0, rotate: 5, opacity: 1 }}
                transition={{ duration: 0.8, type: 'spring', delay: 0.3 }}
                className="match-photo-container"
              >
                <div className="match-photo-label">FreakNopal</div>
                <img src={DEV_PROFILE.img} alt="Creator" className="match-photo" />
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.8 }}
              style={{ textAlign: 'center', zIndex: 10 }}
            >
              <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', color: 'gray', fontWeight: 700 }}>Emang jodoh nggak ke mana yaaa ciee.</h2>
              <button
                className="upload-button"
                onClick={() => window.location.reload()}
                style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', background: 'var(--primary)', color: 'white' }}
              >
                Tutup & Mulai Lagi
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
