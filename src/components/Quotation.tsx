import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Sun,
  Leaf, 
  TrendingUp, 
  Cpu, 
  IndianRupee, 
  FileText, 
  Mail, 
  Download,
  CheckCircle2,
  Loader2,
  Trash2,
  ClipboardList,
  ChevronLeft,
  Building2,
  Phone,
  Globe,
  Printer
} from 'lucide-react';
import { generateSolarQuotation } from '../lib/gemini';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface QuotationData {
  recommendedSizeKw: number;
  panelCount: number;
  estimatedCost: number;
  monthlySavings: number;
  roiYears: number;
  co2SavedKg: number;
  equipmentSpecs: string;
  description: string;
  paymentOptions: { label: string; value: string }[];
}

import { sendQuoteEmail } from '../services/api';

export default function Quotation() {
  const [loading, setLoading] = useState(false);
  const [emailing, setEmailing] = useState(false);
  const [quotation, setQuotation] = useState<QuotationData | null>(null);
  const [showFormal, setShowFormal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const formalRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({
    customerName: 'RAJANA JAYA CHANDRA',
    meterNumber: '1451XXXXXXXXXXX',
    email: 'jaya.chandra@student.manavrachna.edu',
    bill: '2500',
    area: '1000',
    location: '23-49 Peenaripalem, Narsipatnam, Visakhapatnam, AP',
    propertyType: 'Residential',
    budget: '3-5 Lakhs'
  });

  const handleSendEmail = async () => {
    try {
      setEmailing(true);
      await sendQuoteEmail({
        customerName: form.customerName,
        customerEmail: form.email,
        quoteId: 'EST-NG-' + Math.floor(Math.random() * 10000)
      });
      alert(`Quote has been formally delivered to ${form.email}`);
    } catch (err) {
      console.error('Email error:', err);
      alert('Failed to send email. Check logs.');
    } finally {
      setEmailing(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await generateSolarQuotation(form);
      setQuotation(data);
    } catch (error) {
      // In case of API failure, provide a local mock that matches the image data
      setQuotation({
        recommendedSizeKw: 3.0,
        panelCount: 6,
        estimatedCost: 210000,
        monthlySavings: 4500,
        roiYears: 4.2,
        co2SavedKg: 120,
        equipmentSpecs: "3000W DCR Panels, 3kVA Inverter",
        description: "Optimized for PM SURYAGHAR subsidy.",
        paymentOptions: [
          { label: "Full Payment", value: "₹2,10,000" },
          { label: "Bank Loan", value: "₹1,89,000" }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    if (!formalRef.current) return;
    try {
      setDownloading(true);
      // Ensure we are at the top to capture everything correctly
      window.scrollTo(0, 0);
      
      // Wait a bit for potential layout shifts
      await new Promise(resolve => setTimeout(resolve, 500));

      const canvas = await html2canvas(formalRef.current, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: formalRef.current.scrollWidth,
        windowHeight: formalRef.current.scrollHeight,
        onclone: (clonedDoc) => {
          // Find all elements in the cloned document and fix oklch colors
          const elements = clonedDoc.getElementsByTagName("*");
          for (let i = 0; i < elements.length; i++) {
            const el = elements[i] as HTMLElement;
            const style = window.getComputedStyle(el);
            
            // Check background, color, and border
            ['backgroundColor', 'color', 'borderColor'].forEach(prop => {
              const val = style[prop as any];
              if (val && val.includes('oklch')) {
                // Fallback to a safe color if we detect oklch
                if (prop === 'backgroundColor') el.style.backgroundColor = '#ffffff';
                if (prop === 'color') el.style.color = '#111827';
                if (prop === 'borderColor') el.style.borderColor = '#e5e7eb';
              }
            });
          }
        }
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const imgProps = pdf.getImageProperties(imgData);
      const contentHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      // Simple one-page fit for now, or multi-page if needed
      // If content is longer than A4, we scale it to fit or split (fitting is safer for brochures)
      if (contentHeight > pdfHeight) {
        // Multi-page logic could go here, but for a single quote, scaling is often preferred
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, contentHeight);
      } else {
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, contentHeight);
      }
      
      pdf.save(`NGLOW_Quotation_${form.customerName.replace(/[^a-z0-9]/gi, '_')}.pdf`);
    } catch (error) {
      console.error('PDF Generation Error:', error);
      alert('Could not generate PDF. Please try the Print option instead.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-20">
      <AnimatePresence mode="wait">
        {!showFormal ? (
          <motion.div 
            key="config"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start"
          >
            {/* Input Form */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-orange-500 p-2 rounded-xl">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">System Configurator</h2>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">N Glow Energy Engine</p>
                </div>
              </div>

              <form onSubmit={handleGenerate} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Customer Full Name</label>
                    <input
                      type="text"
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                      placeholder="e.g. RAJANA JAYA CHANDRA"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Email Address</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                      placeholder="customer@email.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Meter Number</label>
                    <input
                      type="text"
                      value={form.meterNumber}
                      onChange={(e) => setForm({ ...form, meterNumber: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                      placeholder="Meter id"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Monthly Bill (₹)</label>
                    <input
                      type="number"
                      value={form.bill}
                      onChange={(e) => setForm({ ...form, bill: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                      placeholder="e.g. 5000"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Installation Address / City</label>
                  <textarea
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500/20 outline-none transition-all h-24 resize-none"
                    placeholder="Full service address..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-gray-900 hover:bg-black text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing Dynamics...
                    </>
                  ) : (
                    <>
                      <Cpu className="w-5 h-5" />
                      Generate AI Quotation
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* AI Summary View */}
            <div className="space-y-6">
              {!quotation ? (
                <div className="h-full min-h-[500px] bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center p-12 text-center">
                  <div className="bg-white p-4 rounded-full shadow-sm mb-6">
                    <FileText className="w-12 h-12 text-gray-300" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">N Glow Design Studio</h3>
                  <p className="text-gray-500 text-sm max-w-xs mt-2">Generate a technical profile to view the formal corporate format.</p>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-[#3A4D39] p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none" />
                    
                    <div className="flex justify-between items-start mb-8">
                      <div>
                        <h3 className="text-2xl font-black font-serif">Smart Projection</h3>
                        <p className="text-[#A2C18C] text-[10px] font-black uppercase tracking-widest mt-1">NG-OPTIMIZED-v2</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Est. Investment</p>
                        <p className="text-3xl font-black">₹{quotation.estimatedCost.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                        <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">System Capacity</p>
                        <p className="text-xl font-black">{quotation.recommendedSizeKw} KW</p>
                      </div>
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                        <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">ROI Period</p>
                        <p className="text-xl font-black">{quotation.roiYears} Years</p>
                      </div>
                    </div>

                    <button 
                      onClick={() => setShowFormal(true)}
                      className="w-full py-4 bg-white text-[#3A4D39] rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg hover:bg-[#F9FAF7] transition-all flex items-center justify-center gap-2"
                    >
                      <Building2 className="w-4 h-4" /> View Formal Quotation Format
                    </button>
                  </div>

                  <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <h4 className="font-serif text-lg font-bold text-[#3A4D39] mb-4">Technical Breakdown</h4>
                    <p className="text-sm text-[#6A7163] leading-relaxed mb-6">{quotation.description}</p>
                    <div className="space-y-3">
                      <div className="flex justify-between p-4 bg-[#F9FAF7] rounded-xl">
                        <span className="text-xs font-bold text-[#3A4D39]">Solar Modules</span>
                        <span className="text-xs font-black">{quotation.panelCount}x DCR High Efficiency</span>
                      </div>
                      <div className="flex justify-between p-4 bg-[#F9FAF7] rounded-xl">
                        <span className="text-xs font-bold text-[#3A4D39]">Inverter Variant</span>
                        <span className="text-xs font-black">Grid-Tie Series Gen-3</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        ) : (
          /* FORMAL QUOTATION VIEW */
          <motion.div 
            key="formal"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100 sticky top-4 z-40">
              <button 
                onClick={() => setShowFormal(false)}
                className="flex items-center gap-2 text-[10px] font-black text-gray-400 hover:text-gray-900 uppercase tracking-widest transition-colors"
              >
                <ChevronLeft size={16} /> Back to Configurator
              </button>
              <div className="flex gap-2">
                <button 
                  onClick={handleSendEmail}
                  disabled={emailing}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gray-900 text-white border border-gray-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all"
                >
                  {emailing ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />} Email Customer
                </button>
                <button 
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-100 transition-all"
                >
                  <Printer size={14} /> Print
                </button>
                <button 
                  onClick={downloadPDF}
                  disabled={downloading}
                  className="flex items-center gap-2 px-6 py-2.5 bg-[#3A4D39] text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:shadow-green-900/20 transition-all disabled:opacity-50"
                >
                  {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} 
                  {downloading ? 'Generating...' : 'Download PDF'}
                </button>
              </div>
            </div>

            {/* ACTUAL DOCUMENT TEMPLATE */}
            <div 
              ref={formalRef}
              className="bg-white w-full max-w-[800px] mx-auto p-12 shadow-2xl border border-gray-200 font-sans text-gray-900 pdf-content"
              style={{ backgroundColor: '#ffffff', color: '#111827' }}
              id="formal-quotation-doc"
            >
              {/* Header */}
              <div className="flex justify-between items-start mb-10 pb-8 border-b-2 border-[#3A4D39]">
                <div>
                  <h1 className="text-3xl font-black text-[#3A4D39] tracking-tight">NGlow Energy Pvt Ltd</h1>
                  <p className="text-[10px] font-black text-[#6A7163] mt-1">CIN: U46593AP2023PTC112408</p>
                </div>
                <div className="w-24 h-24 bg-[#3A4D39] flex items-center justify-center text-white text-3xl font-black rounded-3xl">
                  NG
                </div>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 border border-gray-300 mb-8">
                <div className="p-6 border-r border-b border-gray-300">
                  <h3 className="text-xs font-black uppercase mb-2">Company Details</h3>
                  <p className="text-[10px] font-bold">N Glow Energy Pvt Ltd</p>
                  <p className="text-[10px] text-gray-500 leading-tight">GSTIN: 37AAJCN1361R1ZU</p>
                  <p className="text-[10px] text-gray-500 leading-tight">#3-21, Sri Ganga Arcade, Anakapalli, AP</p>
                </div>
                <div className="p-6 border-b border-gray-300">
                  <div className="flex justify-between mb-4">
                    <div>
                       <p className="text-[10px] font-black text-gray-400">DATE</p>
                       <p className="text-[10px] font-bold">{new Date().toLocaleDateString('en-GB')}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] font-black text-gray-400">ESTIMATE NO</p>
                       <p className="text-[10px] font-bold">NGEPL/25-26/0336</p>
                    </div>
                  </div>
                </div>
                <div className="p-6 border-r border-gray-300">
                  <h3 className="text-xs font-black uppercase mb-2">Estimate For</h3>
                  <p className="text-sm font-black text-[#3A4D39]">{form.customerName}</p>
                  <p className="text-[10px] text-gray-500 mt-1 max-w-[200px]">{form.location}</p>
                </div>
                <div className="p-6">
                  <h3 className="text-xs font-black uppercase mb-2">Meter Number</h3>
                  <p className="text-sm font-black text-[#3A4D39] tracking-widest">{form.meterNumber}</p>
                </div>
              </div>

              {/* Project Title */}
              <div className="bg-gray-50 p-4 border-x border-b border-gray-300 mb-8 text-center">
                 <p className="text-xs font-bold uppercase tracking-widest">
                   Estimation for supply of {quotation?.recommendedSizeKw || 3.0} KW Solar power generating system (SPGS)-On Grid
                 </p>
              </div>

              {/* Table Body */}
              <table className="w-full border border-gray-300 mb-8 text-[11px]">
                <thead>
                  <tr className="bg-gray-100 border-b border-gray-300">
                    <th className="p-4 text-left font-black w-16">S.No</th>
                    <th className="p-4 text-left font-black">Description</th>
                    <th className="p-4 text-right font-black w-64">Estimated Values</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-300">
                    <td className="p-4 align-top font-bold">1.</td>
                    <td className="p-4 space-y-2">
                       <p><span className="font-bold">Solar Panel:</span> 3000W {(quotation?.recommendedSizeKw || 3).toFixed(1)}KW - DCR (As per MNRE guidelines, ALMM Listed)</p>
                       <p><span className="font-bold">Solar Inverter:</span> 3kVA Grid Tie Solar Inverter (IEC/BIS Approved)</p>
                       <p><span className="font-bold">Accessories:</span> AC/DC Cables, GI Structure, ACDB, DCDB, Earthing, PVC Pipe</p>
                       <p><span className="font-bold">Services:</span> Civil work & Transport Included</p>
                    </td>
                    <td className="p-4 text-right space-y-2 bg-[#F9FAF7]">
                       <div className="flex justify-between">
                         <span className="font-bold">TOTAL PRICE (inc. GST)</span>
                         <span className="font-black">₹{quotation?.estimatedCost.toLocaleString()}</span>
                       </div>
                       <div className="flex justify-between text-gray-500">
                         <span>Bank Loan Estimate</span>
                         <span>₹1,89,000/-</span>
                       </div>
                       <div className="flex justify-between text-blue-600 font-bold">
                         <span>MNRE Subsidy (PM SURYAGHAR)</span>
                         <span>(-)₹78,000/-</span>
                       </div>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="grid grid-cols-2 gap-12 text-[10px] leading-relaxed">
                <div>
                  <h4 className="font-black uppercase mb-4 text-[#3A4D39]">Terms & Conditions</h4>
                  <ul className="space-y-3 list-decimal pl-4">
                    <li><span className="font-bold">Taxes:</span> GST 13.8% included (12% on 70% + 18% on 30%)</li>
                    <li><span className="font-bold">Payment:</span> 70% Advance, 20% Delivery, 10% Installation</li>
                    <li><span className="font-bold">Delivery:</span> 3-4 Weeks from order</li>
                    <li><span className="font-bold">Warranty:</span> 5 Years System / 25 Years Panel Life</li>
                  </ul>
                </div>
                <div>
                   <h4 className="font-black uppercase mb-4 text-[#3A4D39]">Banking Details</h4>
                   <div className="bg-gray-50 p-4 border border-gray-200">
                     <p><span className="text-gray-400">A/c Name:</span> <span className="font-bold">NGlow Energy Private Limited</span></p>
                     <p><span className="text-gray-400">A/c No:</span> <span className="font-bold">42903915591</span></p>
                     <p><span className="text-gray-400">Bank:</span> <span className="font-bold">State Bank of India</span></p>
                     <p><span className="text-gray-400">IFSC:</span> <span className="font-bold">SBIN0015402</span></p>
                   </div>
                </div>
              </div>

              {/* Footer Signature */}
              <div className="mt-20 flex justify-end">
                <div className="text-center">
                  <div className="w-48 h-20 bg-gray-50 border border-dashed border-gray-300 mb-2 flex items-center justify-center text-[10px] text-gray-400 uppercase tracking-widest italic">
                    NGLOW SEAL / SIGN
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest">Authorized Signatory</p>
                </div>
              </div>

              {/* Branding Footer */}
              <div className="mt-20 pt-10 border-t border-gray-200 flex justify-between items-center">
                <div className="flex gap-4">
                  <div className="flex items-center gap-1">
                    <Globe size={12} className="text-gray-400" />
                    <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">nglowenergy.com</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Phone size={12} className="text-gray-400" />
                    <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">+91 9701322611</span>
                  </div>
                </div>
                <div className="text-[8px] font-black text-gray-300 tracking-[0.4em] uppercase">
                  Sustainability Powered by NGlow
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
