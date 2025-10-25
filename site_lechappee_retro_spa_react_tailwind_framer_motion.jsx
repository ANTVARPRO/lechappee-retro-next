import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, Car, Clock, Mail, MapPin, Phone, ShieldCheck, Sparkles, UserPlus } from "lucide-react";

/**
 * l’échappée rétro – Site monopage (SPA) pro et sans friction
 * - Pages/sections: Accueil, Catalogue, Réservation, À propos, Contact
 * - Transitions fluides (Framer Motion) + scroll doux + fade-in à l’entrée du viewport
 * - Catalogue de voitures avec réservation de créneau
 * - Inscription utilisateur (modale) avant réservation
 * - Palette automatique dérivée du logo (voir CSS variables ci-dessous)
 *
 * 🔧 À faire côté intégration (back/DB) – repérez les TODO dans le code
 * - Remplacer les placeholders d’images des voitures et le logo
 * - Brancher les handlers d’inscription & réservation à votre API
 * - Remplacer la logique de stockage localStorage par vos endpoints
 */

// ---- Palette issue du logo (extrait automatiquement) ----
// Dominantes: #16502d (vert foncé), #205b33 (vert), #769960 (vert doux), beige #f5ebd2 (fond)
const THEME = {
  primary: "#16502d",
  primary2: "#205b33",
  accent: "#769960",
  beige: "#f5ebd2",
  textOnPrimary: "#f5f7f2",
};

// ---- Données mock du catalogue ----
const CARS = [
  {
    id: "beetle-ev",
    name: "Volkswagen Coccinelle EV",
    year: 1972,
    rangeKm: 220,
    pricePerDay: 169,
    transmission: "Automatique",
    seats: 4,
    image: "https://images.unsplash.com/photo-1520975922203-b6baf707bd3b?q=80&w=1200&auto=format&fit=crop", // TODO: remplacez par votre photo
  },
  {
    id: "2cv-ev",
    name: "Citroën 2CV Électrique",
    year: 1976,
    rangeKm: 180,
    pricePerDay: 149,
    transmission: "Manuelle",
    seats: 4,
    image: "https://images.unsplash.com/photo-1592194996308-7b43878e84a6?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "mini-ev",
    name: "Mini Cooper Classic EV",
    year: 1969,
    rangeKm: 200,
    pricePerDay: 159,
    transmission: "Automatique",
    seats: 4,
    image: "https://images.unsplash.com/photo-1606157023005-c8e6932b2f9f?q=80&w=1200&auto=format&fit=crop",
  },
];

// ---- Helpers ----
const smoothVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

function useInView(ref, rootMargin = "-10% 0px -10% 0px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { root: null, rootMargin, threshold: 0.1 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [ref, rootMargin]);
  return inView;
}

function FadeInSection({ children, className = "", once = true }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const controls = useMemo(() => ({
    initial: "initial",
    animate: inView ? "animate" : "initial",
  }), [inView]);
  return (
    <motion.section
      ref={ref}
      variants={smoothVariants}
      initial={controls.initial}
      animate={controls.animate}
      className={className}
    >
      {children}
    </motion.section>
  );
}

// ---- UI éléments ----
function Badge({ children }) {
  return (
    <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide"
      style={{ background: THEME.accent + "22", color: THEME.primary }}>
      {children}
    </span>
  );
}

function PillButton({ children, onClick, href, type = "button" }) {
  const base = "inline-flex items-center gap-2 rounded-full px-5 py-3 font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98] shadow-sm";
  const style = { background: THEME.primary, color: THEME.textOnPrimary };
  if (href) {
    return <a href={href} className={base} style={style}>{children}</a>;
  }
  return (
    <button type={type} onClick={onClick} className={base} style={style}>
      {children}
    </button>
  );
}

