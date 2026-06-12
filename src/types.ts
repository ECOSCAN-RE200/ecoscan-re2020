/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ProjectType = 'individuel' | 'collectif' | 'bureaux' | 'enseignement';

export type ClimaticZone = 'H1a' | 'H1b' | 'H1c' | 'H2a' | 'H2b' | 'H2c' | 'H3';

export type RE2020Target = 'seuil_2022' | 'seuil_2025' | 'seuil_2028' | 'seuil_2031' | 'passif';

export type MaterialCategory = 
  | 'structure' 
  | 'isolation' 
  | 'revetement' 
  | 'menuiserie' 
  | 'techniques'
  | 'facade'
  | 'toiture'
  | 'vrd';

export interface MaterialInput {
  id: string;
  category: MaterialCategory;
  name: string;
  quantity: number;
  unit: 'm³' | 'm²' | 'kg';
  carbonFactor: number; // kg CO2 eq / unit
  thickness?: number; // in cm
  thermalConductivity?: number; // W/m.K, lambda
  recyclability: number; // % (0 to 100)
  estimatedPrice?: number; // € per unit
}

export interface OperationalEnergy {
  heatingMode: 'biomasse' | 'pac' | 'gaz' | 'electricite' | 'reseau';
  annualHeatingConsumption: number; // kWh/m²/an
  otherConsumptions: number; // kWh/m²/an (ventilation, éclairage, ECS...)
}

export interface AgencyConfig {
  companyName?: string;
  logoUrl?: string; // Base64 or URL
  accentColor?: string; // hex
}

export interface FicheProject {
  id?: string;
  name: string;
  location: string;
  surfaceArea: number; // m² (SHAB or SU)
  type: ProjectType;
  zone: ClimaticZone;
  target: RE2020Target;
  materials: MaterialInput[];
  energy: OperationalEnergy;
  agencyConfig?: AgencyConfig;
}

export interface AIDiagnostic {
  globalScore: number; // 0-100
  carbonEmbodiesScore: number; // 0-100
  carbonOperationalScore: number; // 0-100
  thermalPerformanceScore: number; // 0-100
  analysisSummary: string;
  pointsForts: string[];
  pistesAmelioration: string[];
  re2020Status: 'conforme' | 'limite' | 'non_conforme';
  re2020Explanation: string;
  alternatives: {
    originalMaterialId: string;
    originalMaterialName: string;
    suggestedMaterial: string;
    carbonSaving: number; // % saved on this material
    reason: string;
  }[];
}

// Prefilled popular database mimicking FDES (Fiches de Déclaration Environnementale et Sanitaire)
export interface FDESTemplate {
  name: string;
  category: MaterialCategory;
  unit: 'm³' | 'm²' | 'kg';
  carbonFactor: number; // kg CO2 eq / unit
  thermalConductivity?: number; // W/m.K
  recyclability: number; // %
  estimatedPrice?: number; // €
}

