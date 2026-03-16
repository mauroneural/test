import React, { useState, useEffect, useCallback } from "react";
import "./styles.css";

// ============================================================
// CONSTANTS & STORAGE KEYS
// ============================================================
const STORAGE_KEYS = {
  FAVORITES: "restaurantai_favorites",
  PROFILE: "restaurantai_profile",
  HISTORY: "restaurantai_history",
  ONBOARDED: "restaurantai_onboarded",
};

// ============================================================
// MOCK RESTAURANT GENERATOR
// REPLACE with Google Places API call:
// GET https://maps.googleapis.com/maps/api/place/nearbysearch/json
// params: location={lat},{lng}&radius=1500&type=restaurant&keyword={query}&key=API_KEY
// ============================================================
function generateMockRestaurants(query, lat, lng) {
  const cuisineMap = {
    italian: ["pasta", "pizza", "italia", "toscana", "italiano", "italiana"],
    japanese: ["sushi", "ramen", "japón", "japones", "japonés", "japon"],
    mexican: ["tacos", "mexicano", "burritos", "guacamole", "mexicana"],
    chinese: ["chino", "china", "wok", "dim sum"],
    argentinian: ["parrilla", "asado", "bife", "argentino", "carne", "argentina"],
    cafe: ["café", "cafe", "coffee", "desayuno", "brunch", "merienda"],
    pizza: ["pizzeria", "pizzería"],
    mediterranean: ["mediterráneo", "griego", "falafel", "mediterraneo"],
  };

  let detectedCuisine = "varied";
  const lowerQuery = query.toLowerCase();
  for (const [cuisine, keywords] of Object.entries(cuisineMap)) {
    if (keywords.some((k) => lowerQuery.includes(k))) {
      detectedCuisine = cuisine;
      break;
    }
  }
  // Handle standalone pizza keyword
  if (lowerQuery.includes("pizza") && detectedCuisine === "varied") {
    detectedCuisine = "italian";
  }

  const restaurantTemplates = {
    italian: [
      { name: "La Trattoria Roma", cuisine: "Italiana", price: "$$", rating: 4.6 },
      { name: "Pasta & Vino", cuisine: "Italiana", price: "$$$", rating: 4.8 },
      { name: "Il Forno", cuisine: "Italiana", price: "$$", rating: 4.3 },
      { name: "Osteria del Corso", cuisine: "Italiana", price: "$$$", rating: 4.7 },
      { name: "Pizza Napoli", cuisine: "Pizzería", price: "$", rating: 4.4 },
    ],
    japanese: [
      { name: "Sakura Sushi", cuisine: "Japonesa", price: "$$$", rating: 4.7 },
      { name: "Ramen House", cuisine: "Japonesa", price: "$$", rating: 4.5 },
      { name: "Nori Roll", cuisine: "Japonesa", price: "$$", rating: 4.4 },
      { name: "Tokyo Express", cuisine: "Japonesa", price: "$", rating: 4.2 },
      { name: "Yakitori Bar", cuisine: "Japonesa", price: "$$", rating: 4.6 },
    ],
    argentinian: [
      { name: "La Parrilla del Sur", cuisine: "Argentina", price: "$$", rating: 4.8 },
      { name: "El Asador", cuisine: "Parrilla", price: "$$$", rating: 4.9 },
      { name: "Don Bife", cuisine: "Argentina", price: "$$", rating: 4.6 },
      { name: "La Esquina Criolla", cuisine: "Argentina", price: "$", rating: 4.5 },
      { name: "Chimichurri & Co", cuisine: "Parrilla", price: "$$", rating: 4.7 },
    ],
    cafe: [
      { name: "Café del Centro", cuisine: "Cafetería", price: "$", rating: 4.5 },
      { name: "The Brew Lab", cuisine: "Café", price: "$", rating: 4.6 },
      { name: "Tostado Café", cuisine: "Cafetería", price: "$", rating: 4.7 },
      { name: "Brunch Club", cuisine: "Desayunos", price: "$$", rating: 4.4 },
      { name: "Croissant & Co", cuisine: "Pastelería", price: "$", rating: 4.5 },
    ],
    mexican: [
      { name: "El Taco Loco", cuisine: "Mexicana", price: "$", rating: 4.4 },
      { name: "Cantina del Sol", cuisine: "Mexicana", price: "$$", rating: 4.6 },
      { name: "Guacamole", cuisine: "Mexicana", price: "$$", rating: 4.5 },
      { name: "Tacos & More", cuisine: "Mexicana", price: "$", rating: 4.3 },
      { name: "La Hacienda", cuisine: "Mexicana", price: "$$$", rating: 4.7 },
    ],
    chinese: [
      { name: "Dragon Palace", cuisine: "China", price: "$$", rating: 4.3 },
      { name: "Golden Wok", cuisine: "China", price: "$", rating: 4.1 },
      { name: "Dim Sum House", cuisine: "China", price: "$$", rating: 4.5 },
      { name: "Shanghai Garden", cuisine: "China", price: "$$", rating: 4.4 },
      { name: "Lucky Panda", cuisine: "China", price: "$", rating: 4.2 },
    ],
    mediterranean: [
      { name: "Agora", cuisine: "Mediterránea", price: "$$", rating: 4.6 },
      { name: "El Olivo", cuisine: "Mediterránea", price: "$$$", rating: 4.7 },
      { name: "Falafel & Co", cuisine: "Mediterránea", price: "$", rating: 4.4 },
      { name: "Mykonos", cuisine: "Griega", price: "$$", rating: 4.5 },
      { name: "Casa Tahini", cuisine: "Mediterránea", price: "$$", rating: 4.6 },
    ],
    varied: [
      { name: "Bistró Moderno", cuisine: "Internacional", price: "$$", rating: 4.5 },
      { name: "Food Market", cuisine: "Variada", price: "$", rating: 4.3 },
      { name: "El Refugio", cuisine: "Mediterránea", price: "$$", rating: 4.6 },
      { name: "Urban Kitchen", cuisine: "Fusión", price: "$$", rating: 4.4 },
      { name: "La Plaza", cuisine: "Argentina", price: "$$", rating: 4.7 },
    ],
  };

  const templates = restaurantTemplates[detectedCuisine] || restaurantTemplates.varied;
  const hours = new Date().getHours();
  const isLunchTime = hours >= 12 && hours <= 15;
  const isDinnerTime = hours >= 19 && hours <= 23;
  const streets = ["Av. Corrientes", "Calle Florida", "Av. Santa Fe", "Lavalle", "Av. de Mayo"];

  return templates.map((t, i) => {
    const distance = parseFloat((0.2 + Math.random() * 1.8).toFixed(1));
    return {
      id: i + 1,
      ...t,
      distance,
      walkingTime: Math.floor(distance * 12 + Math.random() * 5),
      drivingTime: Math.floor(distance * 3 + Math.random() * 4 + 2),
      isOpen: Math.random() > 0.2,
      reviewCount: Math.floor(50 + Math.random() * 500),
      address: `${streets[i % streets.length]} ${Math.floor(100 + Math.random() * 900)}`,
      // Google Maps search URL for this restaurant near the user's coordinates
      mapsUrl: `https://www.google.com/maps/search/${encodeURIComponent(t.name)}/@${lat},${lng},15z`,
      highlight: isLunchTime
        ? "Popular a esta hora para almorzar"
        : isDinnerTime
        ? "Ideal para cenar esta noche"
        : "Muy bien valorado",
    };
  });
}