// ---- Auth modale (simple) ----
function SignupModal({ open, onClose, onSubmit }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    if (!open) { setName(""); setEmail(""); setPhone(""); }
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center gap-2 text-sm text-gray-600">
          <UserPlus size={18} />
          <span>Créez votre compte pour réserver</span>
        </div>
        <h3 className="mb-4 text-2xl font-bold" style={{ color: THEME.primary }}>Inscription</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit({ name, email, phone });
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-sm font-medium">Nom complet</label>
            <input required value={name} onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-gray-200 p-3 focus:outline-none focus:ring-2"
              style={{ outlineColor: THEME.accent }} placeholder="Antoine Varoqui" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-gray-200 p-3 focus:outline-none focus:ring-2" placeholder="vous@exemple.com" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Téléphone</label>
            <input required value={phone} onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-gray-200 p-3 focus:outline-none focus:ring-2" placeholder="+32 …" />
          </div>
          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={onClose} className="rounded-xl px-4 py-2 text-sm font-semibold hover:bg-gray-100">Annuler</button>
            <PillButton type="submit">Créer le compte</PillButton>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ---- Réservation ----
const generateSlots = (start = 9, end = 18) => {
  const slots = [];
  for (let h = start; h <= end; h++) slots.push(`${String(h).padStart(2, "0")}:00`);
  return slots;
};

function ReservationSection({ user, onRequireSignup, onCreateBooking }) {
  const [carId, setCarId] = useState(CARS[0].id);
  const [date, setDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [notes, setNotes] = useState("");

  const slots = generateSlots();

  // Simule la disponibilité: charge depuis localStorage
  const bookings = JSON.parse(localStorage.getItem("bookings") || "[]");
  const isBooked = (slot) => bookings.some(b => b.carId === carId && b.date === date && b.slot === slot);

  const onReserve = () => {
    if (!user) { onRequireSignup(); return; }
    if (!carId || !date || !selectedSlot) return alert("Choisissez une voiture, une date et un créneau.");
    // TODO: remplacez par appel API de création de réservation
    const newB = { id: crypto.randomUUID(), carId, date, slot: selectedSlot, user: user.email, notes };
    const next = [...bookings, newB];
    localStorage.setItem("bookings", JSON.stringify(next));
    onCreateBooking(newB);
  };

  return (
    <FadeInSection className="mx-auto max-w-5xl px-4 py-16" id="reservation">
      <div className="mb-8 flex items-center gap-3">
        <CalendarDays />
        <h2 className="text-3xl font-extrabold" style={{ color: THEME.primary }}>Réservation</h2>
        <Badge>simple & rapide</Badge>
      </div>
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Modèle</label>
              <select value={carId} onChange={(e) => setCarId(e.target.value)}
                className="w-full rounded-xl border border-gray-200 p-3">
                {CARS.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-gray-200 p-3" />
            </div>
          </div>
          <div className="mt-6">
            <p className="mb-2 text-sm font-medium">Créneaux disponibles</p>
            <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
              {slots.map(slot => {
                const booked = date && isBooked(slot);
                const selected = slot === selectedSlot;
                return (
                  <button
                    key={slot}
                    disabled={booked}
                    onClick={() => setSelectedSlot(slot)}
                    className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${booked ? "opacity-30 cursor-not-allowed" : "hover:scale-[1.02]"}`}
                    style={{
                      background: selected ? THEME.primary : THEME.accent + "22",
                      color: selected ? THEME.textOnPrimary : THEME.primary,
                    }}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Clock size={16} /> {slot}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-6">
            <label className="mb-1 block text-sm font-medium">Notes (optionnel)</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
              className="w-full rounded-2xl border border-gray-200 p-3" placeholder="Précisions sur votre sortie, demandes spécifiques…" />
          </div>
          <div className="mt-6 flex items-center gap-3">
            <PillButton onClick={onReserve}><Sparkles size={18} /> Confirmer la réservation</PillButton>
            {!user && <span className="text-sm text-gray-600">Un compte est requis pour réserver.</span>}
          </div>
        </div>
        <div className="md:col-span-5 grid gap-4">
          {CARS.filter(c => c.id === carId).map(c => (
            <div key={c.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
              <img src={c.image} alt={c.name} className="h-56 w-full object-cover" />
              <div className="space-y-2 p-5">
                <h4 className="text-xl font-bold" style={{ color: THEME.primary2 }}>{c.name}</h4>
                <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                  <div>Année: <strong>{c.year}</strong></div>
                  <div>Autonomie: <strong>{c.rangeKm} km</strong></div>
                  <div>Boîte: <strong>{c.transmission}</strong></div>
                  <div>Places: <strong>{c.seats}</strong></div>
                </div>
                <div className="pt-2 text-lg font-extrabold">{c.pricePerDay}€ / jour</div>
              </div>
            </div>
          ))}
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <ShieldCheck size={18} />
              Assurance & assistance incluses sur chaque location.
            </div>
          </div>
        </div>
      </div>
    </FadeInSection>
  );
}

// ---- Catalogue ----
function CatalogueSection() {
  return (
    <FadeInSection className="mx-auto max-w-6xl px-4 py-16" id="catalogue">
      <div className="mb-8 flex items-center gap-3">
        <Car />
        <h2 className="text-3xl font-extrabold" style={{ color: THEME.primary }}>Catalogue</h2>
        <Badge>collection rétro • EV</Badge>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CARS.map((c) => (
          <motion.div key={c.id} className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5"
            whileHover={{ y: -4 }}>
            <div className="relative">
              <img src={c.image} alt={c.name} className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>
            <div className="space-y-2 p-5">
              <h3 className="text-lg font-extrabold" style={{ color: THEME.primary2 }}>{c.name}</h3>
              <p className="text-sm text-gray-600">{c.year} • {c.transmission} • {c.seats} places</p>
              <div className="flex items-center justify-between pt-1">
                <span className="text-lg font-extrabold">{c.pricePerDay}€ / jour</span>
                <a href="#reservation" className="text-sm font-semibold underline" style={{ color: THEME.primary }}>Réserver</a>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </FadeInSection>
  );
}

// ---- Accueil / Hero ----
function Hero({ onScrollToCatalogue }) {
  return (
    <section id="accueil" className="relative overflow-hidden">
      <div className="absolute inset-0" style={{ background: `radial-gradient(1200px 600px at 80% -10%, ${THEME.accent}22, transparent)` }} />
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2">
        <FadeInSection>
          <div className="space-y-6">
            <Badge>ClassicDrive • l’échappée rétro</Badge>
            <h1 className="text-4xl font-black md:text-5xl" style={{ color: THEME.primary }}>
              Voitures anciennes, <span className="whitespace-nowrap">cœur électrique</span>
            </h1>
            <p className="max-w-xl text-lg text-gray-700">
              Vivez l’authenticité rétro sans compromis écologiques. Réservez une icône
              restaurée et convertie à l’électrique pour un mariage, un week‑end, ou un tournage.
            </p>
            <div className="flex flex-wrap gap-3">
              <PillButton href="#reservation"><CalendarDays size={18} /> Réserver un créneau</PillButton>
              <a href="#catalogue" className="inline-flex items-center gap-2 rounded-full border px-5 py-3 font-semibold">
                Voir le catalogue
              </a>
            </div>
            <div className="flex items-center gap-6 pt-2 text-sm text-gray-600">
              <div className="flex items-center gap-2"><ShieldCheck size={16}/> Assurance incluse</div>
              <div className="flex items-center gap-2"><Clock size={16}/> Réservation en 60s</div>
            </div>
          </div>
        </FadeInSection>
        <FadeInSection>
          <div className="relative">
            {/* TODO: Remplacez src par votre logo local, ex: /logo-lechappee-retro.png */}
            <img src="/logo-lechappee-retro.png" alt="Logo l’échappée rétro" className="mx-auto w-80 drop-shadow-xl" />
            <div className="pointer-events-none absolute -inset-6 rounded-full opacity-70 blur-2xl" style={{ background: `conic-gradient(from 140deg, ${THEME.primary}22, ${THEME.accent}22, transparent)` }} />
          </div>
        </FadeInSection>
      </div>
    </section>
  );
}

// ---- À propos ----
function AboutSection() {
  return (
    <FadeInSection className="mx-auto max-w-4xl px-4 py-16" id="apropos">
      <h2 className="mb-4 text-3xl font-extrabold" style={{ color: THEME.primary }}>À propos</h2>
      <p className="text-lg text-gray-700">
        À Bruxelles, l’échappée rétro convertit des légendes automobiles en véhicules 100% électriques.
        Notre équipe d’artisans et d’ingénieurs marie patrimoine et technologie pour offrir une expérience de conduite
        silencieuse, fiable et responsable.
      </p>
    </FadeInSection>
  );
}

// ---- Contact ----
function ContactSection() {
  const [sent, setSent] = useState(false);
  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: appeler votre endpoint de contact (email / CRM)
    setSent(true);
  };
  return (
    <FadeInSection className="mx-auto max-w-4xl px-4 py-16" id="contact">
      <h2 className="mb-6 text-3xl font-extrabold" style={{ color: THEME.primary }}>Contact</h2>
      <div className="grid gap-8 md:grid-cols-3">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-gray-700"><MapPin size={18}/> Bruxelles, Belgique</div>
          <div className="flex items-center gap-2 text-gray-700"><Phone size={18}/> +32 4X XX XX XX</div>
          <div className="flex items-center gap-2 text-gray-700"><Mail size={18}/> contact@lechappee-retro.com</div>
        </div>
        <div className="md:col-span-2">
          {!sent ? (
            <form onSubmit={handleSubmit} className="grid gap-3">
              <input required placeholder="Votre nom" className="rounded-xl border border-gray-200 p-3" />
              <input required type="email" placeholder="Votre email" className="rounded-xl border border-gray-200 p-3" />
              <textarea required rows={4} placeholder="Votre message" className="rounded-xl border border-gray-200 p-3" />
              <div>
                <PillButton type="submit">Envoyer</PillButton>
              </div>
            </form>
          ) : (
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              Merci, votre message a bien été envoyé. Nous revenons vers vous très vite.
            </div>
          )}
        </div>
      </div>
    </FadeInSection>
  );
}

// ---- Barre de navigation ----
function NavBar({ onOpenSignup, user }) {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "#accueil", label: "Accueil" },
    { href: "#catalogue", label: "Catalogue" },
    { href: "#reservation", label: "Réservation" },
    { href: "#apropos", label: "À propos" },
    { href: "#contact", label: "Contact" },
  ];
  return (
    <header className="sticky top-0 z-40 w-full border-b border-black/5 bg-[color:var(--bg)]/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3">
        <a href="#accueil" className="flex items-center gap-3">
          {/* Mini logo – remplacez src par votre chemin */}
          <img src="/logo-lechappee-retro.png" alt="logo" className="h-8 w-8 rounded-full ring-1 ring-black/10" />
          <span className="text-lg font-extrabold" style={{ color: THEME.primary }}>l’échappée rétro</span>
        </a>
        <div className="hidden items-center gap-6 md:flex">
          {links.map(l => <a key={l.href} href={l.href} className="text-sm font-semibold text-gray-700 hover:opacity-80">{l.label}</a>)}
          {user ? (
            <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-black/5">Bonjour, {user.name.split(" ")[0]}</span>
          ) : (
            <PillButton onClick={onOpenSignup}>S’inscrire</PillButton>
          )}
        </div>
        <button className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Ouvrir le menu">
          <div className="i-bar h-0.5 w-6 bg-black/80" />
          <div className="i-bar mt-1 h-0.5 w-6 bg-black/80" />
          <div className="i-bar mt-1 h-0.5 w-6 bg-black/80" />
        </button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden md:hidden">
            <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 pb-4">
              {links.map(l => <a key={l.href} href={l.href} className="rounded-xl bg-white px-4 py-3 text-sm font-semibold shadow-sm ring-1 ring-black/5">{l.label}</a>)}
              {user ? (
                <span className="rounded-xl bg-white px-4 py-3 text-sm font-semibold shadow-sm ring-1 ring-black/5">Bonjour, {user.name.split(" ")[0]}</span>
              ) : (
                <PillButton onClick={onOpenSignup}>S’inscrire</PillButton>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ---- Pied de page ----
function Footer() {
  return (
    <footer className="mt-16 border-t border-black/5 py-10 text-center text-sm text-gray-600">
      © {new Date().getFullYear()} l’échappée rétro — Tous droits réservés · Mentions légales · CGV
    </footer>
  );
}

// ---- App principale ----
export default function LechappeeRetroSite() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  });
  const [signupOpen, setSignupOpen] = useState(false);

  useEffect(() => {
    document.documentElement.style.setProperty("--primary", THEME.primary);
    document.documentElement.style.setProperty("--primary2", THEME.primary2);
    document.documentElement.style.setProperty("--accent", THEME.accent);
    document.documentElement.style.setProperty("--bg", THEME.beige);
  }, []);

  const handleSignup = (payload) => {
    // TODO: remplacer par votre endpoint d’inscription
    localStorage.setItem("user", JSON.stringify(payload));
    setUser(payload);
    setSignupOpen(false);
  };

  const handleCreateBooking = (booking) => {
    // TODO: envoyer vers votre backend
    alert(`Réservation confirmée: ${booking.date} ${booking.slot}`);
  };

  return (
    <div className="min-h-screen" style={{ background: THEME.beige }}>
      <style>{`
        html { scroll-behavior: smooth; }
        body { color: #1f2937; }
      `}</style>

      <NavBar onOpenSignup={() => setSignupOpen(true)} user={user} />
      <main>
        <Hero />
        <CatalogueSection />
        <ReservationSection user={user} onRequireSignup={() => setSignupOpen(true)} onCreateBooking={handleCreateBooking} />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer />

      <AnimatePresence>{signupOpen && (
        <SignupModal open={signupOpen} onClose={() => setSignupOpen(false)} onSubmit={handleSignup} />
      )}</AnimatePresence>
    </div>
  );
}
