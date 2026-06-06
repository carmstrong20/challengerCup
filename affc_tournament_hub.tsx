import React, { useState, useEffect, useRef } from 'react';
import { 
  Trophy, 
  MapPin, 
  Clock, 
  Hotel, 
  Utensils, 
  ExternalLink, 
  ChevronRight, 
  Compass, 
  Coffee, 
  Sparkles, 
  Navigation, 
  Phone, 
  Flame, 
  ChevronDown, 
  Plus, 
  Check, 
  Send,
  RefreshCw,
  Search,
  Fuel,
  Info,
  Target
} from 'lucide-react';

// Custom SVG Logo: Red Shield with Bold AFFC Text
const AlleghenyLogo = ({ className, style }) => (
  <svg 
    viewBox="0 0 100 110" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    className={className} 
    style={style}
  >
    <path 
      d="M50 0 L92 12 V55 C92 82 50 108 50 108 C50 108 8 82 8 55 V12 L50 0Z" 
      fill="#DC2626" 
    />
    <text 
      x="50" 
      y="62" 
      textAnchor="middle" 
      fill="white" 
      style={{ 
        fontFamily: 'system-ui, -apple-system, sans-serif', 
        fontWeight: '900', 
        fontSize: '24px',
        letterSpacing: '-0.02em'
      }}
    >
      AFFC
    </text>
  </svg>
);

