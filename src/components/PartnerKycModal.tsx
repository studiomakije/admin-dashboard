import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  X, ShieldCheck, Mail, Phone, MapPin, Camera, ExternalLink, 
  KeyRound, Copy, Check, Send, Sparkles, AlertCircle 
} from 'lucide-react';
import type { PartnerApplication, GeneratedCredentials } from '../types';

interface PartnerKycModalProps {
  application: PartnerApplication | null;
  nextSeries?: number;
  onClose: () => void;
  onApprove: (
    applicationId: string, 
    employeeId: string, 
    tempPassword: string
  ) => Promise<GeneratedCredentials | null>;
}

export const PartnerKycModal: React.FC<PartnerKycModalProps> = ({
  application,
  nextSeries = 1001,
  onClose,
  onApprove,
}) => {
  const [employeeId, setEmployeeId] = useState<string>(() => {
    const area = (application?.service_area || application?.base_address || 'Madurai').toLowerCase();
    const cityCode = area.includes('trichy')
      ? 'TRY'
      : area.includes('chennai')
      ? 'CHE'
      : area.includes('coimbatore') || area.includes('kovai')
      ? 'CBE'
      : area.includes('sivakasi')
      ? 'SVK'
      : area.includes('dindigul')
      ? 'DGL'
      : 'MDU';
    return `MKJ-${cityCode}-${nextSeries}`;
  });
  const [tempPassword, setTempPassword] = useState<string>(() => {
    const cleanName = (application?.full_name || 'partner').toLowerCase().replace(/[^a-z0-9]/g, '') || 'partner';
    return `${cleanName}${nextSeries}`;
  });
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [issuedCredentials, setIssuedCredentials] = useState<GeneratedCredentials | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState<boolean>(false);
  const [docs, setDocs] = useState<{ id: string; title: string; file_name: string; url: string }[]>([]);

  useEffect(() => {
    if (!application?.id) {
      setDocs([]);
      return;
    }
    const loadDocs = async () => {
      const { data } = await supabase
        .from('partner_documents')
        .select('*')
        .eq('application_id', application.id);

      if (data && data.length > 0) {
        const mapped = data.map((d: any) => {
            const rawPath = String(d.storage_path || '').replace(/^\/+/, '');
            const cleanPath = rawPath.replace(/^partner-documents\//, '');
            const publicUrl = supabase.storage
              .from('partner-documents')
              .getPublicUrl(cleanPath).data.publicUrl;
            return {
              id: d.id,
              title: d.title || 'Verification Document',
              file_name: d.file_name || cleanPath,
              url: publicUrl,
            };
          });
        setDocs(mapped);
      } else {
        setDocs([]);
      }
    };
    loadDocs();
  }, [application?.id]);

  if (!application) return null;

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const handleApproveClick = async () => {
    setIsSubmitting(true);
    try {
      const creds = await onApprove(application.id, employeeId, tempPassword);
      if (creds) {
        setIssuedCredentials(creds);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const getEmailSubject = () => {
    return encodeURIComponent(`Welcome to Makije Studio Creative Partner Crew - Your Login Credentials`);
  };

  const getEmailBody = (creds: GeneratedCredentials) => {
    const body = `Dear ${creds.full_name},

Congratulations! Your Partner Registration and KYC verification have been officially approved by the Makije Studio Admin Operations Team.

Here are your exclusive partner credentials to access the Makije Studio Mobile Application:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MAKIJE CREATIVE PARTNER CREDENTIALS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Portal: Makije Studio Partner App
• Registered Email: ${creds.email}
• Partner Login ID: ${creds.employee_id}
• Temporary Password: ${creds.temp_password}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

GETTING STARTED:
1. Open the Makije Studio Mobile App.
2. Tap "Partner Login" on the home/entry screen.
3. Enter your Partner Login ID and Temporary Password.
4. For your account security, you can change your password anytime under Profile -> Security & Change Password.

We look forward to capturing unforgettable cinematic moments with you!

Warm regards,
Makije Studio Operations & Dispatch Team
https://makijestudio.com`;

    return encodeURIComponent(body);
  };

  const openEmailClient = (creds: GeneratedCredentials) => {
    const mailtoUrl = `mailto:${creds.email}?subject=${getEmailSubject()}&body=${getEmailBody(creds)}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      creds.email
    )}&su=${encodeURIComponent(
      'Welcome to Makije Studio — Your Partner Login Credentials'
    )}&body=${encodeURIComponent(
      `Hello ${creds.full_name},\n\nWelcome to Makije Studio! Your KYC has been approved.\n\nPartner ID: ${creds.employee_id}\nTemporary Password: ${creds.temp_password}\n\nPlease log in to the Makije Partner App and start accepting shoots.\n\nBest regards,\nMakije Studio Admin`
    )}`;
    window.open(gmailUrl, '_blank');
    setEmailSent(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0D1B2A] border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-[#08121E]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {issuedCredentials ? 'Credentials Issued & Dispatched' : 'Partner KYC Review & Verification'}
              </h2>
              <p className="text-xs text-slate-400">
                {issuedCredentials 
                  ? 'Login ID & Password generated and ready to deliver to partner' 
                  : 'Review applicant documents and assign official Makije Partner ID'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {!issuedCredentials ? (
            <>
              {/* Applicant Summary Card */}
              <div className="p-4 rounded-xl bg-[#08121E] border border-slate-800 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">{application.full_name}</h3>
                    <p className="text-xs text-emerald-400 font-semibold">
                      {application.specialization || 'Professional Photographer'} • {application.experience_years || 1} Years Exp
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    Awaiting Verification
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-2 border-t border-slate-800 text-slate-300">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{application.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{application.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{application.base_address || application.service_area || 'Madurai, TN'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Camera className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{application.equipment_details || 'Mirrorless Pro Kit'}</span>
                  </div>
                </div>

                {application.work_url &&
                  application.work_url.startsWith('http') &&
                  application.work_url !== 'https://drive.google.com/drive/folders/' && (
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Work / Portfolio:</span>
                    <a
                      href={application.work_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-medium underline"
                    >
                      <span>View Portfolio Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                {docs.length > 0 && (
                  <div className="pt-2 border-t border-slate-800 space-y-2">
                    <span className="text-xs text-slate-400 block">Submitted KYC Documents:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {docs.map((doc) => (
                        <a
                          key={doc.id}
                          href={doc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-emerald-500/50 flex items-center justify-between text-xs text-emerald-400 font-semibold"
                        >
                          <span className="truncate">{doc.title} ({doc.file_name})</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0 ml-2" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Credential Issuance Configuration */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <KeyRound className="w-4 h-4 text-emerald-400" />
                  <span>Configure Partner Studio Login Credentials</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Assigned Partner Login ID
                    </label>
                    <input
                      type="text"
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
                      placeholder="MKJ-PARTNER-1043"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Partner will use this ID to sign in to the mobile app.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Initial Temporary Password
                    </label>
                    <input
                      type="text"
                      value={tempPassword}
                      onChange={(e) => setTempPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
                      placeholder="Makije@2026"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Partner can change this password after their first login.
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-2.5 text-xs text-emerald-300">
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Automated Verification:</span> Upon approval, the partner application will be verified in the database, a verified partner profile will be activated, and an email delivery package will be created.
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Post-Approval Credentials View */
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Check className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-emerald-300">
                    KYC Verified & Credentials Generated!
                  </h3>
                  <p className="text-xs text-slate-300">
                    {issuedCredentials.full_name} is now an active partner in the database.
                  </p>
                </div>
              </div>

              {/* Credentials Copy Card */}
              <div className="p-5 bg-[#08121E] border border-slate-700 rounded-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Partner Login ID
                    </span>
                    <div className="text-lg font-mono font-black text-amber-400">
                      {issuedCredentials.employee_id}
                    </div>
                  </div>
                  <button
                    onClick={() => handleCopy(issuedCredentials.employee_id, 'id')}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
                  >
                    {copiedField === 'id' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedField === 'id' ? 'Copied' : 'Copy ID'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Temporary Password
                    </span>
                    <div className="text-lg font-mono font-black text-white">
                      {issuedCredentials.temp_password}
                    </div>
                  </div>
                  <button
                    onClick={() => handleCopy(issuedCredentials.temp_password, 'pass')}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
                  >
                    {copiedField === 'pass' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedField === 'pass' ? 'Copied' : 'Copy Password'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Send to Registered Email
                    </span>
                    <div className="text-sm font-semibold text-slate-200">
                      {issuedCredentials.email}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-emerald-400 border border-emerald-500/20">
                    Ready to Dispatch
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  disabled={emailSent}
                  onClick={() => openEmailClient(issuedCredentials)}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-[#06331D] hover:from-emerald-500 hover:to-emerald-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition-all cursor-pointer disabled:cursor-default"
                >
                  {emailSent ? <Check className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                  <span>{emailSent ? 'Email Sent' : 'Open & Send via Email Client'}</span>
                </button>
                <button
                  onClick={() => {
                    const fullText = `Makije Studio Partner Credentials\nLogin ID: ${issuedCredentials.employee_id}\nPassword: ${issuedCredentials.temp_password}\nPortal: Makije Partner Mobile App`;
                    handleCopy(fullText, 'all');
                  }}
                  className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  {copiedField === 'all' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedField === 'all' ? 'All Copied!' : 'Copy Full Credentials'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400 justify-center">
                <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                <span>Partner can change this password upon their first login in the mobile app.</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-end gap-3 bg-[#08121E]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800 transition-colors"
          >
            {issuedCredentials ? 'Close Window' : 'Cancel'}
          </button>
          {!issuedCredentials && (
            <button
              onClick={handleApproveClick}
              disabled={isSubmitting || !employeeId.trim() || !tempPassword.trim()}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-all flex items-center gap-2 shadow-lg shadow-amber-950/40 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Approving KYC...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify KYC & Generate Credentials</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

