/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, CheckCircle, MapPin, Phone, Mail, User, Sparkles, Send, Layers } from 'lucide-react';
import { FicheProject } from '../types';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface RgeLeadFormProps {
  project: FicheProject;
  userId?: string | null;
}

export default function RgeLeadForm({ project, userId }: RgeLeadFormProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    postalCode: project.location || '',
  });
  const [selectedMatIds, setSelectedMatIds] = useState<string[]>(
    project.materials.map(m => m.id)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleMaterialSelection = (id: string) => {
    setSelectedMatIds(prev => 
      prev.includes(id) ? prev.filter(mId => mId !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (project.materials.length === 0) {
      setErrorMsg("Veuillez d'abord ajouter au moins un éco-matériau ou isolant à votre étude pour solliciter un devis.");
      return;
    }
    if (selectedMatIds.length === 0) {
      setErrorMsg("Veuillez sélectionner au moins un matériau à évaluer par les artisans RGE.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    // Filter down to details of chosen materials
    const chosenMaterials = project.materials
      .filter(m => selectedMatIds.includes(m.id))
      .map(m => ({
        name: m.name,
        category: m.category,
        quantity: m.quantity,
        unit: m.unit,
      }));

    try {
      await addDoc(collection(db, 'leads'), {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        postalCode: formData.postalCode,
        projectName: project.name,
        projectId: project.id || 'local-init',
        chosenMaterials,
        ownerId: userId || 'anonymous',
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      setIsSuccess(true);
      setFormData({ fullName: '', email: '', phone: '', postalCode: project.location || '' });
    } catch (err: any) {
      console.error('[RGE Lead Submit Error]:', err);
      setErrorMsg("Impossible d'enregistrer votre demande pour le moment. Veuillez vérifier votre connexion ou rééssayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 md:p-8 text-center space-y-4 shadow-xs animate-fade-in text-emerald-950">
        <div className="mx-auto w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-md">
          <CheckCircle className="w-6 h-6 animate-pulse" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-base font-black tracking-tight text-emerald-900">Demande de devis RGE Transmise !</h3>
          <p className="text-xs text-emerald-800 font-medium leading-relaxed max-w-md mx-auto">
            Nous avons enregistré vos métrés éco-carbone pour le projet <strong className="font-extrabold text-emerald-955">"{project.name}"</strong>. Vos requêtes de devis sont transmises à nos plateformes d'artisans certifiés RGE (Effy/Travaux.com) et partenaires régionaux.
          </p>
        </div>
        <hr className="border-emerald-100 max-w-xs mx-auto" />
        <div className="text-[10px] text-emerald-700 italic font-semibold">
          Un conseiller qualifié RGE prendra contact avec vous sous 48h pour estimer vos primes MaPrimeRénov'.
        </div>
        <button
          type="button"
          onClick={() => setIsSuccess(false)}
          className="cursor-pointer font-bold text-xs bg-emerald-700 hover:bg-emerald-800 text-white py-2 px-5 rounded-xl transition-all shadow-sm"
        >
          Faire une nouvelle demande
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-860 to-slate-950 text-white rounded-3xl p-6 md:p-8 border border-slate-800 shadow-xl space-y-6">
      
      {/* HEADER DIAL */}
      <div className="flex items-start gap-3.5">
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl shrink-0">
          <ShieldCheck className="w-6 h-6 shrink-0" />
        </div>
        <div className="text-left space-y-1">
          <div className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/10 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest leading-none">
            <Sparkles className="w-2.5 h-2.5 shrink-0" /> Option de Courtage RGE (Génération de Leads)
          </div>
          <h3 className="text-base font-black tracking-tight text-slate-100">
            Obtenir des devis d'artisans certifiés RGE 🔨
          </h3>
          <p className="text-[11px] text-slate-400 font-medium leading-normal">
            Générez des revenus d'affiliation et accélérez votre chantier en transmettant vos métrés FDES aux experts d'isolation thermique par l'extérieur (ITE) et de pompes à chaleur.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 text-left">
        
        {/* SELECT MATERIALS */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-emerald-400" /> Sélectionnez les matériaux pour le devis ({project.materials.length || 0})
          </label>
          
          {project.materials.length === 0 ? (
            <div className="bg-slate-850/60 border border-slate-800 rounded-2xl p-3.5 text-center text-xs text-slate-400 font-medium font-mono">
              Aucun composant n'a été ajouté au projet pour le moment.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1 border border-slate-850 p-2.5 rounded-2xl bg-slate-900/40">
              {project.materials.map(m => {
                const isSelected = selectedMatIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMaterialSelection(m.id)}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-bold transition-all text-left ${
                      isSelected 
                        ? 'bg-emerald-950/40 border-emerald-555 text-emerald-300' 
                        : 'bg-slate-850/40 border-slate-800 text-slate-400 hover:border-slate-750'
                    }`}
                  >
                    <input 
                      type="checkbox"
                      checked={isSelected}
                      readOnly
                      className="accent-emerald-550 shrink-0 cursor-pointer pointer-events-none"
                    />
                    <div className="truncate flex-1">
                      <div className="truncate select-none text-[11px]">{m.name}</div>
                      <div className="text-[9px] font-medium text-slate-500 font-mono capitalize">
                        {m.quantity} {m.unit}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* INPUT FIELDS GROUP */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nom Complet</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <User className="w-3.5 h-3.5" />
              </span>
              <input 
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                placeholder="Ex: Jean Dupont"
                className="w-full pl-9 pr-3 py-2 bg-slate-850 border border-slate-800/80 focus:border-emerald-500 rounded-xl text-xs font-semibold text-slate-250 placeholder-slate-550"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Numéro de Téléphone</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Phone className="w-3.5 h-3.5" />
              </span>
              <input 
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="Ex: 06 12 34 56 78"
                className="w-full pl-9 pr-3 py-2 bg-slate-850 border border-slate-800/80 focus:border-emerald-500 rounded-xl text-xs font-semibold text-slate-250 placeholder-slate-550"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Courriel Professionnel/Client</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Mail className="w-3.5 h-3.5" />
              </span>
              <input 
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="Ex: architecture@bureau.fr"
                className="w-full pl-9 pr-3 py-2 bg-slate-850 border border-slate-800/80 focus:border-emerald-500 rounded-xl text-xs font-semibold text-slate-250 placeholder-slate-550"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Code Postal ou Département</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <MapPin className="w-3.5 h-3.5" />
              </span>
              <input 
                type="text"
                required
                value={formData.postalCode}
                onChange={(e) => setFormData(prev => ({ ...prev, postalCode: e.target.value }))}
                placeholder="Ex: 33600"
                className="w-full pl-9 pr-3 py-2 bg-slate-850 border border-slate-800/80 focus:border-emerald-500 rounded-xl text-xs font-semibold text-slate-250 placeholder-slate-550"
              />
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="text-[11px] font-bold text-rose-450 bg-rose-950/20 border border-rose-900/30 p-2.5 rounded-xl text-rose-400">
            {errorMsg}
          </div>
        )}

        {/* BUTTON ACTIONS */}
        <button
          type="submit"
          disabled={isSubmitting || project.materials.length === 0}
          className="w-full cursor-pointer bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 border border-emerald-500/20 text-white font-black text-xs py-3 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              <span>Traitement des métrés...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4 shrink-0" />
              <span>Transmettre ma Demande et Obtenir des Devis RGE Gratuits 🚀</span>
            </>
          )}
        </button>

        <div className="flex justify-center items-center gap-1.5 opacity-60 text-[9px] uppercase font-black tracking-widest text-slate-400 text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Données chiffrées & RGPD garanties
        </div>

      </form>
    </div>
  );
}