export const FDES_DATABASE: FDESTemplate[] = [
  // --- STRUCTURE & GROS OEUVRE ---
  { name: 'Béton bas carbone de classe de liant CEM III/A ou CEM II/B-M', category: 'structure', unit: 'm³', carbonFactor: 165, recyclability: 85, estimatedPrice: 35 },
  { name: 'Béton armé standard (C25/30 - CEM I)', category: 'structure', unit: 'm³', carbonFactor: 275, recyclability: 85, estimatedPrice: 130 },
  { name: 'Béton bas carbone (CEM III ciment de laitier)', category: 'structure', unit: 'm³', carbonFactor: 115, recyclability: 85, estimatedPrice: 155 },
  { name: 'Béton ultra-bas carbone (H-UKR sans clinker)', category: 'structure', unit: 'm³', carbonFactor: 60, recyclability: 85, estimatedPrice: 195 },
  { name: 'Béton léger isolant d\'argile expansée', category: 'structure', unit: 'm³', carbonFactor: 180, thermalConductivity: 0.150, recyclability: 80, estimatedPrice: 220 },
  { name: 'Dalle précontrainte alvéolaire de béton', category: 'structure', unit: 'm²', carbonFactor: 42, recyclability: 90, estimatedPrice: 75 },
  { name: 'Bloc de béton creux standard (Aggloméré)', category: 'structure', unit: 'm²', carbonFactor: 18, recyclability: 90, estimatedPrice: 24 },
  { name: 'Brique de terre cuite alvéolaire (Mono\'mur)', category: 'structure', unit: 'm³', carbonFactor: 190, recyclability: 60, estimatedPrice: 165 },
  { name: 'Brique de terre crue compressée (BTC)', category: 'structure', unit: 'm³', carbonFactor: 35, recyclability: 95, estimatedPrice: 120 },
  { name: 'Pisé ou terre crue banchée local', category: 'structure', unit: 'm³', carbonFactor: 12, recyclability: 100, estimatedPrice: 85 },
  { name: 'Bois d\'œuvre Résineux d\'Europe (Ossature local)', category: 'structure', unit: 'm³', carbonFactor: -120, recyclability: 90, estimatedPrice: 380 }, // Carbon sink
  { name: 'Bois de feuillus massifs (Poteau-poutre Chêne/Hêtre)', category: 'structure', unit: 'm³', carbonFactor: -140, recyclability: 85, estimatedPrice: 720 }, // Carbon sink
  { name: 'Bois Lamellé Collé (BLC structurel)', category: 'structure', unit: 'm³', carbonFactor: -80, recyclability: 75, estimatedPrice: 550 },
  { name: 'Panneau bois lamellé croisé (CLT d\'épicéa)', category: 'structure', unit: 'm³', carbonFactor: -95, recyclability: 80, estimatedPrice: 620 },
  { name: 'Charpente traditionnelle en Sapin d\'Épicéa', category: 'structure', unit: 'm³', carbonFactor: -110, recyclability: 90, estimatedPrice: 420 },
  { name: 'Acier de construction recyclé (Filière électrique)', category: 'structure', unit: 'kg', carbonFactor: 0.9, recyclability: 99, estimatedPrice: 1.8 },
  { name: 'Acier de construction primaire (Haut-fourneau)', category: 'structure', unit: 'kg', carbonFactor: 2.2, recyclability: 99, estimatedPrice: 1.4 },
  { name: 'Pierre de taille calcaire de carrière locale', category: 'structure', unit: 'm³', carbonFactor: 45, recyclability: 95, estimatedPrice: 340 },
  { name: 'Mortier de ciment standard de pose', category: 'structure', unit: 'kg', carbonFactor: 0.22, recyclability: 80, estimatedPrice: 0.25 },
  { name: 'Mortier de chaux hydraulique naturelle', category: 'structure', unit: 'kg', carbonFactor: 0.12, recyclability: 90, estimatedPrice: 0.35 },

  // --- ISOLATION THERMIQUE ---
  { name: 'Fibre de bois ou laine de roche double densité', category: 'isolation', unit: 'm³', carbonFactor: 24, thermalConductivity: 0.032, recyclability: 90, estimatedPrice: 0 },
  { name: 'Laine de verre soufflée (combles perdus)', category: 'isolation', unit: 'm³', carbonFactor: 28, thermalConductivity: 0.042, recyclability: 30, estimatedPrice: 22 },
  { name: 'Laine de verre en rouleau (semi-rigide)', category: 'isolation', unit: 'm³', carbonFactor: 34, thermalConductivity: 0.035, recyclability: 30, estimatedPrice: 28 },
  { name: 'Laine de roche granulée soufflée', category: 'isolation', unit: 'm³', carbonFactor: 42, thermalConductivity: 0.040, recyclability: 40, estimatedPrice: 35 },
  { name: 'Polystyrène expansé standard (PSE blanc)', category: 'isolation', unit: 'm³', carbonFactor: 95, thermalConductivity: 0.038, recyclability: 10, estimatedPrice: 65 },
  { name: 'Polystyrène expansé graphité (PSE gris)', category: 'isolation', unit: 'm³', carbonFactor: 110, thermalConductivity: 0.031, recyclability: 12, estimatedPrice: 78 },
  { name: 'Polyuréthane projeté in-situ (mousse de sol)', category: 'isolation', unit: 'm³', carbonFactor: 165, thermalConductivity: 0.025, recyclability: 5, estimatedPrice: 115 },
  { name: 'Verre cellulaire rigide pare-vapeur (FOAMGLAS)', category: 'isolation', unit: 'm³', carbonFactor: 135, thermalConductivity: 0.038, recyclability: 50, estimatedPrice: 190 },
  { name: 'Ouate de cellulose (bio-sourcé en vrac)', category: 'isolation', unit: 'm³', carbonFactor: 9, thermalConductivity: 0.039, recyclability: 80, estimatedPrice: 18 },
  { name: 'Fibre de bois rigide pare-pluie dense (PXD)', category: 'isolation', unit: 'm³', carbonFactor: -15, thermalConductivity: 0.036, recyclability: 85, estimatedPrice: 52 },
  { name: 'Laine de chanvre & lin en sous-toiture', category: 'isolation', unit: 'm³', carbonFactor: -8, thermalConductivity: 0.038, recyclability: 80, estimatedPrice: 48 },
  { name: 'Métisse (lin/coton de recyclage textile)', category: 'isolation', unit: 'm³', carbonFactor: 12, thermalConductivity: 0.039, recyclability: 90, estimatedPrice: 32 },
  { name: 'Liège expansé naturel en dalles', category: 'isolation', unit: 'm³', carbonFactor: 18, thermalConductivity: 0.040, recyclability: 95, estimatedPrice: 145 },
  { name: 'Botte de paille agricole structurée (locale)', category: 'isolation', unit: 'm³', carbonFactor: -45, thermalConductivity: 0.048, recyclability: 100, estimatedPrice: 12 },
  { name: 'Béton de chanvre banché à la chaux', category: 'isolation', unit: 'm³', carbonFactor: -35, thermalConductivity: 0.070, recyclability: 90, estimatedPrice: 95 },

  // --- REVETEMENTS, PLATRERIE & TOITURES ---
  { name: 'Carrelage grès cérame émaillé (grands formats)', category: 'revetement', unit: 'm²', carbonFactor: 14, recyclability: 50, estimatedPrice: 35 },
  { name: 'Plaque de plâtre standard unitaire (BA13)', category: 'revetement', unit: 'm²', carbonFactor: 2.5, recyclability: 70, estimatedPrice: 6.5 },
  { name: 'Plaque de plâtre hydrofugée (BA13 Vert)', category: 'revetement', unit: 'm²', carbonFactor: 3.2, recyclability: 70, estimatedPrice: 9.8 },
  { name: 'Plâtre d\'intérieur projeté chaux-plâtre', category: 'revetement', unit: 'm²', carbonFactor: 1.8, recyclability: 80, estimatedPrice: 15 },
  { name: 'Enduit à base d\'argile et de sable naturel', category: 'revetement', unit: 'm²', carbonFactor: 0.4, recyclability: 100, estimatedPrice: 22 },
  { name: 'Chape de ravoirage ciment classique', category: 'revetement', unit: 'm²', carbonFactor: 12, recyclability: 90, estimatedPrice: 14 },
  { name: 'Parquet contrecollé sur mousse de liège', category: 'revetement', unit: 'm²', carbonFactor: 6.5, recyclability: 75, estimatedPrice: 48 },
  { name: 'Parquet chêne massif vernis direct usine', category: 'revetement', unit: 'm²', carbonFactor: -4.5, recyclability: 80, estimatedPrice: 95 },
  { name: 'Sol souple linoléum naturel sur jute (lin)', category: 'revetement', unit: 'm²', carbonFactor: 4.2, recyclability: 85, estimatedPrice: 32 },
  { name: 'Sol souple PVC dalles clipsées standard', category: 'revetement', unit: 'm²', carbonFactor: 8.5, recyclability: 30, estimatedPrice: 18 },
  { name: 'Bardage extérieur en clins de mélèze brut', category: 'revetement', unit: 'm²', carbonFactor: -3.8, recyclability: 90, estimatedPrice: 42 },
  { name: 'Bardage bois composite thermo-traité', category: 'revetement', unit: 'm²', carbonFactor: 7.2, recyclability: 60, estimatedPrice: 58 },
  { name: 'Tuiles plates de toiture en terre cuite', category: 'revetement', unit: 'm²', carbonFactor: 15, recyclability: 85, estimatedPrice: 28 },
  { name: 'Ardoises naturelles d\'Espagne pour toiture', category: 'revetement', unit: 'm²', carbonFactor: 6.8, recyclability: 90, estimatedPrice: 65 },
  { name: 'Couverture bac acier nervuré laqué', category: 'revetement', unit: 'm²', carbonFactor: 11, recyclability: 98, estimatedPrice: 22 },
  { name: 'Couverture zinc naturel à joint debout', category: 'revetement', unit: 'm²', carbonFactor: 19, recyclability: 95, estimatedPrice: 85 },
  { name: 'Peinture intérieure éco-labellisée biosourcée', category: 'revetement', unit: 'kg', carbonFactor: 1.5, recyclability: 0, estimatedPrice: 12 },

  // --- MENUISERIES & VITRAGES ---
  { name: 'Fenêtre double vitrage cadre bois résineux d\'Europe', category: 'menuiserie', unit: 'm²', carbonFactor: 55, recyclability: 80, estimatedPrice: 310 },
  { name: 'Fenêtre double vitrage cadre alu RPT haute isolation', category: 'menuiserie', unit: 'm²', carbonFactor: 125, recyclability: 95, estimatedPrice: 480 },
  { name: 'Fenêtre double vitrage cadre PVC multi-chambres', category: 'menuiserie', unit: 'm²', carbonFactor: 85, recyclability: 60, estimatedPrice: 260 },
  { name: 'Fenêtre triple vitrage haute performance cadre bois', category: 'menuiserie', unit: 'm²', carbonFactor: 65, recyclability: 80, estimatedPrice: 460 },
  { name: 'Fenêtre triple vitrage cadre composite Bois-Alu', category: 'menuiserie', unit: 'm²', carbonFactor: 110, recyclability: 90, estimatedPrice: 590 },
  { name: 'Porte-fenêtre vitrée coulissante coulissante alu RPT', category: 'menuiserie', unit: 'm²', carbonFactor: 138, recyclability: 95, estimatedPrice: 850 },
  { name: 'Porte extérieure blindée isolée acier & bois massif', category: 'menuiserie', unit: 'm²', carbonFactor: 145, recyclability: 80, estimatedPrice: 1200 },
  { name: 'Porte intérieure alvéolaire postformée de base', category: 'menuiserie', unit: 'm²', carbonFactor: 18, recyclability: 70, estimatedPrice: 120 },
  { name: 'Porte intérieure massive en hêtre à peindre', category: 'menuiserie', unit: 'm²', carbonFactor: -6.5, recyclability: 85, estimatedPrice: 240 },
  { name: 'Bloc-porte technique coupe-feu REI30 / EI30', category: 'menuiserie', unit: 'm²', carbonFactor: 48, recyclability: 65, estimatedPrice: 380 },
  { name: 'Verrière intérieure d\'atelier en acier thermolaqué', category: 'menuiserie', unit: 'm²', carbonFactor: 82, recyclability: 98, estimatedPrice: 650 },
  { name: 'Châssis de toit vitré double vitrage type VELUX', category: 'menuiserie', unit: 'm²', carbonFactor: 95, recyclability: 80, estimatedPrice: 350 },

  // --- TECHNIQUES (CVC, ELECTRICITE & ECO-SYSTEMES) ---
  { name: 'Réseaux aérauliques VMC Double Flux (mètres linéaires)', category: 'techniques', unit: 'kg', carbonFactor: 2.8, recyclability: 70, estimatedPrice: 15 },
  { name: 'Centrale double-flux échangeur rotatif haut rdt', category: 'techniques', unit: 'kg', carbonFactor: 12.5, recyclability: 80, estimatedPrice: 4500 },
  { name: 'Pompe à chaleur air/eau bi-bloc chauffage seul', category: 'techniques', unit: 'kg', carbonFactor: 8.5, recyclability: 85, estimatedPrice: 8500 },
  { name: 'Pompe à chaleur air/air multisplit gainable', category: 'techniques', unit: 'kg', carbonFactor: 9.8, recyclability: 80, estimatedPrice: 6200 },
  { name: 'Pompe à chaleur géothermique fluide/eau sondes', category: 'techniques', unit: 'kg', carbonFactor: 11.2, recyclability: 85, estimatedPrice: 14000 },
  { name: 'Chaudière murale gaz condensation micro-accumulée', category: 'techniques', unit: 'kg', carbonFactor: 5.2, recyclability: 90, estimatedPrice: 3200 },
  { name: 'Poêle à granulés de bois (Pellets fonte d\'acier)', category: 'techniques', unit: 'kg', carbonFactor: 4.5, recyclability: 95, estimatedPrice: 3800 },
  { name: 'Chauffe-eau thermodynamique intégré sur air ambiant', category: 'techniques', unit: 'kg', carbonFactor: 7.8, recyclability: 82, estimatedPrice: 2400 },
  { name: 'Radiateur inertie fluide caloporteur aluminium', category: 'techniques', unit: 'kg', carbonFactor: 6.4, recyclability: 95, estimatedPrice: 350 },
  { name: 'Panneaux solaires photovoltaïques monocristallins', category: 'techniques', unit: 'm²', carbonFactor: 165, recyclability: 90, estimatedPrice: 220 },
  { name: 'Capteurs solaires thermiques plans à eau glycolée', category: 'techniques', unit: 'm²', carbonFactor: 85, recyclability: 92, estimatedPrice: 450 },
  { name: 'Câblages électriques cuivre de distribution', category: 'techniques', unit: 'kg', carbonFactor: 1.8, recyclability: 95, estimatedPrice: 8 },
  { name: 'Cuve de récupération d\'eau de pluie béton 5000L', category: 'techniques', unit: 'kg', carbonFactor: 0.15, recyclability: 95, estimatedPrice: 1400 },

  // ── NOUVEAUX MATÉRIAUX — ajouter dans FDES_DATABASE ──────────

  // FAÇADES
  { name: 'Bardage bois pin douglas naturel', category: 'facade' as MaterialCategory, unit: 'm²' as const, carbonFactor: -8, recyclability: 90, estimatedPrice: 45 },
  { name: 'Bardage bois mélèze autoclave', category: 'facade' as MaterialCategory, unit: 'm²' as const, carbonFactor: -6, recyclability: 85, estimatedPrice: 55 },
  { name: 'Bardage fibre-ciment plat', category: 'facade' as MaterialCategory, unit: 'm²' as const, carbonFactor: 18, recyclability: 40, estimatedPrice: 38 },
  { name: 'Bardage aluminium laqué', category: 'facade' as MaterialCategory, unit: 'm²' as const, carbonFactor: 42, recyclability: 95, estimatedPrice: 75 },
  { name: 'ITE polystyrène expansé façade', category: 'facade' as MaterialCategory, unit: 'm²' as const, carbonFactor: 12, thermalConductivity: 0.038, recyclability: 10, estimatedPrice: 28 },
  { name: 'ITE laine de roche façade', category: 'facade' as MaterialCategory, unit: 'm²' as const, carbonFactor: 8, thermalConductivity: 0.035, recyclability: 35, estimatedPrice: 32 },
  { name: 'ITE fibre de bois façade', category: 'facade' as MaterialCategory, unit: 'm²' as const, carbonFactor: -12, thermalConductivity: 0.036, recyclability: 85, estimatedPrice: 48 },
  { name: 'Enduit chaux-chanvre projeté', category: 'facade' as MaterialCategory, unit: 'm²' as const, carbonFactor: 4, recyclability: 95, estimatedPrice: 22 },
  { name: 'Pierre calcaire de taille locale', category: 'facade' as MaterialCategory, unit: 'm²' as const, carbonFactor: 22, recyclability: 90, estimatedPrice: 180 },
  { name: 'Brique de parement terre cuite', category: 'facade' as MaterialCategory, unit: 'm²' as const, carbonFactor: 28, recyclability: 85, estimatedPrice: 55 },

  // TOITURES
  { name: 'Tuiles terre cuite canal', category: 'toiture' as MaterialCategory, unit: 'm²' as const, carbonFactor: 24, recyclability: 90, estimatedPrice: 25 },
  { name: 'Tuiles béton grande onde', category: 'toiture' as MaterialCategory, unit: 'm²' as const, carbonFactor: 32, recyclability: 80, estimatedPrice: 18 },
  { name: 'Ardoise naturelle d\'Angers', category: 'toiture' as MaterialCategory, unit: 'm²' as const, carbonFactor: 15, recyclability: 95, estimatedPrice: 85 },
  { name: 'Bac acier galvanisé nervuré', category: 'toiture' as MaterialCategory, unit: 'm²' as const, carbonFactor: 38, recyclability: 98, estimatedPrice: 28 },
  { name: 'Zinc joint debout naturel', category: 'toiture' as MaterialCategory, unit: 'm²' as const, carbonFactor: 55, recyclability: 95, estimatedPrice: 95 },
  { name: 'Étanchéité bitumineuse 2 couches', category: 'toiture' as MaterialCategory, unit: 'm²' as const, carbonFactor: 18, recyclability: 20, estimatedPrice: 35 },
  { name: 'Étanchéité EPDM membrane', category: 'toiture' as MaterialCategory, unit: 'm²' as const, carbonFactor: 12, recyclability: 40, estimatedPrice: 28 },
  { name: 'Toiture végétalisée extensive', category: 'toiture' as MaterialCategory, unit: 'm²' as const, carbonFactor: -4, recyclability: 80, estimatedPrice: 65 },
  { name: 'Toiture végétalisée intensive', category: 'toiture' as MaterialCategory, unit: 'm²' as const, carbonFactor: -12, recyclability: 80, estimatedPrice: 120 },

  // STRUCTURE ENRICHIE
  { name: 'Béton géopolymère sans clinker', category: 'structure', unit: 'm³' as const, carbonFactor: 45, recyclability: 85, estimatedPrice: 220 },
  { name: 'Béton de chanvre (hempcrete)', category: 'structure', unit: 'm³' as const, carbonFactor: -80, recyclability: 95, estimatedPrice: 280 },
  { name: 'Bloc béton cellulaire AAC (Ytong)', category: 'structure', unit: 'm³' as const, carbonFactor: 95, thermalConductivity: 0.09, recyclability: 70, estimatedPrice: 180 },
  { name: 'Brique Monomur 37cm terre cuite', category: 'structure', unit: 'm³' as const, carbonFactor: 130, thermalConductivity: 0.11, recyclability: 85, estimatedPrice: 210 },
  { name: 'LVL bois lamellé-collé parallèle', category: 'structure', unit: 'm³' as const, carbonFactor: -110, recyclability: 85, estimatedPrice: 580 },
  { name: 'Paille en ballot structure', category: 'structure', unit: 'm³' as const, carbonFactor: -130, thermalConductivity: 0.052, recyclability: 100, estimatedPrice: 45 },
  { name: 'Pisé terre crue compactée', category: 'structure', unit: 'm³' as const, carbonFactor: 8, recyclability: 100, estimatedPrice: 95 },
  { name: 'Acier charpente HEA galvanisé', category: 'structure', unit: 'kg' as const, carbonFactor: 1.85, recyclability: 98, estimatedPrice: 2.8 },
  { name: 'OSB 3 structural', category: 'structure', unit: 'm³' as const, carbonFactor: 22, recyclability: 40, estimatedPrice: 280 },

  // ISOLATION ENRICHIE
  { name: 'PSE graphite gris', category: 'isolation', unit: 'm³' as const, carbonFactor: 88, thermalConductivity: 0.031, recyclability: 15, estimatedPrice: 85 },
  { name: 'XPS extrudé Styrofoam', category: 'isolation', unit: 'm³' as const, carbonFactor: 145, thermalConductivity: 0.029, recyclability: 5, estimatedPrice: 120 },
  { name: 'Laine de roche panneau Rocklaine', category: 'isolation', unit: 'm³' as const, carbonFactor: 32, thermalConductivity: 0.034, recyclability: 35, estimatedPrice: 55 },
  { name: 'Liège expansé naturel', category: 'isolation', unit: 'm³' as const, carbonFactor: -180, thermalConductivity: 0.04, recyclability: 95, estimatedPrice: 280 },
  { name: 'Chanvre en vrac épandage', category: 'isolation', unit: 'm³' as const, carbonFactor: -120, thermalConductivity: 0.048, recyclability: 100, estimatedPrice: 25 },
  { name: 'Laine de mouton Thermofleece', category: 'isolation', unit: 'm³' as const, carbonFactor: -35, thermalConductivity: 0.038, recyclability: 95, estimatedPrice: 95 },
  { name: 'Aérogel silice Spaceloft', category: 'isolation', unit: 'm²' as const, carbonFactor: 8, thermalConductivity: 0.015, recyclability: 20, estimatedPrice: 180 },
  { name: 'PIR panneau polyisocyanurate', category: 'isolation', unit: 'm³' as const, carbonFactor: 125, thermalConductivity: 0.022, recyclability: 10, estimatedPrice: 210 },

  // MENUISERIES ENRICHIES
  { name: 'Fenêtre PVC double vitrage', category: 'menuiserie', unit: 'm²' as const, carbonFactor: 85, recyclability: 50, estimatedPrice: 280 },
  { name: 'Fenêtre mixte bois-alu', category: 'menuiserie', unit: 'm²' as const, carbonFactor: 95, recyclability: 85, estimatedPrice: 420 },
  { name: 'Triple vitrage bois résineux', category: 'menuiserie', unit: 'm²' as const, carbonFactor: 48, recyclability: 80, estimatedPrice: 480 },
  { name: 'Triple vitrage alu RPT', category: 'menuiserie', unit: 'm²' as const, carbonFactor: 145, recyclability: 95, estimatedPrice: 620 },
  { name: 'Porte d\'entrée bois massif', category: 'menuiserie', unit: 'm²' as const, carbonFactor: 42, recyclability: 80, estimatedPrice: 950 },
  { name: 'Porte d\'entrée acier isolée', category: 'menuiserie', unit: 'm²' as const, carbonFactor: 95, recyclability: 90, estimatedPrice: 1200 },
  { name: 'Velux bois double vitrage', category: 'menuiserie', unit: 'm²' as const, carbonFactor: 52, recyclability: 80, estimatedPrice: 650 },
  { name: 'Baie coulissante alu RPT', category: 'menuiserie', unit: 'm²' as const, carbonFactor: 135, recyclability: 95, estimatedPrice: 680 },

  // TECHNIQUES ENRICHIS
  { name: 'PAC géothermique eau-eau', category: 'techniques', unit: 'kg' as const, carbonFactor: 12, recyclability: 85, estimatedPrice: 18000 },
  { name: 'VMC double flux haut rendement', category: 'techniques', unit: 'kg' as const, carbonFactor: 6.5, recyclability: 80, estimatedPrice: 3500 },
  { name: 'Chauffe-eau thermodynamique', category: 'techniques', unit: 'kg' as const, carbonFactor: 7.2, recyclability: 85, estimatedPrice: 2800 },
  { name: 'Chaudière biomasse granulés', category: 'techniques', unit: 'kg' as const, carbonFactor: 5.8, recyclability: 75, estimatedPrice: 12000 },
  { name: 'Plancher chauffant eau basse T°', category: 'techniques', unit: 'm²' as const, carbonFactor: 4.2, recyclability: 60, estimatedPrice: 85 },
  { name: 'Panneaux solaires thermiques', category: 'techniques', unit: 'm²' as const, carbonFactor: 85, recyclability: 70, estimatedPrice: 380 },
  { name: 'Batterie stockage lithium', category: 'techniques', unit: 'kg' as const, carbonFactor: 18, recyclability: 90, estimatedPrice: 8000 },

  // REVÊTEMENTS ENRICHIS
  { name: 'Béton ciré sol intérieur', category: 'revetement', unit: 'm²' as const, carbonFactor: 8, recyclability: 60, estimatedPrice: 65 },
  { name: 'Parquet chêne contrecollé', category: 'revetement', unit: 'm²' as const, carbonFactor: -2.8, recyclability: 70, estimatedPrice: 55 },
  { name: 'Linoléum naturel (Marmoleum)', category: 'revetement', unit: 'm²' as const, carbonFactor: 3.5, recyclability: 85, estimatedPrice: 28 },
  { name: 'Carrelage grès porcelainé XL', category: 'revetement', unit: 'm²' as const, carbonFactor: 18, recyclability: 50, estimatedPrice: 55 },
  { name: 'Pierre naturelle calcaire', category: 'revetement', unit: 'm²' as const, carbonFactor: 12, recyclability: 95, estimatedPrice: 85 },
  { name: 'Enduit chaux intérieur', category: 'revetement', unit: 'm²' as const, carbonFactor: 2.5, recyclability: 98, estimatedPrice: 18 },
  { name: 'Lambris bois sapin naturel', category: 'revetement', unit: 'm²' as const, carbonFactor: -3.2, recyclability: 90, estimatedPrice: 22 },

  // ── LOTS SUPPLEMENTAIRES ET COMPLÉMENTS RE2020 ──

  // GROS ŒUVRE SUPPS
  { name: 'Béton fibré ultra-haute performance (BFUP)', category: 'structure', unit: 'm³' as const, carbonFactor: 380, recyclability: 70, estimatedPrice: 450 },
  { name: 'Voile béton banché coffrage perdu isolant (Cofraplus)', category: 'structure', unit: 'm²' as const, carbonFactor: 48, recyclability: 75, estimatedPrice: 85 },
  { name: 'Plots de fondation hélicoïdaux en acier', category: 'structure', unit: 'kg' as const, carbonFactor: 1.5, recyclability: 98, estimatedPrice: 4.5 },

  // FAÇADES SUPPS
  { name: 'Enduit monocouche hydraulique extérieur', category: 'facade', unit: 'm²' as const, carbonFactor: 4.5, recyclability: 80, estimatedPrice: 15 },
  { name: 'Bardage bois composite co-extrudé pour façade', category: 'facade', unit: 'm²' as const, carbonFactor: 8.5, recyclability: 60, estimatedPrice: 65 },
  { name: 'Vêture PVC structurée ou résine teintée', category: 'facade', unit: 'm²' as const, carbonFactor: 14, recyclability: 50, estimatedPrice: 32 },
  { name: 'Béton architectonique matricé préfabriqué', category: 'facade', unit: 'm²' as const, carbonFactor: 45, recyclability: 85, estimatedPrice: 120 },
  { name: 'Enduit silicone teinté dans la masse de façade', category: 'facade', unit: 'm²' as const, carbonFactor: 2.8, recyclability: 40, estimatedPrice: 18 },
  { name: 'Panneau sandwich acier d\'isolation laine de roche', category: 'facade', unit: 'm²' as const, carbonFactor: 26, recyclability: 70, estimatedPrice: 48 },
  { name: 'Plaques terre cuite plates émaillées de façade', category: 'facade', unit: 'm²' as const, carbonFactor: 18, recyclability: 90, estimatedPrice: 72 },
  { name: 'Béton banché coffré décoffré avec finition peinture', category: 'facade', unit: 'm²' as const, carbonFactor: 32, recyclability: 80, estimatedPrice: 42 },

  // TOITURES SUPPS
  { name: 'Écran de sous-toiture HPV hautement respirant', category: 'toiture', unit: 'm²' as const, carbonFactor: 1.2, recyclability: 40, estimatedPrice: 4.5 },
  { name: 'Isolation toiture terrasse en plaques PIR ou XPS', category: 'toiture', unit: 'm³' as const, carbonFactor: 135, thermalConductivity: 0.024, recyclability: 10, estimatedPrice: 210 },
  { name: 'Pare-vapeur ou membrane d\'étanchéité hygrovariable', category: 'toiture', unit: 'm²' as const, carbonFactor: 0.8, recyclability: 30, estimatedPrice: 3 },
  { name: 'Bardeaux bitumés shingle d\'étanchéité', category: 'toiture', unit: 'm²' as const, carbonFactor: 16, recyclability: 20, estimatedPrice: 15 },
  { name: 'Panneaux sandwich de couverture type ISOPAN', category: 'toiture', unit: 'm²' as const, carbonFactor: 28, recyclability: 75, estimatedPrice: 55 },
  { name: 'Système d\'étanchéité liquide PU/PMMA', category: 'toiture', unit: 'm²' as const, carbonFactor: 10, recyclability: 15, estimatedPrice: 24 },
  { name: 'Couvertines et acrotères en zinc ou aluminium', category: 'toiture', unit: 'm²' as const, carbonFactor: 45, recyclability: 95, estimatedPrice: 35 },

  // ISOLATION SUPPS
  { name: 'Mousse mélamine acoustique technique (Basotect)', category: 'isolation', unit: 'm³' as const, carbonFactor: 120, thermalConductivity: 0.035, recyclability: 15, estimatedPrice: 95 },
  { name: 'Isolant réfléchissant mince multicouche thermo-réflecteur', category: 'isolation', unit: 'm²' as const, carbonFactor: 4.5, thermalConductivity: 0.033, recyclability: 60, estimatedPrice: 18 },

  // REVÊTEMENTS SUPPS
  { name: 'Chape liquide anhydrite autonivelante', category: 'revetement', unit: 'm²' as const, carbonFactor: 3.8, recyclability: 90, estimatedPrice: 18 },
  { name: 'Carreau de plâtre plein pour cloisons (alvéolé 70mm)', category: 'revetement', unit: 'm²' as const, carbonFactor: 4.2, recyclability: 85, estimatedPrice: 14 },
  { name: 'Complexe isolant de doublage (Plâtre + Polystyrène)', category: 'revetement', unit: 'm²' as const, carbonFactor: 9.5, recyclability: 50, estimatedPrice: 22 },
  { name: 'Revêtement de sol coulé en résine époxy lissée', category: 'revetement', unit: 'm²' as const, carbonFactor: 12, recyclability: 20, estimatedPrice: 45 },
  { name: 'Dalles de moquette bouclée recyclée biosourcée', category: 'revetement', unit: 'm²' as const, carbonFactor: 3.2, recyclability: 80, estimatedPrice: 28 },
  { name: 'Plaques de sol sec de chape sèche type Fermacell', category: 'revetement', unit: 'm²' as const, carbonFactor: 4.8, recyclability: 85, estimatedPrice: 35 },

  // MENUISERIES SUPPS
  { name: 'Volet roulant aluminium motorisé connecté', category: 'menuiserie', unit: 'm²' as const, carbonFactor: 35, recyclability: 90, estimatedPrice: 150 },
  { name: 'Store banne extérieur à projection toile solaire', category: 'menuiserie', unit: 'm²' as const, carbonFactor: 22, recyclability: 70, estimatedPrice: 280 },
  { name: 'Pergola bioclimatique alu à lames orientables', category: 'menuiserie', unit: 'm²' as const, carbonFactor: 98, recyclability: 95, estimatedPrice: 1200 },

  // TECHNIQUES SUPPS
  { name: 'Réseaux de plomberie et tubes en cuivre NF', category: 'techniques', unit: 'kg' as const, carbonFactor: 1.8, recyclability: 95, estimatedPrice: 12 },
  { name: 'Réseau d\'assainissement PVC (EU/EP et raccords)', category: 'techniques', unit: 'kg' as const, carbonFactor: 2.4, recyclability: 60, estimatedPrice: 4.5 },
  { name: 'Tableau électrique pré-équipé et appareillage standard', category: 'techniques', unit: 'kg' as const, carbonFactor: 8.5, recyclability: 85, estimatedPrice: 1200 },
  { name: 'Radiateurs à eau chaude haute émission acier', category: 'techniques', unit: 'kg' as const, carbonFactor: 2.5, recyclability: 98, estimatedPrice: 15 },
  { name: 'Chaudière murale gaz condensation haute performance', category: 'techniques', unit: 'kg' as const, carbonFactor: 5.2, recyclability: 90, estimatedPrice: 3200 },
  { name: 'Chauffe-eau solaire individuel avec ballon (CESI)', category: 'techniques', unit: 'kg' as const, carbonFactor: 6.8, recyclability: 85, estimatedPrice: 3800 },
  { name: 'Equipement de climatisation réversible gainable', category: 'techniques', unit: 'kg' as const, carbonFactor: 9.5, recyclability: 80, estimatedPrice: 4800 },
  { name: 'Puits provençal ou canadien de géothermie de surface', category: 'techniques', unit: 'kg' as const, carbonFactor: 3.2, recyclability: 90, estimatedPrice: 3500 },
  { name: 'Réglettes et dalles d\'éclairage fonctionnel à LED', category: 'techniques', unit: 'kg' as const, carbonFactor: 4.5, recyclability: 80, estimatedPrice: 250 },
  { name: 'Borne de recharge accélérée pour véhicule électrique', category: 'techniques', unit: 'kg' as const, carbonFactor: 12, recyclability: 85, estimatedPrice: 1200 },

  // VRD / INFRASTRUCTURE
  { name: 'Graviers concassés et tout-venant de remblais', category: 'vrd', unit: 'm³' as const, carbonFactor: 8, recyclability: 100, estimatedPrice: 32 },
  { name: 'Nappe géotextile anti-contaminant non-tissé', category: 'vrd', unit: 'm²' as const, carbonFactor: 0.6, recyclability: 20, estimatedPrice: 2 },
  { name: 'Drain annelé PVC perforé de terrassement', category: 'vrd', unit: 'kg' as const, carbonFactor: 1.8, recyclability: 85, estimatedPrice: 5 },
  { name: 'Béton de propreté faiblement dosé pour fondation', category: 'vrd', unit: 'm³' as const, carbonFactor: 110, recyclability: 85, estimatedPrice: 110 },
  { name: 'Treillis soudé métallique pour dallage béton', category: 'vrd', unit: 'kg' as const, carbonFactor: 1.2, recyclability: 99, estimatedPrice: 1.8 },
  { name: 'Membrane d\'étanchéité plastique sous dalle', category: 'vrd', unit: 'm²' as const, carbonFactor: 1.4, recyclability: 30, estimatedPrice: 2.5 },

  // ============================================================
  //  ECOSCAN RE2020 — Matériaux manquants P1 & P2
  //  35 matériaux | 8 catégories | Données INIES 2024–2025
  // ============================================================

  // ── PRIORITÉ 1 (P1) — Matériaux présents dans 85–100% des projets réels ──────

  // ── LOT 5 : Revêtements & Cloisonnements ─────────────────────────────────────
  {
    name: 'Chape anhydrite autonivelante (CAO)',
    category: 'revetement',
    unit: 'm²',
    carbonFactor: 6.8,
    recyclability: 85,
    estimatedPrice: 18,
  },
  {
    name: 'Carreau de plâtre alvéolé 70mm',
    category: 'revetement',
    unit: 'm²',
    carbonFactor: 4.2,
    recyclability: 75,
    estimatedPrice: 14,
  },
  {
    name: 'Complexe doublage PSE + plaque plâtre BA13',
    category: 'revetement',
    unit: 'm²',
    carbonFactor: 9.5,
    thermalConductivity: 0.036,
    recyclability: 25,
    estimatedPrice: 28,
  },
  {
    name: 'Complexe doublage laine de roche + BA13',
    category: 'revetement',
    unit: 'm²',
    carbonFactor: 5.8,
    thermalConductivity: 0.035,
    recyclability: 40,
    estimatedPrice: 32,
  },
  {
    name: 'Plancher sec Fermacell (2 couches)',
    category: 'revetement',
    unit: 'm²',
    carbonFactor: 7.4,
    recyclability: 70,
    estimatedPrice: 38,
  },
  {
    name: 'Revêtement sol résine époxy lissée',
    category: 'revetement',
    unit: 'm²',
    carbonFactor: 3.2,
    recyclability: 10,
    estimatedPrice: 45,
  },

  // ── LOT 2 : Façades & Clos ───────────────────────────────────────────────────
  {
    name: 'Enduit monocouche hydraulique teinté',
    category: 'facade',
    unit: 'm²',
    carbonFactor: 8.5,
    recyclability: 70,
    estimatedPrice: 16,
  },
  {
    name: 'Béton architectonique préfabriqué',
    category: 'facade',
    unit: 'm²',
    carbonFactor: 65,
    recyclability: 80,
    estimatedPrice: 120,
  },
  {
    name: 'Enduit silicone teinté dans la masse',
    category: 'facade',
    unit: 'm²',
    carbonFactor: 4.8,
    recyclability: 15,
    estimatedPrice: 22,
  },
  {
    name: 'Panneau sandwich acier — laine de roche',
    category: 'facade',
    unit: 'm²',
    carbonFactor: 22,
    thermalConductivity: 0.034,
    recyclability: 75,
    estimatedPrice: 85,
  },
  {
    name: 'Terre cuite plate émaillée de façade',
    category: 'facade',
    unit: 'm²',
    carbonFactor: 32,
    recyclability: 90,
    estimatedPrice: 95,
  },
  {
    name: 'Bardage bois composite thermotraité (WPC)',
    category: 'facade',
    unit: 'm²',
    carbonFactor: 14,
    recyclability: 40,
    estimatedPrice: 72,
  },

  // ── LOT 3 : Toitures & Étanchéité ────────────────────────────────────────────
  {
    name: 'Écran sous-toiture HPV respirant',
    category: 'toiture',
    unit: 'm²',
    carbonFactor: 1.8,
    recyclability: 20,
    estimatedPrice: 4.5,
  },
  {
    name: 'Isolation toiture terrasse XPS sous étanchéité',
    category: 'toiture',
    unit: 'm²',
    carbonFactor: 14.5,
    thermalConductivity: 0.029,
    recyclability: 5,
    estimatedPrice: 28,
  },
  {
    name: 'Isolation toiture terrasse PIR (Polyisocyanurate)',
    category: 'toiture',
    unit: 'm²',
    carbonFactor: 12.5,
    thermalConductivity: 0.022,
    recyclability: 10,
    estimatedPrice: 32,
  },
  {
    name: 'Frein vapeur hygrovariable Intello/DB+',
    category: 'toiture',
    unit: 'm²',
    carbonFactor: 0.9,
    recyclability: 15,
    estimatedPrice: 3.8,
  },
  {
    name: 'Bardeaux bitumés shingle',
    category: 'toiture',
    unit: 'm²',
    carbonFactor: 9.2,
    recyclability: 15,
    estimatedPrice: 22,
  },
  {
    name: 'Couvertines alu/zinc acrotère et faîtage',
    category: 'toiture',
    unit: 'm²',
    carbonFactor: 12,
    recyclability: 95,
    estimatedPrice: 45,
  },

  // ── LOT 7 : CVC & Équipements ────────────────────────────────────────────────
  {
    name: 'Chaudière gaz condensation murale',
    category: 'techniques',
    unit: 'kg',
    carbonFactor: 5.2,
    recyclability: 90,
    estimatedPrice: 3200,
  },
  {
    name: 'Borne de recharge VE (IRVE) — 7kW',
    category: 'techniques',
    unit: 'kg',
    carbonFactor: 4.8,
    recyclability: 85,
    estimatedPrice: 1200,
  },
  {
    name: 'Volet roulant alu motorisé (occultant)',
    category: 'menuiserie',
    unit: 'm²',
    carbonFactor: 18,
    recyclability: 90,
    estimatedPrice: 320,
  },
  {
    name: 'Ballon d\'eau chaude solaire CESI 300L',
    category: 'techniques',
    unit: 'kg',
    carbonFactor: 6.8,
    recyclability: 80,
    estimatedPrice: 4500,
  },
  {
    name: 'Climatisation réversible gainable',
    category: 'techniques',
    unit: 'kg',
    carbonFactor: 11.5,
    recyclability: 80,
    estimatedPrice: 5800,
  },
  {
    name: 'Puits canadien/provençal (géothermique air)',
    category: 'techniques',
    unit: 'kg',
    carbonFactor: 3.2,
    recyclability: 70,
    estimatedPrice: 3500,
  },

  // ── PRIORITÉ 2 (P2) — Matériaux courants dans 60–80% des projets ─────────────

  // ── LOT 7 : Plomberie & Réseaux ──────────────────────────────────────────────
  {
    name: 'Réseau plomberie cuivre ø15–22mm',
    category: 'techniques',
    unit: 'kg',
    carbonFactor: 3.8,
    recyclability: 95,
    estimatedPrice: 12,
  },
  {
    name: 'Réseau PVC assainissement EU/EP ø100–160mm',
    category: 'techniques',
    unit: 'kg',
    carbonFactor: 2.4,
    recyclability: 30,
    estimatedPrice: 6,
  },
  {
    name: 'Tableau électrique + appareillage (lot électricité)',
    category: 'techniques',
    unit: 'kg',
    carbonFactor: 4.5,
    recyclability: 85,
    estimatedPrice: 2800,
  },
  {
    name: 'Radiateurs acier à eau (chauffage central)',
    category: 'techniques',
    unit: 'kg',
    carbonFactor: 5.8,
    recyclability: 95,
    estimatedPrice: 350,
  },

  // ── LOT 8 NOUVEAU : VRD & Terrassement ───────────────────────────────────────
  {
    name: 'Graviers et remblais terrassement (0/31.5)',
    category: 'vrd',
    unit: 'm³',
    carbonFactor: 4.2,
    recyclability: 90,
    estimatedPrice: 28,
  },
  {
    name: 'Géotextile non-tissé anti-contaminant 200g',
    category: 'vrd',
    unit: 'm²',
    carbonFactor: 0.8,
    recyclability: 20,
    estimatedPrice: 1.8,
  },
  {
    name: 'Drain PVC annelé ø100mm (drainage fondations)',
    category: 'vrd',
    unit: 'kg',
    carbonFactor: 2.1,
    recyclability: 30,
    estimatedPrice: 4.5,
  },
  {
    name: 'Béton de propreté C16/20 (fond de fouille)',
    category: 'vrd',
    unit: 'm³',
    carbonFactor: 195,
    recyclability: 80,
    estimatedPrice: 95,
  },
  {
    name: 'Treillis soudé acier dallage (ST25)',
    category: 'vrd',
    unit: 'kg',
    carbonFactor: 1.1,
    recyclability: 99,
    estimatedPrice: 1.4,
  },
  {
    name: 'Membrane d\'étanchéité sous dallage (PE 200µ)',
    category: 'vrd',
    unit: 'm²',
    carbonFactor: 0.35,
    recyclability: 15,
    estimatedPrice: 1.2,
  },

  // ── LOT 4 : Isolation — 2 manquants P2 ───────────────────────────────────────
  {
    name: 'Isolant réfléchissant mince multicouche (Actis)',
    category: 'isolation',
    unit: 'm²',
    carbonFactor: 1.4,
    thermalConductivity: 0.025,
    recyclability: 30,
    estimatedPrice: 12,
  },
  {
    name: 'Mousse mélamine (Basotect) acoustique',
    category: 'isolation',
    unit: 'm³',
    carbonFactor: 38,
    thermalConductivity: 0.035,
    recyclability: 20,
    estimatedPrice: 280,
  },

  // ── LOT 6 : Menuiseries — protection solaire ─────────────────────────────────
  {
    name: 'Store banne extérieur toile solaire',
    category: 'menuiserie',
    unit: 'm²',
    carbonFactor: 8.5,
    recyclability: 40,
    estimatedPrice: 280,
  },
  {
    name: 'Pergola bioclimatique alu (lames orientables)',
    category: 'menuiserie',
    unit: 'm²',
    carbonFactor: 28,
    recyclability: 95,
    estimatedPrice: 680,
  }
];
