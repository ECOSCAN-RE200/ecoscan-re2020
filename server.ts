/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI, Type } from '@google/genai';
import Stripe from 'stripe';
import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';

// Initialize Firebase Admin lazily to prevent server crashes if credentials are dynamically populated
let firebaseAdminApp: admin.app.App | null = null;
function getFirebaseAdmin(): admin.app.App | null {
  if (!firebaseAdminApp) {
    try {
      const firebaseConfigPath = path.join(process.cwd(), 'firebase-applet-config.json');
      const fallbackProjectId = process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT;
      
      if (fs.existsSync(firebaseConfigPath)) {
        const config = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8'));
        firebaseAdminApp = admin.initializeApp({
          projectId: config.projectId || fallbackProjectId,
        });
      } else if (fallbackProjectId) {
        firebaseAdminApp = admin.initializeApp({
          projectId: fallbackProjectId,
        });
      } else {
        firebaseAdminApp = admin.initializeApp();
      }
    } catch (e: any) {
      if (e.code === 'app/duplicate-app') {
        firebaseAdminApp = admin.app();
      } else {
        console.error('[EcoScan Firebase Admin] Initialization failed:', e);
      }
    }
  }
  return firebaseAdminApp;
}

function getFirestoreServer() {
  const adminApp = getFirebaseAdmin();
  if (!adminApp) return null;
  
  // Detect custom databaseId from config or environment variable
  let databaseId: string | undefined = undefined;
  try {
    const firebaseConfigPath = path.join(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(firebaseConfigPath)) {
      const config = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8'));
      databaseId = config.firestoreDatabaseId;
    }
  } catch (e) {
    console.warn('[EcoScan Firebase Admin] Could not read databaseId from config file:', e);
  }

  // Support environment variable override if set in Render
  if (process.env.VITE_FIREBASE_DATABASE_ID) {
    databaseId = process.env.VITE_FIREBASE_DATABASE_ID;
  }

  if (databaseId) {
    try {
      return getFirestore(adminApp, databaseId);
    } catch (err) {
      console.error(`[EcoScan Firebase Admin] Failed to initialize Firestore with custom databaseId "${databaseId}":`, err);
    }
  }
  return getFirestore(adminApp);
}

// Initialize Stripe Client dynamically with runtime secret keys
let stripeClient: Stripe | null = null;
function getStripeInstance(): Stripe | null {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey || secretKey === 'MY_STRIPE_SECRET_KEY' || secretKey.trim().length === 0) {
    return null;
  }
  if (!stripeClient) {
    stripeClient = new Stripe(secretKey, {
      apiVersion: '2025-01-27.acacia' as any,
    });
  }
  return stripeClient;
}

