import React, { useState, useEffect, useRef } from 'react';
import { useStore, UserProfile } from '../../store/useStore';
import { User, FileText, Zap, Target, Flag, Key, Upload, FileType } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Use unpkg for the worker to avoid Vite build issues with pdfjs web workers
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

export function ProfileStage() {
  const { profile, setProfile } = useStore();
  const [formData, setFormData] = useState<Partial<UserProfile>>({});
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) setFormData(profile);
  }, [profile]);

  const handleChange = (k: keyof UserProfile, v: string) => {
    setFormData(prev => ({ ...prev, [k]: v }));
  };

  const handleSave = () => {
    setProfile(formData as UserProfile);
    // Move to next stage if we have a resume, otherwise just save
    if (!formData.resume || formData.resume.length < 60) {
      console.warn("Resume is empty or too short.");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      
      if (file.name.toLowerCase().endsWith('.pdf')) {
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(" ");
          fullText += pageText + "\n";
        }
        handleChange('resume', fullText.trim());
      } else if (file.name.toLowerCase().endsWith('.docx')) {
        const result = await mammoth.extractRawText({ arrayBuffer });
        handleChange('resume', result.value.trim());
      } else {
        alert("Unsupported file format. Please upload a PDF or DOCX.");
      }
    } catch (err) {
      console.error(err);
      alert("Error parsing file.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-green-bg to-white border border-green/20 rounded-2xl p-10 relative overflow-hidden shadow-sm">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-green-light/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-green/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-3xl font-heading font-extrabold mb-2 text-text">Your Career Profile</h1>
          <p className="text-green-dark font-medium text-lg mb-6">Build your baseline for AI-powered applications.</p>
          <div className="flex flex-wrap gap-3">
            {['🇦🇪 UAE Jobs', '🇩🇪 Germany Jobs', '🔒 Stored locally', '✦ No account needed'].map((chip, idx) => (
              <span key={idx} className="bg-white/60 border border-green/10 px-3 py-1.5 rounded-lg text-xs font-semibold text-green-dark shadow-sm backdrop-blur-md">
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Details */}
        <div className="card p-6 col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <User size={18} className="text-green" />
            <h2 className="font-heading font-bold">Personal Details</h2>
          </div>
          <div className="space-y-3">
            <input placeholder="Full Name" value={formData.name || ''} onChange={e => handleChange('name', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            <input placeholder="Current Title" value={formData.role || ''} onChange={e => handleChange('role', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input placeholder="Location" value={formData.loc || ''} onChange={e => handleChange('loc', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              <input placeholder="Years Exp." type="number" value={formData.exp || ''} onChange={e => handleChange('exp', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input placeholder="Email" value={formData.email || ''} onChange={e => handleChange('email', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              <input placeholder="Phone" value={formData.phone || ''} onChange={e => handleChange('phone', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input placeholder="LinkedIn URL" value={formData.li || ''} onChange={e => handleChange('li', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              <input placeholder="XING URL" value={formData.xing || ''} onChange={e => handleChange('xing', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
        </div>

        {/* Base Resume */}
        <div className="card p-6 col-span-2 md:col-span-1 flex flex-col h-full">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-green" />
              <h2 className="font-heading font-bold">Base Resume</h2>
            </div>
            <div>
              <input 
                type="file" 
                accept=".pdf,.docx" 
                onChange={handleFileUpload} 
                ref={fileInputRef} 
                className="hidden" 
                id="resume-upload" 
              />
              <label 
                htmlFor="resume-upload" 
                className="flex items-center gap-1.5 px-3 py-1.5 bg-green-bg text-green-dark text-xs font-bold rounded-lg cursor-pointer hover:bg-green/20 transition-colors"
              >
                {isUploading ? <FileType size={14} className="animate-pulse" /> : <Upload size={14} />}
                {isUploading ? 'Parsing...' : 'Upload File'}
              </label>
            </div>
          </div>
          <p className="text-xs text-text3 mb-3">Paste or upload your plain text resume. This grounds all AI outputs.</p>
          <textarea 
            placeholder="Paste your raw resume text here or use the upload button..." 
            value={formData.resume || ''} 
            onChange={e => handleChange('resume', e.target.value)} 
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm flex-1 min-h-[256px] resize-none custom-scrollbar" 
          />
        </div>

        {/* Skills & Tools */}
        <div className="card p-6 col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={18} className="text-green" />
            <h2 className="font-heading font-bold">Skills, Tools & Industries</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-[10px] font-bold text-text3 uppercase mb-1 block">Core Skills</label>
              <textarea value={formData.skills || ''} onChange={e => handleChange('skills', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm h-24" placeholder="e.g. Strategic Planning, Team Leadership..." />
            </div>
            <div>
              <label className="text-[10px] font-bold text-text3 uppercase mb-1 block">Tools & Platforms</label>
              <textarea value={formData.tools || ''} onChange={e => handleChange('tools', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm h-24" placeholder="e.g. Jira, SAP, Salesforce..." />
            </div>
            <div>
              <label className="text-[10px] font-bold text-text3 uppercase mb-1 block">Industries</label>
              <textarea value={formData.ind || ''} onChange={e => handleChange('ind', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm h-24" placeholder="e.g. Banking, E-commerce..." />
            </div>
          </div>
        </div>

        {/* Target Markets */}
        <div className="card p-6 col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <Target size={18} className="text-green" />
            <h2 className="font-heading font-bold">Targets & Salary</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-text3 uppercase mb-1 block">Seniority</label>
              <select value={formData.level || ''} onChange={e => handleChange('level', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white">
                <option value="">Select Level</option>
                <option value="Senior Manager">Senior Manager</option>
                <option value="Head of Director">Head of / Director</option>
                <option value="VP C-Suite">VP / C-Suite</option>
                <option value="Consultant Advisor">Consultant / Advisor</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-text3 uppercase mb-1 block">UAE Target (AED/mo)</label>
                <input type="number" value={formData.sal_uae || ''} onChange={e => handleChange('sal_uae', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="40000" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-text3 uppercase mb-1 block">DE Target (€/yr)</label>
                <input type="number" value={formData.sal_de || ''} onChange={e => handleChange('sal_de', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="85000" />
              </div>
            </div>
          </div>
        </div>

        {/* Germany Details */}
        <div className="card p-6 col-span-2 md:col-span-1 border-blue/20 bg-blue/5">
          <div className="flex items-center gap-2 mb-4 text-blue">
            <Flag size={18} />
            <h2 className="font-heading font-bold">Germany Specific Details</h2>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-text3 uppercase mb-1 block">Nationality</label>
                <input placeholder="e.g. Indian, British" value={formData.nat || ''} onChange={e => handleChange('nat', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-text3 uppercase mb-1 block">German Level</label>
                <select value={formData.de_lang || ''} onChange={e => handleChange('de_lang', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white">
                  <option value="">Select Level</option>
                  <option value="None">None</option>
                  <option value="A1">A1 Beginner</option>
                  <option value="A2">A2 Elementary</option>
                  <option value="B1">B1 Intermediate</option>
                  <option value="B2">B2 Upper Intermediate</option>
                  <option value="C1">C1 Advanced</option>
                  <option value="C2">C2 Fluent</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-text3 uppercase mb-1 block">Highest Degree (for Anabin)</label>
              <input placeholder="e.g. MSc Computer Science, University of Mumbai" value={formData.deg || ''} onChange={e => handleChange('deg', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
        </div>

        {/* API Key */}
        <div className="card p-6 col-span-2 border-green/20 bg-green-bg">
          <div className="flex items-center gap-2 mb-4 text-green-dark">
            <Key size={18} />
            <h2 className="font-heading font-bold">Gemini API Key</h2>
          </div>
          <p className="text-xs text-text2 mb-3">Optional: If the environment key is not set, provide your own Gemini API Key. Stored safely in local browser storage only.</p>
          <input type="password" placeholder="AIZA..." value={formData.apiKey || ''} onChange={e => handleChange('apiKey', e.target.value)} className="w-full border border-green/20 rounded-lg px-3 py-2 text-sm font-mono focus:ring-1 focus:ring-green focus:outline-none" />
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button onClick={handleSave} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md hover:shadow-lg flex items-center gap-2">
          Save Profile & Continue
        </button>
      </div>
    </div>
  );
}
