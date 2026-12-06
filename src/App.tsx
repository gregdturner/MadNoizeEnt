import { motion, AnimatePresence } from 'motion/react';
import { Play, Music, Users, Video, Instagram, Twitter, Mail, ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import DriveVaultSection from './components/DriveVaultSection';

const ARTISTS = [
  {
    name: "BossLady B",
    image: "BossLady B.jpg",
    description: "MadNoize First Lady! Confidence, Sexiness and Realness!! "
  },
  {
    name: "The Illestrators",
    image: "Ill Cover 1.jpeg",
    description: "Hip-hop collective pushing boundaries"
  },
  {
    name: "Da Arkatek",
    image: "Da Arkatek.png",
    description: "The sonic architect behind the sound"
  },
  {
    name: "Dubb Aff",
    image: "Dubb-Aff-3.JPG",
    description: "The sonic architect behind the sound"
  },
  {
    name: "Slim Reap",
    image: "Slim Reap.png",
    description: "Hard-hitting lyrics and gritty melodies"
  },
  {
    name: "Snooze tha Illest",
    image: "Snooze.png",
    description: "East Coast rhyme slinger"
  },
  {
    name: "Cat Pro",
    image: "Cat Pro.jpg",
    description: "West Coast Lyricism at its finest"
  },
  {
    name: "Caro",
    image: "Caro.jpg",
    description: "Laid back Cali heavy hitter"
  }
];

export default function App() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [volume, setVolume] = useState(0); // Standardize to 0 initially
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [driveAudio, setDriveAudio] = useState<{ id: string; name: string; url: string } | null>(null);
  const [driveVideo, setDriveVideo] = useState<{ id: string; name: string; url: string } | null>(null);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const anglePerItem = 360 / ARTISTS.length;

  useEffect(() => {
    return () => {
      if (driveAudio?.url) URL.revokeObjectURL(driveAudio.url);
    };
  }, [driveAudio]);

  useEffect(() => {
    return () => {
      if (driveVideo?.url) URL.revokeObjectURL(driveVideo.url);
    };
  }, [driveVideo]);

  const handleSelectDriveAudio = (track: { id: string; name: string; url: string }) => {
    setDriveAudio(track);
    const nextVolume = volume === 0 ? 0.7 : volume;
    setVolume(nextVolume);
    requestAnimationFrame(() => {
      if (bgMusicRef.current) {
        bgMusicRef.current.src = track.url;
        bgMusicRef.current.volume = nextVolume;
        bgMusicRef.current.muted = false;
        bgMusicRef.current.play().catch(() => console.log("Audio play blocked"));
      }
    });
  };

  const handleSelectDriveVideo = (video: { id: string; name: string; url: string }) => {
    setDriveVideo(video);
    requestAnimationFrame(() => {
      if (videoRef.current) {
        videoRef.current.src = video.url;
        videoRef.current.load();
        if (bgMusicRef.current) {
          bgMusicRef.current.muted = true;
        }
        videoRef.current.muted = false;
        videoRef.current.play().catch(() => console.log("Video play blocked"));
        setIsVideoPlaying(true);
      }
      document.getElementById('media')?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const normalizedIndex = (index: number) => {
    return ((index % ARTISTS.length) + ARTISTS.length) % ARTISTS.length;
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (bgMusicRef.current) {
      bgMusicRef.current.volume = newVolume;
      bgMusicRef.current.muted = newVolume === 0;
      if (newVolume > 0 && bgMusicRef.current.paused) {
        bgMusicRef.current.play().catch(e => console.log("Audio play blocked"));
      }
    }
  };

  const toggleVideo = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        // Mute theme music when video starts
        if (bgMusicRef.current) {
          bgMusicRef.current.muted = true;
          // We don't setVolume(0) because we want to preserve user choice for when video ends
        }
        videoRef.current.muted = false;
        videoRef.current.play().catch(e => console.log("Video play blocked"));
        setIsVideoPlaying(true);
      } else {
        videoRef.current.pause();
        setIsVideoPlaying(false);
        // Unmute music if it was unmuted before
        if (bgMusicRef.current && volume > 0) {
          bgMusicRef.current.muted = false;
        }
      }
    }
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => prev + 1);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => prev - 1);
  };

  const goToDot = (i: number) => {
    const currentNorm = normalizedIndex(currentIndex);
    let diff = i - currentNorm;
    
    // Find shortest path if it's more than half the circle
    if (Math.abs(diff) > ARTISTS.length / 2) {
      diff = diff > 0 ? diff - ARTISTS.length : diff + ARTISTS.length;
    }
    
    setCurrentIndex(currentIndex + diff);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center">
      {/* Background Music Audio */}
      <audio 
        ref={bgMusicRef} 
        src={driveAudio?.url ?? "BO$$LADY -$NB.m4a"} 
        loop 
        preload="auto"
        muted={volume === 0}
      />

      {/* Navigation */}
      <nav className="w-full fixed top-0 bg-dark-bg/80 backdrop-blur-md z-50 border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Music className="text-gold w-6 h-6" />
            <span className="font-display font-bold text-lg tracking-tighter uppercase">Mad Noize Entertainment</span>
          </div>
          <div className="hidden md:flex gap-8 text-sm font-medium uppercase tracking-widest text-gray-400">
            <a href="#roster" className="hover:text-gold transition-colors">The Roster</a>
            <a href="#roster" className="hover:text-gold transition-colors">The Music</a>
            <a href="#media" className="hover:text-gold transition-colors">Tha Coop</a>
            <a href="#services" className="hover:text-gold transition-colors">Services</a>
            <a href="#contact" className="hover:text-gold transition-colors">Contact</a>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-dark-border bg-black/20 group">
              {volume === 0 ? <VolumeX className="w-4 h-4 text-gray-500" /> : <Volume2 className="w-4 h-4 text-gold" />}
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                value={volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="w-20 md:w-24 h-1 bg-dark-border rounded-lg appearance-none cursor-pointer accent-gold hover:accent-gold/80 transition-all"
              />
            </div>
            <button className="bg-gold text-black px-4 py-2 rounded-full text-xs font-bold uppercase tracking-tighter hover:scale-105 transition-transform active:scale-95">
              Book Now
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <motion.header 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mt-32 w-full max-w-5xl px-4 text-center"
      >
        <div className="flex items-center justify-center gap-4 md:gap-16 mb-8 relative px-4">
          {/* Left Speaker */}
          <motion.div 
            className="hidden lg:flex flex-col items-center -rotate-12 transform-gpu origin-bottom scale-90 xxl:scale-100"
            animate={{ 
              scale: [0.9, 0.93, 0.9],
              rotateY: [-20, -22, -20]
            }}
            style={{ perspective: '800px' }}
            transition={{ repeat: Infinity, duration: 0.65, ease: "easeInOut" }}
          >
            {/* Speaker Cabinet with 3D Depth */}
            <div className="w-40 h-72 bg-neutral-950 border-x-4 border-t-4 border-neutral-800 rounded-xl relative shadow-[10px_20px_50px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col items-center justify-around py-8 group">
              {/* Wood/Metallic texture overlay */}
              <div className="absolute inset-0 opacity-20 bg-[linear-gradient(45deg,#000_25%,transparent_25%,transparent_50%,#000_50%,#000_75%,transparent_75%,transparent)] bg-[size:4px_4px]" />
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
              
              {/* Corner Screws for industrial look */}
              <div className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-neutral-700 shadow-sm" />
              <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-neutral-700 shadow-sm" />
              <div className="absolute bottom-2 left-2 w-1.5 h-1.5 rounded-full bg-neutral-700 shadow-sm" />
              <div className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-neutral-700 shadow-sm" />

              {/* Tweeter */}
              <div className="w-20 h-20 rounded-full bg-zinc-900 border-2 border-neutral-800 flex items-center justify-center shadow-inner relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05),transparent_70%)]" />
                <motion.div 
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 0.65 }}
                  className="w-12 h-12 rounded-full bg-zinc-800 border-2 border-gold/30 shadow-lg flex items-center justify-center"
                >
                   <div className="w-6 h-6 rounded-full bg-black/50 border border-white/10" />
                </motion.div>
              </div>

              {/* Realistic Woofer */}
              <div className="w-32 h-32 rounded-full bg-zinc-900 border-4 border-neutral-800 flex items-center justify-center shadow-[inset_0_4px_20px_rgba(0,0,0,0.9)] relative overflow-hidden">
                <motion.div 
                  className="w-28 h-28 rounded-full bg-neutral-900 border-2 border-neutral-800 shadow-2xl relative flex items-center justify-center overflow-hidden"
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ repeat: Infinity, duration: 0.65 }}
                >
                  {/* Outer Rim Shadow */}
                  <div className="absolute inset-0 shadow-[inset_0_0_25px_rgba(0,0,0,0.8)] rounded-full z-10" />
                  
                  {/* Cream/White Inner Cone */}
                  <div className="w-20 h-20 rounded-full bg-neutral-100/90 shadow-inner flex items-center justify-center border-4 border-neutral-300">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-black/20" />
                    {/* Dust Cap */}
                    <div className="w-10 h-10 rounded-full bg-zinc-900 border-2 border-neutral-700 shadow-md relative z-20" />
                  </div>
                </motion.div>
              </div>
              
              {/* Base highlight */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gold/10" />
            </div>
          </motion.div>

          <div className="relative aspect-video max-w-4xl mx-auto flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-transparent via-gold/5 to-transparent border border-gold/10 group flex-1">
            {/* Visual widening elements */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.1),transparent_70%)]" />
            <div className="absolute top-0 bottom-0 left-0 w-24 bg-gradient-to-r from-dark-bg to-transparent z-20" />
            <div className="absolute top-0 bottom-0 right-0 w-24 bg-gradient-to-l from-dark-bg to-transparent z-20" />
            
            <motion.img 
              src="MadNoize Logo.png" 
              alt="MadNoize Entertainment" 
              className="h-[85%] w-auto mx-auto relative z-10"
              animate={{
                filter: [
                  'drop-shadow(0 0 15px rgba(212, 175, 55, 0.2))',
                  'drop-shadow(0 0 35px rgba(212, 175, 55, 0.4))',
                  'drop-shadow(0 0 15px rgba(212, 175, 55, 0.2))',
                ]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Right Speaker */}
          <motion.div 
            className="hidden lg:flex flex-col items-center rotate-12 transform-gpu origin-bottom scale-90 xxl:scale-100"
            animate={{ 
              scale: [0.9, 0.93, 0.9],
              rotateY: [20, 22, 20]
            }}
            style={{ perspective: '800px' }}
            transition={{ repeat: Infinity, duration: 0.65, ease: "easeInOut" }}
          >
            {/* Speaker Cabinet with 3D Depth */}
            <div className="w-40 h-72 bg-neutral-950 border-x-4 border-t-4 border-neutral-800 rounded-xl relative shadow-[-10px_20px_50px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col items-center justify-around py-8 group">
              {/* Wood/Metallic texture overlay */}
              <div className="absolute inset-0 opacity-20 bg-[linear-gradient(45deg,#000_25%,transparent_25%,transparent_50%,#000_50%,#000_75%,transparent_75%,transparent)] bg-[size:4px_4px]" />
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
              
              {/* Corner Screws */}
              <div className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-neutral-700 shadow-sm" />
              <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-neutral-700 shadow-sm" />
              <div className="absolute bottom-2 left-2 w-1.5 h-1.5 rounded-full bg-neutral-700 shadow-sm" />
              <div className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-neutral-700 shadow-sm" />

              {/* Tweeter */}
              <div className="w-20 h-20 rounded-full bg-zinc-900 border-2 border-neutral-800 flex items-center justify-center shadow-inner relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05),transparent_70%)]" />
                <motion.div 
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 0.65 }}
                  className="w-12 h-12 rounded-full bg-zinc-800 border-2 border-gold/30 shadow-lg flex items-center justify-center"
                >
                   <div className="w-6 h-6 rounded-full bg-black/50 border border-white/10" />
                </motion.div>
              </div>

              {/* Realistic Woofer */}
              <div className="w-32 h-32 rounded-full bg-zinc-900 border-4 border-neutral-800 flex items-center justify-center shadow-[inset_0_4px_20px_rgba(0,0,0,0.9)] relative overflow-hidden">
                <motion.div 
                  className="w-28 h-28 rounded-full bg-neutral-900 border-2 border-neutral-800 shadow-2xl relative flex items-center justify-center overflow-hidden"
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ repeat: Infinity, duration: 0.65 }}
                >
                  {/* Outer Rim Shadow */}
                  <div className="absolute inset-0 shadow-[inset_0_0_25px_rgba(0,0,0,0.8)] rounded-full z-10" />
                  
                  {/* Cream/White Inner Cone */}
                  <div className="w-20 h-20 rounded-full bg-neutral-100/90 shadow-inner flex items-center justify-center border-4 border-neutral-300">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-black/20" />
                    {/* Dust Cap */}
                    <div className="w-10 h-10 rounded-full bg-zinc-900 border-2 border-neutral-700 shadow-md relative z-20" />
                  </div>
                </motion.div>
              </div>

              {/* Base highlight */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gold/10" />
            </div>
          </motion.div>
        </div>
        <div className="mt-12">
          <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-tighter inline-block relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-full after:h-1 after:bg-gold after:scale-x-0 hover:after:scale-x-100 after:transition-transform">
            The Sound of the Underground
          </h1>
        </div>
      </motion.header>

      {/* Roster Section - Carousel */}
      <section id="roster" className="w-full max-w-7xl px-4 py-24">
        <div className="flex items-center gap-4 mb-16">
          <div className="h-[1px] flex-1 bg-dark-border" />
          <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-widest text-gold text-center">
            The Roster
          </h2>
          <div className="h-[1px] flex-1 bg-dark-border" />
        </div>

        <div className="relative w-full h-[500px] flex items-center justify-center overflow-hidden">
          {/* 3D Scene Container */}
          <div 
            className="relative w-full h-full flex items-center justify-center transition-all duration-700 ease-out"
            style={{ 
              perspective: '1200px',
              transformStyle: 'preserve-3d'
            }}
          >
            {/* The Rotating Platform */}
            <motion.div
              animate={{ rotateY: -currentIndex * anglePerItem }}
              transition={{ type: "spring", stiffness: 40, damping: 20 }}
              className="relative w-72 h-96"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {ARTISTS.map((artist, i) => {
                const rotationY = i * anglePerItem;
                const isActive = normalizedIndex(currentIndex) === i;
                return (
                  <motion.div
                    key={artist.name}
                    className="absolute inset-0 bg-dark-card border border-dark-border rounded-xl glow-on-hover flex flex-col items-center justify-center p-6 backface-hidden shadow-2xl transition-colors duration-300"
                    style={{
                      transform: `rotateY(${rotationY}deg) translateZ(400px)`,
                      transformStyle: 'preserve-3d',
                      borderColor: isActive ? 'rgba(212, 175, 55, 0.5)' : 'rgba(34, 34, 34, 1)'
                    }}
                  >
                    <div className="relative w-48 h-48 overflow-hidden rounded-lg mb-6 bg-black flex items-center justify-center shadow-inner">
                      <img
                        src={artist.image}
                        alt={artist.name}
                        className="w-full h-full object-contain"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-40" />
                    </div>
                    
                    <h3 className={`text-2xl font-bold mb-2 uppercase tracking-tight transition-colors ${isActive ? 'text-gold' : 'text-white/60'}`}>
                      {artist.name}
                    </h3>
                    <p className={`text-sm leading-relaxed max-w-[200px] text-center transition-opacity ${isActive ? 'opacity-100' : 'opacity-40'}`}>
                      {artist.description}
                    </p>
                    
                    <div className={`mt-4 flex items-center gap-2 text-xs transition-opacity ${isActive ? 'opacity-100 text-gold' : 'opacity-0'}`}>
                      <Users className="w-3 h-3" />
                      <span className="font-bold tracking-widest">MAD NOIZE ARTIST</span>
                    </div>

                    {/* Reflection/Glow base */}
                    {isActive && (
                      <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-32 h-2 bg-gold/20 blur-xl rounded-full" />
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* Navigation Arrows */}
          <button 
            onClick={prevSlide}
            className="absolute left-4 md:left-20 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-dark-card/80 backdrop-blur-md border border-dark-border flex items-center justify-center text-gold hover:bg-gold hover:text-black transition-all z-20 shadow-2xl group"
          >
            <ChevronLeft className="w-10 h-10 group-hover:-translate-x-1 transition-transform" />
          </button>
          
          <button 
            onClick={nextSlide}
            className="absolute right-4 md:right-20 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-dark-card/80 backdrop-blur-md border border-dark-border flex items-center justify-center text-gold hover:bg-gold hover:text-black transition-all z-20 shadow-2xl group"
          >
            <ChevronRight className="w-10 h-10 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Progress Indicator - Moved Outside */}
        <div className="flex justify-center gap-3 mt-12 px-6 py-3 rounded-full bg-black/40 backdrop-blur-sm border border-dark-border max-w-fit mx-auto">
          {ARTISTS.map((_, i) => (
            <button 
              key={i}
              onClick={() => goToDot(i)}
              className={`h-1.5 transition-all duration-500 rounded-full ${normalizedIndex(currentIndex) === i ? 'w-10 bg-gold shadow-[0_0_10px_rgba(212,175,55,0.5)]' : 'w-2 bg-white/20 hover:bg-white/40'}`}
            />
          ))}
        </div>
      </section>

      {/* Media Hub Section */}
      <section id="media" className="w-full bg-dark-card/50 py-24 border-y border-dark-border">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-12"
          >
          <h2 className="text-3xl font-bold uppercase tracking-widest text-gold mb-4">
              Media Hub
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Dive into the visual world of Mad Noize. Experience the noise through our latest Animated series by Tha Coop Media Group, music videos, studio sessions, and interludes.
            </p>
            <img 
              src="Tha Coop.png" 
              alt="Tha Coop" 
              className="w-72 md:w-96 mx-auto mb-8 drop-shadow-lg"
           />
          </motion.div>

          <div 
            className="relative group rounded-2xl overflow-hidden border border-dark-border bg-black aspect-video cursor-pointer"
            onClick={toggleVideo}
          >
            <video 
              ref={videoRef}
              src={driveVideo?.url ?? "CheeksCheeksCheeks.mp4"}
              loop 
              playsInline
              className="w-full h-full object-cover"
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
            >
              Your browser does not support the video tag.
            </video>
            
            <AnimatePresence>
              {!isVideoPlaying && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/50 flex items-center justify-center z-10"
                >
                  <div className="w-24 h-24 rounded-full bg-gold/90 flex items-center justify-center scale-90 group-hover:scale-100 transition-transform shadow-[0_0_30px_rgba(212,175,55,0.4)]">
                    <Play className="text-black fill-black ml-1 w-10 h-10" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent transition-opacity duration-500 ${isVideoPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
              <div className="absolute bottom-6 left-6 text-left">
                <div className="flex items-center gap-2 text-gold text-xs font-bold uppercase mb-1 tracking-widest">
                  <Video className="w-4 h-4" />
                  {driveVideo ? 'Google Drive Video' : 'Featured Content'}
                </div>
                <h4 className="text-xl font-bold text-white tracking-tight">
                  {driveVideo?.name ?? 'Cheeks Cheeks Cheeks'}
                </h4>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="w-full max-w-7xl px-4 py-24">
        <div className="flex flex-col items-center mb-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-widest text-gold mb-4">
            Our Services
          </h2>
          <p className="text-gray-400 max-w-xl">
            From the studio to the stage to the screen, we provide full-spectrum support for independent talent.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              title: "Music Production", 
              icon: <Music className="w-8 h-8" />, 
              desc: "World-class recording, mixing, and mastering by Da Arkatek and team." 
            },
            { 
              title: "Video Production", 
              icon: <Video className="w-8 h-8" />, 
              desc: "Cinematic music videos, documentaries, and social content curated by Tha Coop." 
            },
            { 
              title: "Artist Management", 
              icon: <Users className="w-8 h-8" />, 
              desc: "Strategic career planning, booking, and brand development for the elite." 
            }
          ].map((service, i) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-2xl bg-dark-card border border-dark-border hover:border-gold/30 transition-all text-center group"
            >
              <div className="w-16 h-16 rounded-2xl bg-black flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform text-gold shadow-lg shadow-gold/5">
                {service.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 tracking-tight">{service.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{service.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer / Contact */}
      <footer id="contact" className="w-full py-20 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
              <Music className="text-gold w-8 h-8" />
              <span className="font-display font-black text-2xl tracking-tighter uppercase">Mad Noize Ent</span>
            </div>
            <p className="text-gray-500 max-w-xs text-sm">
              Authentic sound from the heartbeat of the streets. Mad Noize Entertainment remains the vanguard of independent music.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-6">
            <div className="flex gap-4">
              <a href="#" className="w-12 h-12 rounded-full border border-dark-border flex items-center justify-center hover:bg-gold hover:border-gold hover:text-black transition-all">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="w-12 h-12 rounded-full border border-dark-border flex items-center justify-center hover:bg-gold hover:border-gold hover:text-black transition-all">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="mailto:contact@madnoize.com" className="w-12 h-12 rounded-full border border-dark-border flex items-center justify-center hover:bg-gold hover:border-gold hover:text-black transition-all">
                <Mail className="w-5 h-5" />
              </a>
            </div>
            <p className="text-xs text-gray-600 font-mono tracking-widest uppercase">
              &copy; {new Date().getFullYear()} MAD NOIZE ENTERTAINMENT. ALL RIGHTS RESERVED.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