async function startServer() {
  const app = express();
  
  // On Render or other standard cloud providers, we must listen to their custom port. 
  // Otherwise, inside Google AI Studio, we must strictly bind to port 3000 as mandated by the sandbox reverse proxy.
  let PORT = 3000;
  if (process.env.RENDER === 'true' && process.env.PORT) {
    PORT = parseInt(process.env.PORT, 10);
  } else if (process.env.PORT && !process.env.K_SERVICE) {
    PORT = parseInt(process.env.PORT, 10);
  }

  // Stripe webhook route needs raw body for key verification
  // We place it BEFORE express.json() so the payload stream doesn't get consumed
  app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), async (req: any, res: any) => {
    const stripe = getStripeInstance();
    const signature = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!stripe) {
      console.warn('[Stripe Webhook] Received webhook but Stripe key is not configured.');
      return res.status(400).send('Stripe is not configured in environment variables.');
    }

    let event: Stripe.Event;

    try {
      const payload = req.body;
      if (webhookSecret && signature) {
        event = stripe.webhooks.constructEvent(payload, signature as string, webhookSecret);
      } else {
        console.warn('[Stripe Webhook] Webhook signature verification bypassed. STRIPE_WEBHOOK_SECRET is empty.');
        event = JSON.parse(payload.toString()) as Stripe.Event;
      }
    } catch (err: any) {
      console.error(`[Stripe Webhook] Signature verification failed:`, err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    console.log(`[Stripe Webhook] Received Event Type: ${event.type}`);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const { userId, planType, projectId } = session.metadata || {};

      console.log('[Stripe Webhook] Session completed for:', { userId, planType, projectId });

      if (userId) {
        const dbServer = getFirestoreServer();
        if (dbServer) {
          try {
            const userRef = dbServer.collection('users').doc(userId);

            if (planType === 'single-report') {
              if (projectId) {
                // Read & append unlocked report inside dynamic transactions
                await dbServer.runTransaction(async (transaction) => {
                  const userDoc = await transaction.get(userRef);
                  const currentUnlocks = userDoc.exists ? (userDoc.data()?.unlockedReports || []) : [];
                  if (!currentUnlocks.includes(projectId)) {
                    transaction.set(userRef, {
                      unlockedReports: [...currentUnlocks, projectId],
                      updatedAt: admin.firestore.FieldValue.serverTimestamp()
                    }, { merge: true });
                  }
                });
                console.log(`[Stripe Webhook] Successfully unlocked report ID: ${projectId} for user UID: ${userId}`);
              } else {
                console.warn('[Stripe Webhook] Received single-report buy but projectId metadata is empty');
              }
            } else if (planType === 'pro' || planType === 'enterprise') {
              await userRef.set({
                tier: planType,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
              }, { merge: true });
              console.log(`[Stripe Webhook] Upgraded user UID: ${userId} to Subscription Tier: ${planType}`);
            }
          } catch (dbError: any) {
            console.error('[Stripe Webhook] Failed writing update to Firestore DB:', dbError);
          }
        } else {
          console.error('[Stripe Webhook] Server-side Firestore client could not be loaded.');
        }
      } else {
        console.warn('[Stripe Webhook] Received completion event but no userId metadata is specified');
      }
    }

    res.json({ received: true });
  });

  // Middleware for parsing JSON (Applied to all other routes)
  app.use(express.json());

  // API router
  app.post('/api/gemini/analyze', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim().length < 20) {
        return res.status(400).json({
          error: 'Le Secret GEMINI_API_KEY n\'est pas configuré ou est invalide. Veuillez renseigner une clé API valide (d\'au moins 20 caractères) dans Settings > Secrets pour activer le diagnostic IA.',
        });
      }

      const { project } = req.body;
      if (!project) {
        return res.status(400).json({ error: 'Données du projet manquantes.' });
      }

      // Lazy-initialization of GoogleGenAI
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const clientPrompt = `En tant qu'ingénieur en écoconception du bâtiment et expert RE2020, analyse la fiche environnementale suivante du projet "${project.name}" situé à ${project.location}.

Voici les caractéristiques du projet :
- Typologie : ${project.type} (surface habitable ou plancher de ${project.surfaceArea} m²)
- Zone Climatique : ${project.zone}
- Objectif Réglementaire de performance : ${project.target}
- Consommations d'énergie d'opération estimées :
  - Mode de chauffage : ${project.energy.heatingMode}
  - Consommation chauffage : ${project.energy.annualHeatingConsumption} kWh/m²/an
  - Autres postes raccordés : ${project.energy.otherConsumptions} kWh/m²/an

Liste des matériaux saisis :
${project.materials.length === 0 ? "Aucun matériau saisi." : project.materials.map((m: any) => `- [ID: ${m.id}] ${m.name} (${m.category}) : ${m.quantity} ${m.unit}, Épaisseur: ${m.thickness || "N/A"} cm, Lambda: ${m.thermalConductivity || "N/A"} W/m.K, Recyclabilité: ${m.recyclability}%, FDES Carbon factor: ${m.carbonFactor} kg CO2 eq /unité`).join('\n')}

Calcule la cohérence écologique de ces choix (en tenant compte d'indicateurs RE2020 comme le carbone des matériaux Ic_construction ou l'énergie Ic_énergie). Propose des scores sur 100, une évaluation de conformité, liste des points forts, et suggère pour chaque matériau à fort potentiel carbone des alternatives spécifiques concrètes (par ex: bois de structure ou d'ossature, béton bas ou très bas carbone pour les fondations/dalles, ouate de cellulose ou fibre de bois pour l'isolation, fenêtres bois, etc.). Réponds en français de manière hyper-professionnelle et constructive.`;

      let response;
      let primaryModel = 'gemini-3.5-flash';
      let fallbackModel = 'gemini-flash-latest';

      try {
        response = await ai.models.generateContent({
          model: primaryModel,
          contents: clientPrompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                globalScore: { type: Type.INTEGER, description: "Note globale d'éco-conception de 0 à 100" },
                carbonEmbodiesScore: { type: Type.INTEGER, description: "Note d'empreinte carbone des matériaux de 0 à 100" },
                carbonOperationalScore: { type: Type.INTEGER, description: "Note d'énergie opérationnelle de 0 à 100" },
                thermalPerformanceScore: { type: Type.INTEGER, description: "Note de performance thermique globale de 0 à 100" },
                analysisSummary: { type: Type.STRING, description: "Synthèse textuelle du projet et de sa qualité environnementale" },
                pointsForts: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Liste des points forts écologiques majeurs du projet"
                },
                pistesAmelioration: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Liste de pistes concrètes d'amélioration d'éco-conception"
                },
                re2020Status: {
                  type: Type.STRING,
                  description: 'Estimation de conformité RE2020 : "conforme", "limite", "non_conforme"'
                },
                re2020Explanation: { type: Type.STRING, description: "Justification du statut réglementaire estimé" },
                alternatives: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      originalMaterialId: { type: Type.STRING },
                      originalMaterialName: { type: Type.STRING },
                      suggestedMaterial: { type: Type.STRING, description: "Matériau alternatif éco-conçu recommandé" },
                      carbonSaving: { type: Type.NUMBER, description: "Pourcentage d'économie de gaz à effet de serre (0-100)" },
                      reason: { type: Type.STRING, description: "Bénéfice technique et environnemental" }
                    },
                    required: ["originalMaterialId", "originalMaterialName", "suggestedMaterial", "carbonSaving", "reason"]
                  }
                }
              },
              required: [
                "globalScore",
                "carbonEmbodiesScore",
                "carbonOperationalScore",
                "thermalPerformanceScore",
                "analysisSummary",
                "pointsForts",
                "pistesAmelioration",
                "re2020Status",
                "re2020Explanation",
                "alternatives"
              ]
            }
          }
        });
      } catch (primaryModelError: any) {
        console.warn(`Primary model (${primaryModel}) failed or is not available. Falling back to ${fallbackModel}. Error:`, primaryModelError.message || primaryModelError);
        
        // Attempt fallback model
        response = await ai.models.generateContent({
          model: fallbackModel,
          contents: clientPrompt,
          config: {
            responseMimeType: 'application/json',
            // Keep same schema config for the fallback
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                globalScore: { type: Type.INTEGER, description: "Note globale d'éco-conception de 0 à 100" },
                carbonEmbodiesScore: { type: Type.INTEGER, description: "Note d'empreinte carbone des matériaux de 0 à 100" },
                carbonOperationalScore: { type: Type.INTEGER, description: "Note d'énergie opérationnelle de 0 à 100" },
                thermalPerformanceScore: { type: Type.INTEGER, description: "Note de performance thermique globale de 0 à 100" },
                analysisSummary: { type: Type.STRING, description: "Synthèse textuelle du projet et de sa qualité environnementale" },
                pointsForts: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Liste des points forts écologiques majeurs du projet"
                },
                pistesAmelioration: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Liste de pistes concrètes d'amélioration d'éco-conception"
                },
                re2020Status: {
                  type: Type.STRING,
                  description: 'Estimation de conformité RE2020 : "conforme", "limite", "non_conforme"'
                },
                re2020Explanation: { type: Type.STRING, description: "Justification du statut réglementaire estimé" },
                alternatives: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      originalMaterialId: { type: Type.STRING },
                      originalMaterialName: { type: Type.STRING },
                      suggestedMaterial: { type: Type.STRING, description: "Matériau alternatif éco-conçu recommandé" },
                      carbonSaving: { type: Type.NUMBER, description: "Pourcentage d'économie de gaz à effet de serre (0-100)" },
                      reason: { type: Type.STRING, description: "Bénéfice technique et environnemental" }
                    },
                    required: ["originalMaterialId", "originalMaterialName", "suggestedMaterial", "carbonSaving", "reason"]
                  }
                }
              },
              required: [
                "globalScore",
                "carbonEmbodiesScore",
                "carbonOperationalScore",
                "thermalPerformanceScore",
                "analysisSummary",
                "pointsForts",
                "pistesAmelioration",
                "re2020Status",
                "re2020Explanation",
                "alternatives"
              ]
            }
          }
        });
      }

      if (!response || !response.text) {
        throw new Error("L'API Gemini n'a pas renvoyé de réponse textuelle.");
      }

      const rawText = response.text;
      let diagnosticData: any = null;

      try {
        // Strip out enclosing markdown block backticks if present
        let cleanText = rawText.trim();
        if (cleanText.startsWith('```')) {
          cleanText = cleanText.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/, '');
        }
        cleanText = cleanText.trim();
        diagnosticData = JSON.parse(cleanText);
      } catch (parseError) {
        console.warn('First parse attempt failed, trying raw string extraction patterns:', parseError);
        // Attempt aggressive cleanup with regex to extract content inside the outermost curly braces
        try {
          const jsonMatch = rawText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            diagnosticData = JSON.parse(jsonMatch[0]);
          } else {
            throw parseError;
          }
        } catch (secondaryError: any) {
          console.error('All JSON parsing attempts failed. Raw response text was:', rawText);
          return res.status(500).json({
            error: 'La réponse structurée renvoyée par le modèle d\'IA n\'a pas pu être convertie en format exploitable. Veuillez réessayer le diagnostic.',
            details: secondaryError.message || secondaryError,
            rawText: rawText.substring(0, 1000)
          });
        }
      }

      // Final validation of crucial parsed properties just in case
      if (typeof diagnosticData.globalScore !== 'number') {
        diagnosticData.globalScore = 70;
      }
      if (!Array.isArray(diagnosticData.pointsForts)) {
        diagnosticData.pointsForts = ["Analyse globale effectuée pour le projet."];
      }
      if (!Array.isArray(diagnosticData.pistesAmelioration)) {
        diagnosticData.pistesAmelioration = ["Envisager l'augmentation de la part de bio-sourcés."];
      }

      res.json({ diagnostic: diagnosticData });

    } catch (error: any) {
      console.error('Gemini Diagnostic General Endpoint Error:', error);
      res.status(500).json({ error: error.message || 'Une erreur système est survenue lors du diagnostic IA.' });
    }
  });

  // Stripe Checkout Session Creation End-Point
  app.post('/api/stripe/create-checkout-session', async (req: any, res: any) => {
    try {
      const { userId, planType, projectId } = req.body;

      if (!userId) {
        return res.status(400).json({ error: "L'identifiant utilisateur (userId) est requis." });
      }

      const stripe = getStripeInstance();
      if (!stripe) {
        return res.status(400).json({
          error: "Le Secret STRIPE_SECRET_KEY de production n'est pas configuré sur ce serveur. Vous pouvez utiliser le mode simulateur sécurisé pour faire l'évaluation.",
          isMissingCredentials: true
        });
      }

      // Determine correct URL based on environmental configuration
      const baseUrl = process.env.APP_URL || req.headers.referer || 'http://localhost:3000';
      const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
      
      const successUrl = `${cleanBaseUrl}/?payment=success&session_id={CHECKOUT_SESSION_ID}${projectId ? `&project_id=${projectId}` : ''}`;
      const cancelUrl = `${cleanBaseUrl}/?payment=cancel`;

      let lineItem: any;

      if (planType === 'single-report') {
        lineItem = {
          price_data: {
            currency: 'eur',
            product_data: {
              name: 'EcoScan RE2020 - Rapport Unique',
              description: `Déblocage immédiat de l'export PDF certifié pour le projet: ${projectId || 'Sélectionné'}`,
            },
            unit_amount: 1900, // 19.00 EUR
          },
          quantity: 1,
        };
      } else if (planType === 'pro') {
        lineItem = {
          price_data: {
            currency: 'eur',
            product_data: {
              name: 'SaaS RE2020 - Solo Architecte',
              description: 'Accès illimité à vie/mensuel pour calculs carbone illimités et fiches d\'ACV',
            },
            unit_amount: 2900, // 29.00 EUR
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        };
      } else if (planType === 'enterprise') {
        lineItem = {
          price_data: {
            currency: 'eur',
            product_data: {
              name: 'SaaS RE2020 - Cabinet Agence',
              description: 'Mode d\'agence Whitelabel avec logo et couleurs personnalisés + variantes',
            },
            unit_amount: 7900, // 79.00 EUR
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        };
      } else {
        return res.status(400).json({ error: "Type de plan invalide. Choisissez 'single-report', 'pro' ou 'enterprise'." });
      }

      console.log('[Stripe Session] Creating checkout session for user:', userId, 'and plan:', planType);

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [lineItem],
        mode: planType === 'single-report' ? 'payment' : 'subscription',
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          userId: userId,
          planType: planType,
          projectId: projectId || '',
        },
      });

      res.json({ url: session.url, id: session.id });
    } catch (error: any) {
      console.error('[Stripe Session] Error processing request:', error);
      res.status(500).json({ error: error.message || 'Une erreur est survenue lors de la redirection vers Stripe.' });
    }
  });

  // Stripe Billing / Subscription Portal Redirection End-Point
  app.post('/api/stripe/create-portal-session', async (req: any, res: any) => {
    try {
      const { userId } = req.body;

      if (!userId) {
        return res.status(400).json({ error: "L'identifiant de l'utilisateur (userId) est requis." });
      }

      const stripe = getStripeInstance();
      const dbServer = getFirestoreServer();

      if (!stripe) {
        return res.status(400).json({ error: "Le Secret STRIPE_SECRET_KEY n'est pas ou est mal configuré sur ce serveur." });
      }

      if (!dbServer) {
        return res.status(500).json({ error: "La connexion interne à la base de données Firestore a échoué." });
      }

      // Check user email using the dynamic admin SDK
      const userDoc = await dbServer.collection('users').doc(userId).get();
      const userData = userDoc.exists ? userDoc.data() : null;
      const userEmail = userData?.email || '';

      const baseUrl = process.env.APP_URL || req.headers.referer || 'http://localhost:3000';
      const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;

      let customerId = '';
      if (userEmail) {
        const customers = await stripe.customers.list({ email: userEmail, limit: 1 });
        if (customers.data.length > 0) {
          customerId = customers.data[0].id;
        }
      }

      if (!customerId) {
        // Automatically create customer on Stripe if they don't exist yet
        const customer = await stripe.customers.create({
          email: userEmail || undefined,
          metadata: { userId },
        });
        customerId = customer.id;
      }

      const portalSession = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${cleanBaseUrl}/`,
      });

      res.json({ url: portalSession.url });
    } catch (error: any) {
      console.error('[Stripe Portal] Error processing portal session:', error);
      res.status(500).json({ error: error.message || 'Une erreur est survenue lors de la création de la session portail.' });
    }
  });

  // Determine production mode robustly (even if NODE_ENV is not explicitly set in the container)
  const isProduction = process.env.NODE_ENV === 'production' || 
    (typeof __filename !== 'undefined' && __filename.endsWith('.cjs')) || 
    (typeof __dirname !== 'undefined' && __dirname.includes('dist'));
  
  console.log(`[EcoScan Server] Starting up with characteristics:`, {
    NODE_ENV: process.env.NODE_ENV,
    filename: typeof __filename !== 'undefined' ? __filename : 'ESM_MODE_NO_FILENAME',
    dirname: typeof __dirname !== 'undefined' ? __dirname : 'ESM_MODE_NO_DIRNAME',
    cwd: process.cwd(),
    isProduction
  });

  // Serve static files & frontend router in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // In production, server.cjs is located inside the 'dist' directory, so __dirname is the target static path
    const distPath = typeof __dirname !== 'undefined' ? __dirname : path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server started on http://localhost:${PORT}`);
  });
}

startServer();