// ============================================================
// AI RESPONSE GENERATOR
// REPLACE with real AI API call, e.g.:
// POST https://api.openai.com/v1/chat/completions
// headers: { Authorization: `Bearer ${API_KEY}` }
// body: { model: "gpt-4o-mini", messages: [...], ... }
// ============================================================
function generateAIResponse(query, profile) {
  const favName = profile.favorites && profile.favorites.length > 0 ? profile.favorites[0] : null;
  const responses = [
    favName
      ? `¡Perfecto! Sé que te gustan lugares como "${favName}", así que busqué opciones similares cerca tuyo 😊`
      : `¡Entendido! Busqué las mejores opciones cerca tuyo basándome en lo que pediste 😊`,
    `Analizando tu pedido y tu perfil de gustos, te armé una selección personalizada. ¡Todos tienen muy buenas reseñas!`,
    `Encontré 5 opciones que se ajustan a "${query}". Están ordenadas por puntuación y relevancia para vos.`,
    `¡Excelente elección! Acá tenés 5 sugerencias ordenadas por distancia y calificación en Google Maps.`,
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}

// ============================================================
// MAIN APP
// ============================================================
const App = () => {
  const [screen, setScreen] = useState("splash");
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [profile, setProfile] = useState({ favorites: [], preferences: [], history: [] });
  const [favInput, setFavInput] = useState("");
  const [query, setQuery] = useState("");
  const [aiMessage, setAIMessage] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [showRating, setShowRating] = useState(false);
  const [ratingRestaurant, setRatingRestaurant] = useState(null);
  const [conversationHistory, setConversationHistory] = useState([]);

  // Load profile from localStorage on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
    const isOnboarded = localStorage.getItem(STORAGE_KEYS.ONBOARDED);
    const savedFavorites = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    const savedHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);

    let loadedProfile = { favorites: [], preferences: [], history: [] };
    if (savedProfile) {
      try { loadedProfile = { ...loadedProfile, ...JSON.parse(savedProfile) }; } catch (_) {}
    }
    if (savedFavorites) {
      try { loadedProfile.favorites = JSON.parse(savedFavorites); } catch (_) {}
    }
    if (savedHistory) {
      try { loadedProfile.history = JSON.parse(savedHistory); } catch (_) {}
    }
    setProfile(loadedProfile);

    setTimeout(() => {
      setScreen(isOnboarded ? "home" : "onboarding");
    }, 2000);
  }, []);

  // Get GPS location
  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("Tu navegador no soporta geolocalización");
      // Fallback: Buenos Aires city center
      setLocation({ lat: -34.6037, lng: -58.3816 });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationError(null);
      },
      () => {
        setLocationError("Usando ubicación aproximada.");
        setLocation({ lat: -34.6037, lng: -58.3816 });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => {
    if (screen === "home") {
      getLocation();
    }
  }, [screen, getLocation]);

  const saveProfile = useCallback((updatedProfile) => {
    setProfile(updatedProfile);
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updatedProfile));
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updatedProfile.favorites));
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updatedProfile.history));
  }, []);

  // ── ONBOARDING ──────────────────────────────────────────────
  const handleAddFavorite = useCallback(() => {
    if (!favInput.trim()) return;
    const newFavorites = [...profile.favorites, favInput.trim()];
    const updated = { ...profile, favorites: newFavorites };
    saveProfile(updated);
    setFavInput("");
    if (newFavorites.length >= 5) {
      localStorage.setItem(STORAGE_KEYS.ONBOARDED, "true");
      setScreen("home");
    }
  }, [favInput, profile, saveProfile]);

  const skipOnboarding = () => {
    localStorage.setItem(STORAGE_KEYS.ONBOARDED, "true");
    setScreen("home");
  };

  // ── SEARCH ──────────────────────────────────────────────────
  // Accepts an explicit text so chips can bypass state timing
  const runSearch = useCallback((searchText, currentProfile) => {
    if (!searchText.trim()) return;
    setIsThinking(true);
    setQuery("");

    const userMsg = { role: "user", text: searchText };
    setConversationHistory((prev) => {
      const updated = [...prev, userMsg];
      return updated;
    });

    setTimeout(() => {
      const lat = location?.lat ?? -34.6037;
      const lng = location?.lng ?? -58.3816;
      const results = generateMockRestaurants(searchText, lat, lng);
      const aiReply = generateAIResponse(searchText, currentProfile);

      setConversationHistory((prev) => [...prev, { role: "ai", text: aiReply }]);
      setAIMessage(aiReply);
      setRestaurants(results);
      setIsThinking(false);

      const historyEntry = {
        date: new Date().toISOString(),
        query: searchText,
        results: results.map((r) => r.name),
      };
      const updatedProfile = {
        ...currentProfile,
        history: [historyEntry, ...(currentProfile.history || [])].slice(0, 20),
        preferences: [...new Set([...(currentProfile.preferences || []), searchText])].slice(0, 50),
      };
      saveProfile(updatedProfile);
      setScreen("suggestions");
    }, 1800);
  }, [location, saveProfile]);

  const handleSearch = useCallback(() => {
    if (!query.trim()) return;
    runSearch(query, profile);
  }, [query, profile, runSearch]);

  const handleChipSearch = useCallback((chipText) => {
    runSearch(chipText, profile);
  }, [profile, runSearch]);

  // ── SELECT RESTAURANT ───────────────────────────────────────
  const handleSelectRestaurant = (restaurant) => {
    setSelectedRestaurant(restaurant);
    setScreen("route");
  };

  // ── SELECT ROUTE ────────────────────────────────────────────
  const handleSelectRoute = (mode) => {
    setSelectedRoute(mode);
    setScreen("map");
  };

  // ── OPEN MAPS ───────────────────────────────────────────────
  const openInMaps = () => {
    if (!selectedRestaurant) return;
    const { lat, lng } = location || { lat: -34.6037, lng: -58.3816 };
    const dest = encodeURIComponent(selectedRestaurant.address + ", " + selectedRestaurant.name);
    const travelMode = selectedRoute === "walking" ? "walking" : "driving";
    const url = `https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${dest}&travelmode=${travelMode}`;
    window.open(url, "_blank");
    setTimeout(() => {
      setRatingRestaurant(selectedRestaurant);
      setShowRating(true);
      setScreen("home");
    }, 800);
  };

  // ── RATE RESTAURANT ─────────────────────────────────────────
  const handleRate = (stars) => {
    if (!ratingRestaurant) return;
    const ratingEntry = {
      restaurant: ratingRestaurant.name,
      cuisine: ratingRestaurant.cuisine,
      stars,
      date: new Date().toISOString(),
    };
    const updatedProfile = {
      ...profile,
      history: [ratingEntry, ...(profile.history || [])].slice(0, 20),
    };
    saveProfile(updatedProfile);
    setShowRating(false);
    setRatingRestaurant(null);
  };

  // ============================================================
  // SCREENS
  // ============================================================

  // ── SPLASH ──────────────────────────────────────────────────
  if (screen === "splash") {
    return (
      <div className="splash">
        <div className="splash-icon">🍽️</div>
        <h1 className="splash-title">RestaurantAI</h1>
        <p className="splash-subtitle">Tu guía gastronómica inteligente</p>
        <div className="splash-loader">
          <div className="loader-bar"></div>
        </div>
      </div>
    );
  }

  // ── ONBOARDING ──────────────────────────────────────────────
  if (screen === "onboarding") {
    const totalSteps = 5;
    const currentStep = profile.favorites.length;
    const questions = [
      "¿Cuál es tu restaurante favorito de siempre? 🍴",
      "¿Y otro que también te encante? 😋",
      "¡Genial! ¿Uno más? Puede ser de otro tipo de comida 🌮",
      "Ya casi terminamos. ¿Cuál sería el cuarto? 🍣",
      "¡Último! ¿Cuál es el quinto que más te gusta? 🥂",
    ];

    return (
      <div className="screen onboarding-screen">
        <div className="onboarding-header">
          <div className="onboarding-emoji">🤖</div>
          <h2>Hola, soy tu asistente gastronómico</h2>
          <p>Para conocer mejor tus gustos, contame cuáles son tus 5 restaurantes favoritos.</p>
        </div>

        <div className="progress-dots">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`dot${i < currentStep ? " filled" : i === currentStep ? " active" : ""}`}
            />
          ))}
        </div>

        <div className="onboarding-form">
          <p className="onboarding-question">
            {currentStep < questions.length ? questions[currentStep] : "¡Listo!"}
          </p>
          {profile.favorites.length > 0 && (
            <div className="favorites-added">
              {profile.favorites.map((f, i) => (
                <span key={i} className="fav-chip">✓ {f}</span>
              ))}
            </div>
          )}
          <div className="input-row">
            <input
              className="text-input"
              type="text"
              placeholder="Nombre del restaurante..."
              value={favInput}
              onChange={(e) => setFavInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleAddFavorite()}
              autoFocus
            />
            <button className="btn-primary" onClick={handleAddFavorite}>→</button>
          </div>
        </div>

        <button className="btn-skip" onClick={skipOnboarding}>Saltar por ahora</button>
      </div>
    );
  }

  // ── HOME ────────────────────────────────────────────────────
  if (screen === "home") {
    return (
      <div className="screen home-screen">
        <div className="home-header">
          <div>
            <h1 className="app-title">🍽️ RestaurantAI</h1>
            <p className="location-status">
              {location && !locationError ? (
                <span className="location-ok">📍 Ubicación obtenida</span>
              ) : locationError ? (
                <span className="location-err">⚠️ {locationError}</span>
              ) : (
                <span className="location-loading">⏳ Obteniendo ubicación...</span>
              )}
            </p>
          </div>
          <button className="profile-btn" onClick={() => setScreen("profile")}>👤</button>
        </div>

        <div className="greeting-box">
          <p className="greeting-text">
            {profile.favorites.length > 0 ? (
              <>Hola 👋 Sé que te gustan lugares como <strong>{profile.favorites[0]}</strong>. ¿Qué querés comer hoy?</>
            ) : (
              "Hola 👋 ¿Qué tipo de comida te apetece hoy?"
            )}
          </p>
        </div>

        {conversationHistory.length > 0 && (
          <div className="chat-history">
            {conversationHistory.slice(-4).map((msg, i) => (
              <div key={i} className={`chat-bubble ${msg.role}`}>
                {msg.role === "ai" && <span className="ai-avatar">🤖</span>}
                <p>{msg.text}</p>
              </div>
            ))}
          </div>
        )}

        {isThinking && (
          <div className="thinking-box">
            <div className="thinking-dots">
              <span></span><span></span><span></span>
            </div>
            <p>Analizando tu pedido y buscando opciones cerca tuyo...</p>
          </div>
        )}

        <div className="search-box">
          <p className="search-label">Contame qué querés (ej: "algo italiano tranquilo", "parrilla para llevar")</p>
          <div className="input-row">
            <input
              className="text-input"
              type="text"
              placeholder="Ej: quiero sushi no muy caro..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              disabled={isThinking}
            />
            <button
              className="btn-primary"
              onClick={handleSearch}
              disabled={isThinking || !query.trim()}
            >
              🔍
            </button>
          </div>
        </div>

        <div className="quick-suggestions">
          <p className="section-label">Búsquedas rápidas:</p>
          <div className="chips-row">
            {["Cerca mío 🗺️", "Parrilla 🥩", "Sushi 🍣", "Pizza 🍕", "Café ☕", "Italiano 🍝"].map((s) => (
              <button
                key={s}
                className="chip"
                disabled={isThinking}
                onClick={() => handleChipSearch(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {profile.history && profile.history.length > 0 && (
          <div className="recent-section">
            <p className="section-label">Últimas búsquedas:</p>
            {profile.history.slice(0, 3).map((h, i) => (
              <div key={i} className="history-item">
                <span>🕐 {h.query || h.restaurant}</span>
                {h.stars && <span className="stars">{"⭐".repeat(h.stars)}</span>}
              </div>
            ))}
          </div>
        )}

        {showRating && ratingRestaurant && (
          <div className="modal-overlay">
            <div className="modal">
              <h3>¿Cómo estuvo {ratingRestaurant.name}?</h3>
              <p>Tu opinión nos ayuda a mejorar tus sugerencias 🙏</p>
              <div className="rating-stars">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} className="star-btn" onClick={() => handleRate(s)}>⭐</button>
                ))}
              </div>
              <button className="btn-skip" onClick={() => setShowRating(false)}>Cerrar</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── SUGGESTIONS ─────────────────────────────────────────────
  if (screen === "suggestions") {
    return (
      <div className="screen suggestions-screen">
        <div className="screen-header">
          <button className="back-btn" onClick={() => setScreen("home")}>←</button>
          <h2>Sugerencias para vos</h2>
        </div>

        {aiMessage && (
          <div className="ai-message-box">
            <span className="ai-avatar">🤖</span>
            <p>{aiMessage}</p>
          </div>
        )}

        <div className="restaurants-list">
          {restaurants.map((r) => (
            <div key={r.id} className="restaurant-card" onClick={() => handleSelectRestaurant(r)}>
              <div className="card-top">
                <div>
                  <h3 className="restaurant-name">{r.name}</h3>
                  <p className="restaurant-meta">{r.cuisine} · {r.price} · {r.distance} km</p>
                </div>
                <div className="card-rating">
                  <span className="rating-number">{r.rating}</span>
                  <span className="rating-star">⭐</span>
                  <span className="review-count">({r.reviewCount})</span>
                </div>
              </div>
              <div className="card-bottom">
                <span className={`open-status ${r.isOpen ? "open" : "closed"}`}>
                  {r.isOpen ? "● Abierto" : "● Cerrado"}
                </span>
                <span className="route-times">🚶 {r.walkingTime} min · 🚗 {r.drivingTime} min</span>
              </div>
              <p className="card-highlight">✨ {r.highlight}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── ROUTE ───────────────────────────────────────────────────
  if (screen === "route") {
    if (!selectedRestaurant) return null;
    return (
      <div className="screen route-screen">
        <div className="screen-header">
          <button className="back-btn" onClick={() => setScreen("suggestions")}>←</button>
          <h2>¿Cómo vas?</h2>
        </div>

        <div className="restaurant-summary">
          <h3>{selectedRestaurant.name}</h3>
          <p>{selectedRestaurant.cuisine} · {selectedRestaurant.address}</p>
          <p>
            <span className="rating-number">{selectedRestaurant.rating} ⭐</span>
            <span className={`open-status ${selectedRestaurant.isOpen ? "open" : "closed"}`}>
              {selectedRestaurant.isOpen ? " · Abierto ahora" : " · Cerrado"}
            </span>
          </p>
        </div>

        <p className="section-label">Elegí cómo querés llegar:</p>

        <div className="route-options">
          <button className="route-card" onClick={() => handleSelectRoute("walking")}>
            <div className="route-icon">🚶</div>
            <div>
              <h3>Caminando</h3>
              <p>{selectedRestaurant.walkingTime} minutos</p>
              <p className="route-detail">{selectedRestaurant.distance} km · Gratis</p>
            </div>
            <span className="route-arrow">→</span>
          </button>
          <button className="route-card" onClick={() => handleSelectRoute("driving")}>
            <div className="route-icon">🚗</div>
            <div>
              <h3>En auto</h3>
              <p>{selectedRestaurant.drivingTime} minutos</p>
              <p className="route-detail">{selectedRestaurant.distance} km</p>
            </div>
            <span className="route-arrow">→</span>
          </button>
        </div>
      </div>
    );
  }

  // ── MAP ─────────────────────────────────────────────────────
  if (screen === "map") {
    if (!selectedRestaurant) return null;
    const routeTime =
      selectedRoute === "walking" ? selectedRestaurant.walkingTime : selectedRestaurant.drivingTime;
    const routeLabel = selectedRoute === "walking" ? "caminando" : "en auto";
    const routeEmoji = selectedRoute === "walking" ? "🚶" : "🚗";

    return (
      <div className="screen map-screen">
        <div className="screen-header">
          <button className="back-btn" onClick={() => setScreen("route")}>←</button>
          <h2>Tu ruta está lista</h2>
        </div>

        <div className="map-summary">
          <div className="map-restaurant-info">
            <h3>{selectedRestaurant.name}</h3>
            <p>{selectedRestaurant.address}</p>
            <p>{routeEmoji} {routeTime} minutos {routeLabel}</p>
          </div>

          <div className="map-preview">
            <div className="map-placeholder">
              <span>🗺️</span>
              <p>Vista previa de ruta</p>
              <p className="map-sub">Se abrirá Google Maps</p>
            </div>
          </div>

          <button className="btn-maps" onClick={openInMaps}>
            <span>Abrir en Google Maps</span>
            <span>↗</span>
          </button>

          <p className="maps-note">
            Se abrirá la ruta {routeLabel} hacia {selectedRestaurant.name}
          </p>
        </div>
      </div>
    );
  }

  // ── PROFILE ─────────────────────────────────────────────────
  if (screen === "profile") {
    return (
      <div className="screen profile-screen">
        <div className="screen-header">
          <button className="back-btn" onClick={() => setScreen("home")}>←</button>
          <h2>Tu perfil de gustos</h2>
        </div>

        <div className="profile-section">
          <h3>🌟 Tus restaurantes favoritos</h3>
          {profile.favorites.length > 0 ? (
            <div className="fav-list">
              {profile.favorites.map((f, i) => (
                <div key={i} className="fav-item">{i + 1}. {f}</div>
              ))}
            </div>
          ) : (
            <p className="empty-text">Aún no cargaste favoritos</p>
          )}
          <button
            className="btn-secondary"
            onClick={() => {
              localStorage.removeItem(STORAGE_KEYS.ONBOARDED);
              setScreen("onboarding");
            }}
          >
            Actualizar favoritos
          </button>
        </div>

        {profile.history && profile.history.length > 0 && (
          <div className="profile-section">
            <h3>🕐 Historial</h3>
            {profile.history.slice(0, 5).map((h, i) => (
              <div key={i} className="history-item">
                <span>{h.query || h.restaurant}</span>
                {h.stars && <span>{"⭐".repeat(h.stars)}</span>}
              </div>
            ))}
          </div>
        )}

        <div className="profile-section">
          <button
            className="btn-danger"
            onClick={() => {
              Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
              setProfile({ favorites: [], preferences: [], history: [] });
              setScreen("onboarding");
            }}
          >
            Resetear perfil
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default App;