const App = () => {
  const [activeDay, setActiveDay] = useState('Friday');
  const [activeExploreCategory, setActiveExploreCategory] = useState('all');
  const [managerMode, setManagerMode] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiChat, setAiChat] = useState([
    { role: 'assistant', text: 'Hey Force families! I am your AFFC Assistant Coach AI. Ask me about tactical game plans, Westfield navigation, or scenarios to top Bracket A!' }
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Standings state saved to localStorage for interactive updates
  const [standings, setStandings] = useState(() => {
    const saved = localStorage.getItem('affc_standings');
    if (saved) return JSON.parse(saved);
    return [
      { team: 'Allegheny Force FC AFFC 2013 Girls', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, points: 0 },
      { team: 'North Shore FC NSFC 2013G ELITE', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, points: 0 },
      { team: 'FC Pride FC Pride Dynamo 2013 Girls Red', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, points: 0 },
      { team: 'River Surge FC River Surge 2013 Girls Blue', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, points: 0 }
    ];
  });

  const [games, setGames] = useState(() => {
    const saved = localStorage.getItem('affc_games');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'g1', home: 'Allegheny Force FC AFFC 2013 Girls', away: 'FC Pride FC Pride Dynamo 2013 Girls Red', homeScore: '', awayScore: '', played: false, date: 'June 12', time: '4:20 PM' },
      { id: 'g2', home: 'North Shore FC NSFC 2013G ELITE', away: 'River Surge FC River Surge 2013 Girls Blue', homeScore: '', awayScore: '', played: false, date: 'June 12', time: '4:20 PM' },
      { id: 'g3', home: 'North Shore FC NSFC 2013G ELITE', away: 'Allegheny Force FC AFFC 2013 Girls', homeScore: '', awayScore: '', played: false, date: 'June 13', time: '4:20 PM' },
      { id: 'g4', home: 'FC Pride FC Pride Dynamo 2013 Girls Red', away: 'River Surge FC River Surge 2013 Girls Blue', homeScore: '', awayScore: '', played: false, date: 'June 13', time: '4:20 PM' }
    ];
  });

  useEffect(() => {
    localStorage.setItem('affc_standings', JSON.stringify(standings));
  }, [standings]);

  useEffect(() => {
    localStorage.setItem('affc_games', JSON.stringify(games));
    recalculateStandings();
  }, [games]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiChat]);

  const recalculateStandings = () => {
    const freshStandings = [
      { team: 'Allegheny Force FC AFFC 2013 Girls', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, points: 0 },
      { team: 'North Shore FC NSFC 2013G ELITE', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, points: 0 },
      { team: 'FC Pride FC Pride Dynamo 2013 Girls Red', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, points: 0 },
      { team: 'River Surge FC River Surge 2013 Girls Blue', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, points: 0 }
    ];

    games.forEach(g => {
      if (g.played && g.homeScore !== '' && g.awayScore !== '') {
        const hs = parseInt(g.homeScore);
        const as = parseInt(g.awayScore);

        const homeTeam = freshStandings.find(t => t.team === g.home);
        const awayTeam = freshStandings.find(t => t.team === g.away);

        if (homeTeam && awayTeam) {
          homeTeam.played += 1;
          awayTeam.played += 1;
          homeTeam.gf += hs;
          homeTeam.ga += as;
          awayTeam.gf += as;
          awayTeam.ga += hs;

          if (hs > as) {
            homeTeam.won += 1;
            homeTeam.points += 3;
            awayTeam.lost += 1;
          } else if (as > hs) {
            awayTeam.won += 1;
            awayTeam.points += 3;
            homeTeam.lost += 1;
          } else {
            homeTeam.drawn += 1;
            awayTeam.drawn += 1;
            homeTeam.points += 1;
            awayTeam.points += 1;
          }
        }
      }
    });

    // Sort by points, then goal diff (GF - GA), then Goals For
    freshStandings.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      const diffA = a.gf - a.ga;
      const diffB = b.gf - b.ga;
      if (diffB !== diffA) return diffB - diffA;
      return b.gf - a.gf;
    });

    setStandings(freshStandings);
  };

  const handleScoreChange = (id, field, value) => {
    setGames(prev => prev.map(g => {
      if (g.id === id) {
        const updated = { ...g, [field]: value };
        if (updated.homeScore !== '' && updated.awayScore !== '') {
          updated.played = true;
        } else {
          updated.played = false;
        }
        return updated;
      }
      return g;
    }));
  };

  const resetTournamentSim = () => {
    setGames([
      { id: 'g1', home: 'Allegheny Force FC AFFC 2013 Girls', away: 'FC Pride FC Pride Dynamo 2013 Girls Red', homeScore: '', awayScore: '', played: false, date: 'June 12', time: '4:20 PM' },
      { id: 'g2', home: 'North Shore FC NSFC 2013G ELITE', away: 'River Surge FC River Surge 2013 Girls Blue', homeScore: '', awayScore: '', played: false, date: 'June 12', time: '4:20 PM' },
      { id: 'g3', home: 'North Shore FC NSFC 2013G ELITE', away: 'Allegheny Force FC AFFC 2013 Girls', homeScore: '', awayScore: '', played: false, date: 'June 13', time: '4:20 PM' },
      { id: 'g4', home: 'FC Pride FC Pride Dynamo 2013 Girls Red', away: 'River Surge FC River Surge 2013 Girls Blue', homeScore: '', awayScore: '', played: false, date: 'June 13', time: '4:20 PM' }
    ]);
  };

  // Google Maps Universal Deep Link
  const getMapUrl = (dest) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}&travelmode=driving`;

  const hotelDetails = {
    name: "Wyndham Westfield",
    address: "18592 Carousel Ln, Westfield, IN 46074",
    phone: "317-896-3000",
    url: "https://maps.app.goo.gl/pYD2PULxzqABmqHeA"
  };

  const itinerary = {
    Friday: [
      {
        id: 1,
        time: "11:00 AM",
        type: "Check-in",
        title: "Wyndham Westfield Check-In",
        location: hotelDetails.address,
        icon: <Hotel className="w-5 h-5 text-red-600" />,
        details: "Official base camp. Located minutes from the Grand Park facility. Get settled in and prepare for the 4:20 PM match.",
        links: [
          { label: "Navigate", url: getMapUrl(hotelDetails.address) },
          { label: "Wyndham Map Link", url: hotelDetails.url }
        ]
      },
      {
        id: 2,
        time: "3:40 PM",
        type: "Warm-up",
        title: "Arrival at Grand Park - Field #20",
        location: "19000 Grand Park Blvd, Westfield, IN",
        icon: <Clock className="w-5 h-5 text-neutral-600" />,
        details: "Players must be fully suited, warmed up, and ready. Bring both white and red kits."
      },
      {
        id: 3,
        time: "4:20 PM",
        type: "Soccer",
        title: "Match #8: vs. FC Pride Dynamo 2013 Red",
        location: "Grand Park - Field #20",
        icon: <Trophy className="w-5 h-5 text-red-600 animate-pulse" />,
        details: "Challenger Cup Opening Match. Let's make a statement!",
        links: [
          { label: "Grand Park Route", url: getMapUrl("19000 Grand Park Blvd, Westfield, IN 46074") }
        ]
      },
      {
        id: 4,
        time: "6:30 PM",
        type: "Social",
        title: "Team Dinner & Social Gathering",
        location: "Birdies Sports Bar & Grill (Highly Recommended)",
        icon: <Utensils className="w-5 h-5 text-neutral-600" />,
        details: "Gather the girls and parents to celebrate a great first day. Birdies features a great outdoor deck and 36 holes of premium mini-golf.",
        links: [
          { label: "Navigate to Birdies", url: getMapUrl("Birdies, Westfield, IN") }
        ]
      }
    ],
    Saturday: [
      {
        id: 5,
        time: "9:00 AM",
        type: "Gathering",
        title: "Team Breakfast: Titus Bakery & Deli",
        location: "17471 Wheeler Rd, Westfield, IN 46074",
        icon: <Coffee className="w-5 h-5 text-red-600" />,
        details: "Fuel up for the day with famous award-winning donuts, breakfast sandwiches, and fresh locally brewed coffee.",
        links: [
          { label: "Navigate", url: getMapUrl("Titus Bakery, Wheeler Rd, Westfield, IN") }
        ]
      },
      {
        id: 6,
        time: "11:00 AM - 2:30 PM",
        type: "Downtime",
        title: "Free Time & Team Activities",
        location: "Westfield Area / Carmel",
        icon: <Compass className="w-5 h-5 text-neutral-600" />,
        details: "Explore local entertainment before evening prep. Great nearby activities include Koteewi Aerial Park or Topgolf in nearby Fishers.",
        links: [
          { label: "Navigate to Topgolf", url: getMapUrl("Topgolf, Fishers, IN") }
        ]
      },
      {
        id: 7,
        time: "3:40 PM",
        type: "Warm-up",
        title: "Match 2 Pre-game Warmup",
        location: "Grand Park - Field #20",
        icon: <Clock className="w-5 h-5 text-neutral-600" />,
        details: "Assemble on Field #20. Stay hydrated, high energy."
      },
      {
        id: 8,
        time: "4:20 PM",
        type: "Soccer",
        title: "Match #12: vs. North Shore FC 2013G ELITE",
        location: "Grand Park - Field #20",
        icon: <Trophy className="w-5 h-5 text-red-600" />,
        details: "Critical bracket matchup on turf GP #20. High impact, high speed.",
        links: [
          { label: "Live Standings", url: "#standings" }
        ]
      }
    ],
    Sunday: [
      {
        id: 9,
        time: "8:00 AM",
        type: "Checkout",
        title: "Wyndham Westfield Checkout",
        location: hotelDetails.address,
        icon: <Hotel className="w-5 h-5 text-neutral-600" />,
        details: "Pack up and coordinate final day transportation. Good luck Force!"
      },
      {
        id: 10,
        time: "TBD",
        type: "Soccer",
        title: "Bracket A Finals / Playoff Match",
        location: "Grand Park - Fields TBD",
        icon: <Trophy className="w-5 h-5 text-red-600 animate-pulse" />,
        details: "Consolation or Final matches based on Friday & Saturday standings. Check GotSport live updates."
      }
    ]
  };

  const localPlaces = [
    { name: "Birdies Mini Golf & Grill", category: "fun", desc: "Awesome 36-hole miniature golf with a beautiful sports bar & restaurant right next to Grand Park.", location: "632 E State Rd 32, Westfield, IN" },
    { name: "Grindstone on the Monon", category: "food", desc: "Local premium favorite serving amazing craft burgers, local steaks, and classic Indiana cuisine.", location: "17470 Wheeler Rd, Westfield, IN" },
    { name: "Big Hoffa's Free-Style BBQ", category: "food", desc: "Famous pirate-themed BBQ joint serving legendary smoked brisket, ribs, and pulled pork.", location: "800 E State Rd 32, Westfield, IN" },
    { name: "Titus Bakery and Deli", category: "coffee", desc: "Award-winning donuts, savory breakfast bagels, and top-tier coffee right outside Grand Park.", location: "17471 Wheeler Rd, Westfield, IN" },
    { name: "Topgolf Fishers", category: "fun", desc: "High-tech driving range bays and multi-level party setup about 20 minutes from the hotel.", location: "9200 E 116th St, Fishers, IN" },
    { name: "Speedway Gas Station", category: "gas", desc: "Spacious, high-capacity gas and convenience store located immediately off SR-32 for quick refills.", location: "18591 Wheeler Rd, Westfield, IN" },
    { name: "Casey's General Store", category: "gas", desc: "Premium gas and famous midwest breakfast pizza. Fast lanes for traveling team vans.", location: "1700 Wheeler Rd, Westfield, IN" }
  ];

  const handleAiCall = async () => {
    if (!aiInput.trim()) return;
    const userMsg = aiInput;
    setAiChat(prev => [...prev, { role: 'user', text: userMsg }]);
    setAiInput('');
    setAiLoading(true);

    try {
      const systemPrompt = `You are the AFFC 2013 Girls Assistant Coach and Local Scout. You help Allegheny Force FC families with the Grand Park Tournament.
