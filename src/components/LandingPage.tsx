import React, { useState } from 'react';

interface LandingPageProps {
  onLaunchApp: () => void;
}

export default function LandingPage({ onLaunchApp }: LandingPageProps) {
  const [openFaqs, setOpenFaqs] = useState<Record<number, boolean>>({});

  const toggleFaq = (index: number) => {
    setOpenFaqs(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const handleLaunch = (e: React.MouseEvent) => {
    e.preventDefault();
    onLaunchApp();
  };

  return (
    <div className="ecoscan-landing-page font-sans bg-[#0a0e0c] text-[#e8f0ec] min-h-screen relative overflow-x-hidden">
      {/* SCOPED CUSTOM STYLES */}
      <style>{`
        .ecoscan-landing-page {
          --green: #1DB87A;
          --green-dark: #159c63;
          --green-dim: rgba(29,184,122,0.12);
          --green-glow: rgba(29,184,122,0.25);
          --black: #0a0e0c;
          --surface: #111714;
          --card: #161d19;
          --border: rgba(29,184,122,0.18);
          --text: #e8f0ec;
          --muted: #7a9488;
          --red: #e05252;
          --orange: #e09a2a;
          line-height: 1.6;
        }

        .ecoscan-landing-page * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        /* NAV */
        .ecoscan-landing-page nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          display: flex; align-items: center; justify-content: space-between;
          padding: 16px 40px;
          background: rgba(10,14,12,0.85);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
        }

        .ecoscan-landing-page .nav-logo {
          display: flex; align-items: center; gap: 10px;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 1.2rem; font-weight: 700;
        }

        .ecoscan-landing-page .nav-logo .eco { color: var(--text); }
        .ecoscan-landing-page .nav-logo .scan { color: var(--green); }
        .ecoscan-landing-page .nav-logo .badge {
          background: var(--green); color: #000;
          font-size: 0.6rem; font-weight: 700;
          padding: 2px 6px; border-radius: 4px;
          letter-spacing: 0.05em;
        }

        .ecoscan-landing-page .nav-cta {
          background: var(--green); color: #000;
          padding: 9px 20px; border-radius: 8px;
          font-weight: 600; font-size: 0.85rem;
          text-decoration: none;
          transition: background 0.2s;
        }
        .ecoscan-landing-page .nav-cta:hover { background: var(--green-dark); }

        /* HERO */
        .ecoscan-landing-page .hero {
          min-height: 100vh;
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          text-align: center;
          padding: 120px 24px 80px;
          position: relative;
          overflow: hidden;
        }

        .ecoscan-landing-page .hero::before {
          content: '';
          position: absolute; top: -200px; left: 50%; transform: translateX(-50%);
          width: 700px; height: 700px;
          background: radial-gradient(circle, rgba(29,184,122,0.08) 0%, transparent 70%);
          pointer-events: none;
        }

        .ecoscan-landing-page .hero-eyebrow {
          display: inline-flex; align-items: center; gap: 8px;
          background: var(--green-dim); border: 1px solid var(--border);
          color: var(--green); font-size: 0.78rem; font-weight: 600;
          padding: 6px 14px; border-radius: 20px;
          margin-bottom: 28px; letter-spacing: 0.04em;
        }

        .ecoscan-landing-page .hero-eyebrow .dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--green);
          animation: ecoscan-pulse 2s infinite;
        }

        @keyframes ecoscan-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.7); }
        }

        .ecoscan-landing-page .hero h1 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: clamp(2.2rem, 5vw, 3.8rem);
          font-weight: 700;
          line-height: 1.15;
          max-width: 820px;
          margin-bottom: 24px;
        }

        .ecoscan-landing-page .hero h1 .accent { color: var(--green); }

        .ecoscan-landing-page .hero-sub {
          font-size: clamp(1rem, 2vw, 1.15rem);
          color: var(--muted);
          max-width: 580px;
          margin-bottom: 40px;
          line-height: 1.7;
        }

        .ecoscan-landing-page .hero-actions {
          display: flex; gap: 14px; flex-wrap: wrap; justify-content: center;
          margin-bottom: 60px;
        }

        .ecoscan-landing-page .btn-primary {
          background: var(--green); color: #000;
          padding: 14px 28px; border-radius: 10px;
          font-weight: 700; font-size: 0.95rem;
          text-decoration: none;
          transition: all 0.2s;
          display: inline-flex; align-items: center; gap: 8px;
        }
        .ecoscan-landing-page .btn-primary:hover { background: var(--green-dark); transform: translateY(-1px); }

        .ecoscan-landing-page .btn-ghost {
          border: 1px solid var(--border); color: var(--text);
          padding: 14px 28px; border-radius: 10px;
          font-weight: 600; font-size: 0.95rem;
          text-decoration: none;
          transition: all 0.2s;
        }
        .ecoscan-landing-page .btn-ghost:hover { border-color: var(--green); color: var(--green); }

        /* SCORE PREVIEW */
        .ecoscan-landing-page .score-preview {
          display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;
          max-width: 380px; width: 100%;
        }

        .ecoscan-landing-page .score-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 16px;
          text-align: center;
        }

        .ecoscan-landing-page .score-label {
          font-size: 0.65rem; font-weight: 600;
          color: var(--muted); letter-spacing: 0.08em;
          text-transform: uppercase; margin-bottom: 6px;
        }

        .ecoscan-landing-page .score-value { font-family: 'Space Grotesk', sans-serif; font-size: 1.8rem; font-weight: 700; }
        .ecoscan-landing-page .score-value.red { color: var(--red); }
        .ecoscan-landing-page .score-value.orange { color: var(--orange); }
        .ecoscan-landing-page .score-value.green { color: var(--green); }

        /* SECTION GÉNÉRIQUE */
        .ecoscan-landing-page section { padding: 80px 24px; }

        .ecoscan-landing-page .container { max-width: 1100px; margin: 0 auto; }

        .ecoscan-landing-page .section-label {
          font-size: 0.72rem; font-weight: 600;
          color: var(--green); letter-spacing: 0.1em;
          text-transform: uppercase; margin-bottom: 12px;
        }

        .ecoscan-landing-page .section-title {
          font-family: 'Space Grotesk', sans-serif;
          font-size: clamp(1.6rem, 3vw, 2.2rem);
          font-weight: 700; margin-bottom: 16px;
        }

        .ecoscan-landing-page .section-sub {
          color: var(--muted); font-size: 1rem;
          max-width: 520px; line-height: 1.7;
        }

        /* PROBLÈME */
        .ecoscan-landing-page .problem { background: var(--surface); }

        .ecoscan-landing-page .problem-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 20px; margin-top: 48px;
        }

        .ecoscan-landing-page .problem-card {
          background: var(--card);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 12px; padding: 24px;
        }

        .ecoscan-landing-page .problem-icon { font-size: 1.6rem; margin-bottom: 12px; }
        .ecoscan-landing-page .problem-card h3 { font-size: 0.95rem; font-weight: 600; margin-bottom: 8px; }
        .ecoscan-landing-page .problem-card p { font-size: 0.85rem; color: var(--muted); line-height: 1.6; }

        /* HOW IT WORKS */
        .ecoscan-landing-page .steps {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 32px; margin-top: 56px;
          position: relative;
        }

        .ecoscan-landing-page .step {
          display: flex; flex-direction: column; gap: 12px;
        }

        .ecoscan-landing-page .step-num {
          width: 36px; height: 36px; border-radius: 50%;
          background: var(--green-dim); border: 1px solid var(--border);
          color: var(--green); font-weight: 700; font-size: 0.85rem;
          display: flex; align-items: center; justify-content: center;
        }

        .ecoscan-landing-page .step h3 { font-size: 1rem; font-weight: 600; }
        .ecoscan-landing-page .step p { font-size: 0.85rem; color: var(--muted); line-height: 1.6; }

        /* FEATURES */
        .ecoscan-landing-page .features-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 16px; margin-top: 48px;
        }

        .ecoscan-landing-page .feature {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 14px; padding: 24px;
          transition: border-color 0.2s;
        }
        .ecoscan-landing-page .feature:hover { border-color: var(--green); }

        .ecoscan-landing-page .feature-icon {
          width: 40px; height: 40px; border-radius: 10px;
          background: var(--green-dim);
          display: flex; align-items: center; justify-content: center;
          font-size: 1.2rem; margin-bottom: 14px;
        }

        .ecoscan-landing-page .feature h3 { font-size: 0.95rem; font-weight: 600; margin-bottom: 6px; }
        .ecoscan-landing-page .feature p { font-size: 0.83rem; color: var(--muted); line-height: 1.6; }

        /* SEUILS */
        .ecoscan-landing-page .seuils { background: var(--surface); }

        .ecoscan-landing-page .seuils-table {
          width: 100%; border-collapse: collapse;
          margin-top: 40px; font-size: 0.88rem;
        }

        .ecoscan-landing-page .seuils-table th {
          text-align: left; padding: 12px 16px;
          color: var(--muted); font-size: 0.72rem;
          font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase;
          border-bottom: 1px solid var(--border);
        }

        .ecoscan-landing-page .seuils-table td {
          padding: 14px 16px;
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }

        .ecoscan-landing-page .seuils-table tr:hover td { background: var(--green-dim); }

        .ecoscan-landing-page .seuil-badge {
          display: inline-block; padding: 3px 10px; border-radius: 20px;
          font-size: 0.72rem; font-weight: 600;
        }
        .ecoscan-landing-page .seuil-badge.ok { background: rgba(29,184,122,0.15); color: var(--green); }
        .ecoscan-landing-page .seuil-badge.warn { background: rgba(224,154,42,0.15); color: var(--orange); }
        .ecoscan-landing-page .seuil-badge.hard { background: rgba(224,82,82,0.15); color: var(--red); }

        /* PRICING */
        .ecoscan-landing-page .pricing-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 20px; margin-top: 48px; align-items: start;
        }

        .ecoscan-landing-page .plan {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 16px; padding: 28px 24px;
          position: relative;
        }

        .ecoscan-landing-page .plan.featured {
          border-color: var(--green);
          background: linear-gradient(135deg, #161d19 0%, #0d1a12 100%);
        }

        .ecoscan-landing-page .plan-popular {
          position: absolute; top: -12px; left: 50%; transform: translateX(-50%);
          background: var(--green); color: #000;
          font-size: 0.68rem; font-weight: 700;
          padding: 4px 12px; border-radius: 20px;
          letter-spacing: 0.05em; white-space: nowrap;
        }

        .ecoscan-landing-page .plan-name {
          font-size: 0.72rem; font-weight: 600;
          color: var(--muted); letter-spacing: 0.08em;
          text-transform: uppercase; margin-bottom: 8px;
        }

        .ecoscan-landing-page .plan-price {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 2.4rem; font-weight: 700;
          margin-bottom: 4px;
        }

        .ecoscan-landing-page .plan-price span { font-size: 1rem; color: var(--muted); font-weight: 400; }
        .ecoscan-landing-page .plan-desc { font-size: 0.83rem; color: var(--muted); margin-bottom: 24px; }

        .ecoscan-landing-page .plan-features { list-style: none; margin-bottom: 28px; }
        .ecoscan-landing-page .plan-features li {
          display: flex; align-items: flex-start; gap: 10px;
          font-size: 0.85rem; padding: 7px 0;
          border-bottom: 1px solid rgba(255,255,255,0.04);
          color: var(--text);
        }
        .ecoscan-landing-page .plan-features li::before { content: '✓'; color: var(--green); font-weight: 700; flex-shrink: 0; }
        .ecoscan-landing-page .plan-features li.off { color: var(--muted); }
        .ecoscan-landing-page .plan-features li.off::before { content: '—'; color: rgba(255,255,255,0.15); flex-shrink: 0; }

        .ecoscan-landing-page .btn-plan {
          display: block; text-align: center;
          padding: 12px; border-radius: 9px;
          font-weight: 600; font-size: 0.9rem;
          text-decoration: none; transition: all 0.2s;
        }

        .ecoscan-landing-page .btn-plan-green { background: var(--green); color: #000; }
        .ecoscan-landing-page .btn-plan-green:hover { background: var(--green-dark); }

        .ecoscan-landing-page .btn-plan-outline {
          border: 1px solid var(--border); color: var(--text);
        }
        .ecoscan-landing-page .btn-plan-outline:hover { border-color: var(--green); color: var(--green); }

        /* FAQ */
        .ecoscan-landing-page .faq-list { margin-top: 40px; display: flex; flex-direction: column; gap: 12px; }

        .ecoscan-landing-page .faq-item {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 10px; overflow: hidden;
          transition: all 0.2s;
        }

        .ecoscan-landing-page .faq-q {
          padding: 18px 20px;
          font-weight: 600; font-size: 0.9rem;
          cursor: pointer;
          display: flex; justify-content: space-between; align-items: center;
          user-select: none;
        }

        .ecoscan-landing-page .faq-q:hover { color: var(--green); }

        .ecoscan-landing-page .faq-a {
          padding: 0 20px 18px;
          font-size: 0.85rem; color: var(--muted); line-height: 1.7;
        }

        .ecoscan-landing-page .faq-arrow { transition: transform 0.2s; }

        /* CTA FINAL */
        .ecoscan-landing-page .cta-final {
          text-align: center;
          background: linear-gradient(135deg, var(--surface) 0%, #0d1a12 100%);
          border-top: 1px solid var(--border);
        }

        .ecoscan-landing-page .cta-final h2 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: clamp(1.6rem, 3vw, 2.4rem);
          font-weight: 700; margin-bottom: 16px;
        }

        .ecoscan-landing-page .cta-final p { color: var(--muted); margin-bottom: 36px; font-size: 1rem; }

        /* FOOTER */
        .ecoscan-landing-page footer {
          background: var(--black);
          border-top: 1px solid rgba(255,255,255,0.05);
          padding: 32px 24px;
          text-align: center;
          font-size: 0.8rem; color: var(--muted);
        }

        .ecoscan-landing-page footer a { color: var(--green); text-decoration: none; }

        /* RESPONSIVE */
        @media (max-width: 640px) {
          .ecoscan-landing-page nav { padding: 14px 20px; }
          .ecoscan-landing-page .hero h1 { font-size: 2rem; }
          .ecoscan-landing-page .pricing-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* NAV */}
      <nav>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-[#1DB87A] to-teal-700 rounded-xl flex items-center justify-center text-white shadow-md shadow-[#1DB87A]/10 shrink-0">
            <svg className="w-5 h-5 sm:w-5.5 sm:h-5.5 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Architectural roof structure line */}
              <path d="M3 14.5L12 5.5L21 14.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              {/* Environmental leaf contour intersecting the building */}
              <path d="M12 5.5C12 11.5 16 16.5 21 16.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              {/* Secondary scanning grid alignment arc */}
              <path d="M6 18C8.5 18 12.5 16.5 14 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="1 1.5" />
              {/* Precision scanning target dot */}
              <circle cx="12" cy="11.5" r="2.5" className="fill-emerald-200 animate-pulse" />
            </svg>
          </div>
          <div translate="no" className="notranslate">
            <div translate="no" className="notranslate flex items-center gap-1 leading-none mb-0.5">
              <span translate="no" className="notranslate text-[8px] sm:text-[9px] uppercase font-bold tracking-wider text-[#1DB87A] bg-[#1DB87A]/10 border border-[#1DB87A]/20 px-1.5 py-0.5 rounded-sm">
                ECOSCAN v1.3
              </span>
              <span translate="no" className="notranslate text-[8px] sm:text-[9px] uppercase font-bold tracking-wider bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded-sm">
                Pro Suite
              </span>
            </div>
            <h1 translate="no" className="notranslate text-sm sm:text-base md:text-lg font-extrabold text-white tracking-tight flex items-center gap-1.5 leading-none">
              <span translate="no" className="notranslate">ECO</span><span translate="no" className="notranslate text-[#1DB87A] font-medium">SCAN</span>
              <span translate="no" className="notranslate text-[8px] sm:text-[9px] font-mono tracking-widest px-1 py-0.5 rounded bg-slate-800 text-[#1DB87A] font-bold">
                RE2020
              </span>
            </h1>
          </div>
        </div>
        <a href="/app" onClick={handleLaunch} className="nav-cta shrink-0 text-xs sm:text-sm font-semibold">Essayer gratuitement →</a>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-eyebrow">
          <span className="dot"></span>
          Outil d&apos;éco-conception RE2020 · Analyse IA · Base INIES
        </div>
        <h1>Anticipez la conformité <span className="accent">RE2020</span><br/>dès l&apos;esquisse</h1>
        <p className="hero-sub">
          Calculez l&apos;impact carbone de vos matériaux en temps réel, comparez-vous aux seuils réglementaires et obtenez un diagnostic IA — avant le dépôt du permis de construire.
        </p>
        <div className="hero-actions">
          <a href="/app" onClick={handleLaunch} className="btn-primary">⚡ Lancer un calcul gratuit</a>
          <a href="#tarifs" className="btn-ghost">Voir les offres pro</a>
        </div>
        <div className="score-preview">
          <div className="score-card">
            <div className="score-label">Score Éco Global</div>
            <div className="score-value red">54/100</div>
          </div>
          <div className="score-card">
            <div className="score-label">Carbone Matériaux</div>
            <div className="score-value red">38/100</div>
          </div>
          <div className="score-card">
            <div className="score-label">Carbone Exploitation</div>
            <div className="score-value orange">72/100</div>
          </div>
          <div className="score-card">
            <div className="score-label">Perf. Thermique</div>
            <div className="score-value orange">65/100</div>
          </div>
        </div>
      </section>

      {/* PROBLÈME */}
      <section className="problem">
        <div className="container">
          <div className="section-label">Le problème</div>
          <h2 className="section-title">Trop de projets découvrent leur non-conformité trop tard</h2>
          <p className="section-sub">Les rapports ACV officiels arrivent souvent au stade du dépôt PC. À ce moment, changer les matériaux coûte cher, du temps et de l&apos;argent.</p>
          <div className="problem-grid">
            <div className="problem-card">
              <div className="problem-icon">📋</div>
              <h3>Rapport ACV trop tardif</h3>
              <p>Le rapport réglementaire est produit en fin de conception, quand modifier les choix constructifs devient difficile et coûteux.</p>
            </div>
            <div className="problem-card">
              <div className="problem-icon">📉</div>
              <h3>Seuils RE2020 qui se resserrent</h3>
              <p>Les seuils Ic_construction baissent à chaque jalon : 2025, 2028, 2031. Ce qui était conforme hier ne l&apos;est plus demain.</p>
            </div>
            <div className="problem-card">
              <div className="problem-icon">⏱️</div>
              <h3>Bureaux ACV sous pression</h3>
              <p>La préparation des rapports est chronophage. Les données matériaux doivent être consolidées rapidement avec précision.</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section>
        <div className="container">
          <div className="section-label">Comment ça marche</div>
          <h2 className="section-title">Un calcul RE2020 en 3 étapes</h2>
          <div className="steps">
            <div className="step">
              <div className="step-num">1</div>
              <h3>Sélectionnez vos matériaux</h3>
              <p>Choisissez par lot RE2020 (Structure, Isolation, Menuiseries…) via la base FDES intégrée ou le moteur INIES officiel.</p>
            </div>
            <div className="step">
              <div className="step-num">2</div>
              <h3>Renseignez vos métrés</h3>
              <p>Saisissez les quantités. ECOSCAN calcule automatiquement l&apos;impact Ic_matériaux et Ic_énergie de votre projet.</p>
            </div>
            <div className="step">
              <div className="step-num">3</div>
              <h3>Obtenez votre diagnostic IA</h3>
              <p>L&apos;analyse IA identifie vos lots à risque, compare vos résultats aux seuils 2025–2031 et propose des matériaux alternatifs.</p>
            </div>
            <div className="step">
              <div className="step-num">4</div>
              <h3>Exportez votre rapport PDF</h3>
              <p>Un rapport professionnel complet, prêt à partager avec votre équipe ou à intégrer dans votre dossier de conception.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ background: 'var(--surface)' }}>
        <div className="container">
          <div className="section-label">Fonctionnalités</div>
          <h2 className="section-title">Tout ce dont vous avez besoin pour l&apos;esquisse</h2>
          <div className="features-grid">
            <div className="feature">
              <div className="feature-icon">🏗️</div>
              <h3>Base FDES & Moteur INIES</h3>
              <p>Accédez à la base nationale officielle des fiches environnementales. Importez un RSET ou déposez un CSV personnalisé.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">📊</div>
              <h3>Comparaison aux seuils RE2020</h3>
              <p>Visualisez en temps réel votre position par rapport aux seuils 2022, 2025, 2028 et 2031. Alerte automatique si dépassement.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">🤖</div>
              <h3>Diagnostic IA avancé</h3>
              <p>Recommandations intelligentes : substitutions de matériaux, optimisations par lot, projection ACV sur 50 ans.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">📄</div>
              <h3>Export PDF professionnel</h3>
              <p>Rapport complet avec graphiques, tableaux FDES, scores et synthèse IA. Brandable aux couleurs de votre agence.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">🗂️</div>
              <h3>Gestion multi-projets</h3>
              <p>Sauvegardez, comparez et faites évoluer vos projets dans votre espace architecte personnel.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">💰</div>
              <h3>Estimation budgétaire matériaux</h3>
              <p>En parallèle du bilan carbone, obtenez une estimation du coût matériaux de votre projet. Carbone et budget en un seul calcul.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SEUILS */}
      <section>
        <div className="container">
          <div className="section-label">Réglementation</div>
          <h2 className="section-title">Les seuils RE2020 que vous devez respecter</h2>
          <p className="section-sub">ECOSCAN vous positionne automatiquement sur chaque jalon réglementaire.</p>
          <table className="seuils-table">
            <thead>
              <tr>
                <th>Jalon</th>
                <th>Seuil Ic_construction (kg CO₂eq/m²)</th>
                <th>Difficulté</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Seuil 2022</td>
                <td>640 kg CO₂eq/m²</td>
                <td>Accessible</td>
                <td><span className="seuil-badge ok">En vigueur</span></td>
              </tr>
              <tr>
                <td>Seuil 2025</td>
                <td>530 kg CO₂eq/m²</td>
                <td>Intermédiaire</td>
                <td><span class="seuil-badge ok">En vigueur</span></td>
              </tr>
              <tr>
                <td>Seuil 2028</td>
                <td>475 kg CO₂eq/m²</td>
                <td>Ambitieux</td>
                <td><span className="seuil-badge warn">À venir</span></td>
              </tr>
              <tr>
                <td>Seuil 2031</td>
                <td>415 kg CO₂eq/m²</td>
                <td>Très ambitieux</td>
                <td><span className="seuil-badge hard">À venir</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* PRICING */}
      <section id="tarifs" style={{ background: 'var(--surface)' }}>
        <div className="container">
          <div className="section-label">Tarifs</div>
          <h2 className="section-title">Anticipez sans mauvaise surprise</h2>
          <p className="section-sub">Commencez un essai gratuit de 7 jours de l&apos;offre de votre choix. Carte bancaire requise pour éviter les abus ; premier prélèvement le 8e jour.</p>
          <div className="pricing-grid">

            {/* Gratuit */}
            <div className="plan">
              <div className="plan-name">Découverte</div>
              <div className="plan-price">0€ <span>/ permanent</span></div>
              <div className="plan-desc">Pour tester rapidement sans créer de compte ou enregistrer plusieurs dossiers.</div>
              <ul className="plan-features">
                <li>1 seul projet actif max</li>
                <li>Base FDES intégrée</li>
                <li>Moteur INIES live</li>
                <li className="off">Pas d&apos;import RSET / CSV</li>
                <li>Calcul Ic_matériaux basique</li>
                <li>Comparaison aux seuils RE2020</li>
                <li className="off">Diagnostic IA complet</li>
                <li className="off">Téléchargements PDF qualifiés</li>
                <li className="off">Multi-projets illimités</li>
                <li className="off">Multi-utilisateurs</li>
              </ul>
              <a href="/app" onClick={handleLaunch} className="btn-plan btn-plan-outline">Accès Temporaire (Sans Compte)</a>
            </div>

            {/* Rapport Unique */}
            <div className="plan" style={{ borderColor: 'rgba(29, 184, 122, 0.4)' }}>
              <div className="plan-name">Rapport Unique</div>
              <div className="plan-price">19€ <span>/ rapport</span></div>
              <div className="plan-desc">Pour un besoin ponctuel d&apos;éco-conception ou un rendu de dossier RE2020 unique.</div>
              <ul className="plan-features">
                <li>1 Rapport PDF certifié RE2020</li>
                <li>Diagnostic d&apos;optimisation IA</li>
                <li>Fiches FDES & moteur INIES</li>
                <li>Importation de métrés CSV / RSET</li>
                <li>Pas d&apos;engagement ni renouvellement</li>
                <li>Accès illimité au calculateur</li>
                <li className="off">Projets multiples sauvegardés</li>
                <li className="off">Historique de dossiers pro</li>
              </ul>
              <a href="/app" onClick={handleLaunch} className="btn-plan btn-plan-outline" style={{ borderColor: 'var(--green)', color: 'var(--green)' }}>Acheter à l&apos;unité (19€)</a>
            </div>

            {/* Architecte */}
            <div className="plan featured">
              <div className="plan-popular">⭐ ESSAI CARTE REQUISE · DÉBIT 8e JOUR</div>
              <div className="plan-name">Architecte Solo</div>
              <div className="plan-price">39€ <span>/ mois</span></div>
              <div className="plan-desc">Pour les architectes indépendants et petites agences. essai de 7 jours gratuits.</div>
              <ul className="plan-features">
                <li>Tout le plan Découverte</li>
                <li>Projets illimités</li>
                <li>Historique complet des projets</li>
                <li>Export PDF brandé à vos couleurs</li>
                <li>Support par email</li>
                <li>Diagnostic IA illimité</li>
                <li>Import de métrés CSV / RSET</li>
                <li className="off">Multi-utilisateurs (Solo)</li>
              </ul>
              <a href="/app" onClick={handleLaunch} className="btn-plan btn-plan-green">Essayer 7 jours (Carte Requise)</a>
            </div>

            {/* Agence */}
            <div className="plan">
              <div className="plan-name">Agence</div>
              <div className="plan-price">89€ <span>/ mois</span></div>
              <div className="plan-desc">Pour les cabinets et agences de 2 à 10 personnes. Essai de 7 jours gratuits.</div>
              <ul className="plan-features">
                <li>Tout le plan Architecte Solo</li>
                <li>Jusqu&apos;à 5 utilisateurs</li>
                <li>Export multi-projets</li>
                <li>Support prioritaire</li>
                <li>Exportation de marque blanche</li>
                <li className="off">API & intégrations</li>
              </ul>
              <a href="/app" onClick={handleLaunch} className="btn-plan btn-plan-outline">Essayer 7 jours (Carte Requise)</a>
            </div>

            {/* Bureau ACV */}
            <div className="plan">
              <div className="plan-name">Bureau ACV</div>
              <div className="plan-price">149€ <span>/ mois</span></div>
              <div className="plan-desc">Pour les bureaux d&apos;études spécialisés ACV/RE2020. Essai de 7 jours gratuits.</div>
              <ul className="plan-features">
                <li>Tout le plan Agence</li>
                <li>Utilisateurs illimités</li>
                <li>Accès API de masse</li>
                <li>Support dédié 24h/7d</li>
                <li>Onboarding personnalisé</li>
                <li>Mises à jour réglementaires prioritaires</li>
              </ul>
              <a href="/app" onClick={handleLaunch} className="btn-plan btn-plan-outline">Essayer 7 jours (Carte Requise)</a>
            </div>

          </div>
        </div>
      </section>

      {/* FAQ */}
      <section>
        <div className="container" style={{ maxWidth: '720px' }}>
          <div className="section-label">FAQ</div>
          <h2 className="section-title">Questions fréquentes</h2>
          <div className="faq-list">

            {[
              {
                q: "Pourquoi demandez-vous une carte bancaire pour l'essai gratuit ?",
                a: "Pour pallier la création frauduleuse de comptes multiples avec des adresses jetables (afin d'éviter que les gens abusent du plan d'essai), nous exigeons la saisie d'un moyen de paiement valide pour démarrer un essai de 7 jours. Aucun centime n'est prélevé avant le 8e jour. Vous pouvez annuler votre abonnement en 1 clic à tout moment durant les 7 premiers jours."
              },
              {
                q: "Comment fonctionne le prélèvement au 8ème jour ?",
                a: "Lorsque vous vous inscrivez à l'essai de 7 jours (Solo, Agence ou Bureau ACV), votre carte de paiement est enregistrée de façon sécurisée par notre partenaire Stripe. Durant les 7 premiers jours, votre accès est totalement gratuit. C'est uniquement au début du 8ème jour que votre premier mois d'abonnement est prélevé de façon automatique."
              },
              {
                q: "Quelles sont les limitations de l'offre Découverte à 0€ ?",
                a: "L'offre Découverte est limitée à un seul projet enregistré à la fois afin d'éliminer le multi-compte abusif. De plus, elle ne permet pas d'accéder aux analyses approfondies de l'IA ni de télécharger des rapports PDF complets pour vos dossiers réglementaires. C'est une version purement démonstrative."
              },
              {
                q: "ECOSCAN remplace-t-il le rapport ACV réglementaire officiel ?",
                a: "Non. ECOSCAN est un outil d'aide à la décision en phase esquisse et avant-projet. Il ne se substitue pas au rapport RE2020 officiel produit par un bureau d'études accrédité pour le dépôt du permis de construire. Il vous permet d'anticiper et d'optimiser vos choix avant cette étape."
              },
              {
                q: "Les données FDES sont-elles officielles ?",
                a: "ECOSCAN intègre une base FDES de référence et un moteur de recherche connecté à la base INIES officielle (base nationale française des données environnementales des produits de construction). Les valeurs sont issues des fiches fabricants et fiches génériques réglementaires."
              },
              {
                q: "Puis-je importer mon propre fichier RSET ?",
                a: "Oui, à partir de l'offre Architecte Solo. Vous pouvez importer un fichier RSET réglementaire ou déposer un CSV personnalisé pour alimenter votre calcul avec vos propres données de projet."
              }
            ].map((item, idx) => (
              <div key={idx} className={`faq-item ${openFaqs[idx] ? 'open' : ''}`}>
                <div className="faq-q" onClick={() => toggleFaq(idx)}>
                  {item.q}
                  <span className="faq-arrow" style={{ transform: openFaqs[idx] ? 'rotate(180deg)' : 'rotate(0deg)' }}>▾</span>
                </div>
                {openFaqs[idx] && <div className="faq-a">{item.a}</div>}
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="cta-final">
        <div className="container">
          <h2>Prêt à concevoir<br/>des bâtiments conformes RE2020 ?</h2>
          <p>Rejoignez les architectes et bureaux d&apos;études qui anticipent la réglementation dès l&apos;esquisse.</p>
          <div className="hero-actions" style={{ justifyContent: 'center' }}>
            <a href="/app" onClick={handleLaunch} className="btn-primary">⚡ Essayer gratuitement</a>
            <a href="#tarifs" className="btn-ghost">Voir les offres pro</a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <p>© 2026 ECOSCAN RE2020 · Outil d&apos;aide à l&apos;éco-conception bâtiment · <a href="#">Mentions légales</a> · <a href="#">CGU</a> · <a href="#">Contact</a></p>
        <p style={{ marginTop: '8px', fontSize: '0.72rem' }}>ECOSCAN est un outil d&apos;aide à la décision. Il ne se substitue pas au rapport ACV réglementaire officiel.</p>
      </footer>
    </div>
  );
}