We are staying at Wyndham Westfield (18592 Carousel Ln, Westfield, IN 46074).
We play vs. FC Pride Red on Friday at 4:20 PM on GP #20, and vs. North Shore FC on Saturday at 4:20 PM on GP #20.
Provide tactical, encouraging coaching tips, scenario calculations, or recommend best local food/coffee options like Birdies, Grindstone, Titus, etc. Keep answers engaging and concise (max 4 lines). Always end with a fun rallying cry!`;

      // Call non-streaming API
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: userMsg }] }],
          systemInstruction: { parts: [{ text: systemPrompt }] }
        })
      });

      if (!response.ok) throw new Error("API call failed");
      const result = await response.json();
      const text = result.candidates?.[0]?.content?.parts?.[0]?.text || "Coach got lost on the Monon trail! Try again.";
      setAiChat(prev => [...prev, { role: 'assistant', text }]);
    } catch (e) {
      setAiChat(prev => [...prev, { role: 'assistant', text: "Scout connection dropped. Check system coordinates or try again!" }]);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#111827] font-sans pb-32">
      {/* Premium Hero Section */}
      <header className="relative bg-[#0d0d0d] text-white overflow-hidden py-16 px-6">
        <div className="absolute right-[-30px] top-[-30px] opacity-[0.04] pointer-events-none transform rotate-12">
          <AlleghenyLogo className="w-80 h-80" />
        </div>
        
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg p-2">
              <AlleghenyLogo className="w-full h-full" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-red-600 text-[10px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md">2013 Girls</span>
                <span className="text-xs text-neutral-400 font-bold tracking-wider">CHALLENGER CUP</span>
              </div>
              <h1 className="text-3xl font-black tracking-tight uppercase md:text-4xl text-white">Grand Park Hub</h1>
              <p className="text-neutral-400 font-medium text-sm flex items-center gap-1 mt-1">
                <MapPin size={14} className="text-red-600" /> Westfield, IN • June 12 – 14, 2026
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest text-right">ALLEGHENY FORCE FC</span>
            <div className="bg-neutral-900 border border-neutral-800 text-white rounded-xl p-3 flex items-center gap-3">
              <Hotel size={20} className="text-red-500" />
              <div>
                <div className="text-xs font-bold text-neutral-400 uppercase">Wyndham Westfield</div>
                <div className="text-xs text-neutral-200 font-medium">18592 Carousel Ln</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-6 py-10 space-y-16">
        
        {/* Navigation Tabs for Itinerary Days */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
              <Clock className="text-red-600" size={20} /> Event Timeline
            </h2>
            <div className="flex gap-1.5 bg-neutral-100 p-1.5 rounded-xl">
              {['Friday', 'Saturday', 'Sunday'].map((day) => (
                <button
                  key={day}
                  onClick={() => setActiveDay(day)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    activeDay === day 
                      ? 'bg-black text-white shadow-md' 
                      : 'text-neutral-500 hover:text-black'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-neutral-200/80 rounded-3xl p-6 md:p-8 shadow-sm space-y-8">
            {itinerary[activeDay].map((item, idx) => (
              <div key={item.id} className="group relative pl-10 border-l-2 border-neutral-100 last:border-0 hover:border-black transition-all pb-8 last:pb-0">
                {/* Timeline Node */}
                <div className={`absolute -left-[11px] top-0 w-5 h-5 rounded-full border-4 border-white shadow-md transition-all group-hover:scale-125 ${
                  item.type === 'Soccer' ? 'bg-red-600' : 'bg-neutral-800'
                }`} />

                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                      <span>{item.time}</span>
                      <span>•</span>
                      <span>{item.type}</span>
                    </div>
                    <h3 className="text-xl font-bold group-hover:text-red-600 transition-colors">{item.title}</h3>
                    <p className="text-neutral-500 text-sm leading-relaxed max-w-xl">{item.details}</p>
                    
                    <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-400">
                      <MapPin size={13} className="text-red-600" /> {item.location}
                    </div>

                    {item.links && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {item.links.map((link, lIdx) => (
                          <a
                            key={lIdx}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                              link.label === 'Navigate' 
                                ? 'bg-black text-white border-black hover:bg-neutral-800' 
                                : 'bg-white text-neutral-700 border-neutral-200 hover:border-black'
                            }`}
                          >
                            {link.label} <ExternalLink size={11} />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-neutral-400 group-hover:text-black group-hover:border-black transition-all hidden md:block">
                    {item.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Live Standing & GotSport Simulator */}
        <section id="standings" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                <Trophy className="text-red-600" size={20} /> Live Standings & GotSport Simulator
              </h2>
              <p className="text-xs text-neutral-400 mt-1">Bracket A (13U Girls). Recalculates dynamically as you update scores below!</p>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setManagerMode(!managerMode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                  managerMode 
                    ? 'bg-red-50 text-red-600 border-red-200' 
                    : 'bg-white text-neutral-700 border-neutral-200 hover:border-black'
                }`}
              >
                {managerMode ? '✓ Exit Edit Mode' : '✏️ Enter Live Scores'}
              </button>
              <a 
                href="https://system.gotsport.com/org_event/events/52608/schedules?group=479142" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black text-white text-xs font-bold rounded-lg hover:bg-neutral-800 transition-all"
              >
                Official GotSport <ExternalLink size={12} />
              </a>
            </div>
          </div>

          <div className="bg-white border border-neutral-200/80 rounded-3xl overflow-hidden shadow-sm">
            {/* Real-time Simulated Standings Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-neutral-50 border-b border-neutral-100 text-[10px] font-black uppercase tracking-wider text-neutral-400">
                    <th className="py-4 px-6">Team</th>
                    <th className="py-4 px-4 text-center">GP</th>
                    <th className="py-4 px-4 text-center">W</th>
                    <th className="py-4 px-4 text-center">D</th>
                    <th className="py-4 px-4 text-center">L</th>
                    <th className="py-4 px-4 text-center">GF</th>
                    <th className="py-4 px-4 text-center">GA</th>
                    <th className="py-4 px-6 text-center text-black">PTS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-sm">
                  {standings.map((t, idx) => {
                    const isAFFC = t.team.includes('Allegheny');
                    return (
                      <tr key={idx} className={`hover:bg-neutral-50/50 transition-all ${isAFFC ? 'bg-red-50/30 font-bold' : ''}`}>
                        <td className="py-4 px-6 flex items-center gap-3">
                          <span className="text-xs font-black text-neutral-400 w-4">{idx + 1}</span>
                          <span className={isAFFC ? 'text-red-700' : 'text-neutral-800'}>{t.team}</span>
                        </td>
                        <td className="py-4 px-4 text-center text-neutral-600">{t.played}</td>
                        <td className="py-4 px-4 text-center text-neutral-600">{t.won}</td>
                        <td className="py-4 px-4 text-center text-neutral-600">{t.drawn}</td>
                        <td className="py-4 px-4 text-center text-neutral-600">{t.lost}</td>
                        <td className="py-4 px-4 text-center text-neutral-600">{t.gf}</td>
                        <td className="py-4 px-4 text-center text-neutral-600">{t.ga}</td>
                        <td className="py-4 px-6 text-center font-black text-black">{t.points}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Score Match Simulator section */}
            <div className="p-6 bg-neutral-50 border-t border-neutral-100 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-neutral-400">Match Scores (Simulator)</h4>
                {managerMode && (
                  <button 
                    onClick={resetTournamentSim}
                    className="text-[10px] font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
                  >
                    <RefreshCw size={10} /> Reset Scores
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {games.map((g) => (
                  <div key={g.id} className="bg-white p-4 rounded-2xl border border-neutral-100 flex flex-col justify-between gap-3 shadow-sm">
                    <div className="flex items-center justify-between text-[10px] font-bold text-neutral-400 uppercase">
                      <span>{g.date} • {g.time}</span>
                      <span className="bg-neutral-100 px-2 py-0.5 rounded text-[8px]">Group Play</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-bold ${g.home.includes('Allegheny') ? 'text-red-600' : 'text-neutral-700'}`}>
                          {g.home.split(' ').slice(0, 3).join(' ')}
                        </span>
                        {managerMode ? (
                          <input 
                            type="number" 
                            value={g.homeScore} 
                            placeholder="0"
                            onChange={(e) => handleScoreChange(g.id, 'homeScore', e.target.value)}
                            className="w-12 text-center border border-neutral-200 rounded-lg py-1 font-bold text-xs"
                          />
                        ) : (
                          <span className="font-bold text-xs bg-neutral-50 px-2 py-1 rounded">{g.homeScore === '' ? '-' : g.homeScore}</span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-bold ${g.away.includes('Allegheny') ? 'text-red-600' : 'text-neutral-700'}`}>
                          {g.away.split(' ').slice(0, 3).join(' ')}
                        </span>
                        {managerMode ? (
                          <input 
                            type="number" 
                            value={g.awayScore} 
                            placeholder="0"
                            onChange={(e) => handleScoreChange(g.id, 'awayScore', e.target.value)}
                            className="w-12 text-center border border-neutral-200 rounded-lg py-1 font-bold text-xs"
                          />
                        ) : (
                          <span className="font-bold text-xs bg-neutral-50 px-2 py-1 rounded">{g.awayScore === '' ? '-' : g.awayScore}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* AI Assistant Coach */}
        <section className="bg-white border border-neutral-200/80 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 text-red-600 rounded-xl">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="font-black text-lg uppercase tracking-tight">AI Assistant & Tactical Scout</h3>
                <p className="text-xs text-neutral-400">Powered by Gemini. Strategy maps, standings analysis, and motivational talks.</p>
              </div>
            </div>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          </div>

          <div className="h-48 overflow-y-auto border border-neutral-100 rounded-2xl p-4 bg-neutral-50/50 space-y-4">
            {aiChat.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-2xl text-xs max-w-[80%] leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-black text-white rounded-tr-none' 
                    : 'bg-white border border-neutral-200/60 text-neutral-800 shadow-sm rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {aiLoading && (
              <div className="flex justify-start">
                <div className="p-3 bg-white border border-neutral-200/60 rounded-2xl rounded-tl-none text-xs text-neutral-400 flex items-center gap-2">
                  <span className="animate-spin text-red-500">⏳</span> Coach is drawing a play on the whiteboard...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="flex gap-2">
            <input 
              type="text" 
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAiCall(); }}
              placeholder="Ask Coach: 'Tactics for FC Pride' or 'Scenario to win group'..."
              className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-black transition-all"
            />
            <button 
              onClick={handleAiCall}
              className="bg-black text-white px-5 py-3 rounded-xl flex items-center justify-center hover:bg-neutral-800 transition-all shadow-sm"
            >
              <Send size={14} />
            </button>
          </div>
        </section>

        {/* Explore Local scout and maps */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                <Compass className="text-red-600" size={20} /> Grand Park Field & Amenities Map
              </h2>
              <p className="text-xs text-neutral-400 mt-1">Carefully selected high-impact food, fuel, coffee, and activity coordinates.</p>
            </div>
            
            <div className="flex flex-wrap gap-1 bg-neutral-100 p-1 rounded-xl self-start sm:self-center">
              {[
                { label: 'All', val: 'all' },
                { label: 'Food', val: 'food' },
                { label: 'Coffee', val: 'coffee' },
                { label: 'Gas', val: 'gas' },
                { label: 'Fun', val: 'fun' }
              ].map((cat) => (
                <button
                  key={cat.val}
                  onClick={() => setActiveExploreCategory(cat.val)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeExploreCategory === cat.val 
                      ? 'bg-black text-white shadow-sm' 
                      : 'text-neutral-500 hover:text-black'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {localPlaces
              .filter(p => activeExploreCategory === 'all' || p.category === activeExploreCategory)
              .map((place, idx) => (
                <div key={idx} className="bg-white border border-neutral-200/80 p-6 rounded-3xl flex flex-col justify-between gap-4 hover:shadow-md transition-all group">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        place.category === 'food' ? 'bg-orange-100 text-orange-700' :
                        place.category === 'coffee' ? 'bg-amber-100 text-amber-700' :
                        place.category === 'gas' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {place.category}
                      </span>
                      {place.category === 'coffee' && <Coffee size={14} className="text-amber-600" />}
                      {place.category === 'gas' && <Fuel size={14} className="text-blue-600" />}
                      {place.category === 'fun' && <Target size={14} className="text-red-600" />}
                    </div>
                    <h4 className="font-bold text-lg group-hover:text-red-600 transition-colors">{place.name}</h4>
                    <p className="text-xs text-neutral-500 leading-relaxed">{place.desc}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-neutral-50 pt-4">
                    <span className="text-[10px] text-neutral-400 font-semibold truncate max-w-[180px]">{place.location}</span>
                    <a 
                      href={getMapUrl(place.name + ", " + place.location)} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-black text-black hover:text-red-600 uppercase tracking-wider"
                    >
                      Route <Navigation size={12} className="text-red-600" />
                    </a>
                  </div>
                </div>
              ))}
          </div>
        </section>

      </main>

      {/* Floating Sticky Navigation Bar - Ultimate Mobile Experience */}
      <footer className="fixed bottom-4 left-4 right-4 bg-black text-white rounded-3xl shadow-2xl p-4 md:p-5 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between px-2">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center p-1.5 overflow-hidden">
              <AlleghenyLogo className="w-full h-full" />
            </div>
            <div className="hidden sm:block">
              <div className="text-[10px] font-black uppercase tracking-widest text-white/40">AFFC Force 13G</div>
              <span className="text-xs font-bold uppercase tracking-tight">Grand Park Elite</span>
            </div>
          </div>
          <div className="flex gap-6 sm:gap-10">
             <a href={`tel:${hotelDetails.phone}`} className="flex flex-col items-center gap-1 group">
               <Phone size={20} className="text-white/60 group-hover:text-white transition-colors" />
               <span className="text-[8px] font-black uppercase tracking-tighter text-white/60 group-hover:text-white">Wyndham</span>
             </a>
             <a href={getMapUrl(hotelDetails.address)} target="_blank" className="flex flex-col items-center gap-1 group">
               <Hotel size={20} className="text-white/60 group-hover:text-white transition-colors" />
               <span className="text-[8px] font-black uppercase tracking-tighter text-white/60 group-hover:text-white">Hotel Map</span>
             </a>
             <button onClick={() => window.print()} className="flex flex-col items-center gap-1 group">
               <ExternalLink size={20} className="text-white/60 group-hover:text-white transition-colors" />
               <span className="text-[8px] font-black uppercase tracking-tighter text-white/60 group-hover:text-white">Print PDF</span>
             </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;