import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useJanSetu } from '../../context/JanSetuContext';
import { useIndustryPartners } from '../../hooks/useIndustryPartners';
import { industryService } from '../../services/industryService';
import { Badge } from '../common/Badge';
import { SkeletonCard } from '../states/SkeletonCard';
import { EmptyState } from '../states/EmptyState';
import { ErrorState } from '../states/ErrorState';
import { 
  Handshake, 
  CheckCircle2, 
  ArrowRight, 
  UserCheck,
  Inbox,
  Loader2
} from 'lucide-react';

export const IndustryCollaboration = () => {
  const { activeProjectId, showToast } = useJanSetu();
  const { partners, loading, error, attachPartner, refetch } = useIndustryPartners();
  const navigate = useNavigate();

  const [attachingId, setAttachingId] = useState(null);
  const [attachedIds, setAttachedIds] = useState(() => industryService.getAttachedPartnerIds(activeProjectId));

  useEffect(() => {
    setAttachedIds(industryService.getAttachedPartnerIds(activeProjectId));
  }, [activeProjectId]);

  const handleAttach = async (partner) => {
    if (!activeProjectId) {
      showToast("Please select an active project first from University Workspace.", "error");
      return;
    }

    setAttachingId(partner.id);
    try {
      await attachPartner(activeProjectId, partner.id, partner.supportType || "CSR_GRANT_AND_MENTORSHIP");
      setAttachedIds(prev => (prev.includes(partner.id) ? prev : [...prev, partner.id]));
      showToast(`Partnership agreement initiated with ${partner.name}.`, "success");
    } catch (err) {
      showToast(err.message || "Failed to initiate partnership.", "error");
    } finally {
      setAttachingId(null);
    }
  };

  const handleProceedToLifecycle = () => {
    navigate('/project-lifecycle');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 saas-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className="saas-badge bg-purple-500/10 text-purple-300 border-purple-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"></span>
              INDUSTRY & CSR ALLIANCE
            </span>
            <span className="text-xs text-slate-400 font-mono">Public-Private-Academic Co-Funding</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-display tracking-tight">
            Industry Co-Funding, Hardware & Field Testing
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            Bridge academic prototypes with corporate CSR grants, specialized edge hardware, and commercial scale-up networks.
          </p>
        </div>

        <button
          onClick={handleProceedToLifecycle}
          className="btn-saas-primary px-5 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 shrink-0"
        >
          <span>Track Lifecycle Milestones</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          <SkeletonCard count={3} />
        </div>
      ) : error ? (
        <ErrorState
          title="Failed to Load Industry Partners"
          message={error}
          onRetry={refetch}
        />
      ) : partners.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No Industry Partners Registered"
          description="There are currently no active corporate or CSR partners registered in this innovation category."
          actionLabel="View Platform Overview"
          actionTo="/"
        />
      ) : (
        <div className="space-y-6">
          {partners.map((ind) => {
            const hqLocation = ind.headquarters || ind.hq;
            const focusTags = Array.isArray(ind.focusAreas) && ind.focusAreas.length > 0
              ? ind.focusAreas
              : (typeof ind.focus === 'string' && ind.focus.trim()
                ? ind.focus.replace(/,\s*and\s+/i, ', ').split(/\s*,\s*/).filter(Boolean)
                : []);
            const supportItems = Array.isArray(ind.offeredSupport) && ind.offeredSupport.length > 0
              ? ind.offeredSupport
              : (Array.isArray(ind.availableSupport) ? ind.availableSupport : []);
            const isAttached = attachedIds.includes(ind.id);

            return (
              <div 
                key={ind.id}
                className="saas-card rounded-2xl p-6 sm:p-8 border border-white/[0.08] relative overflow-hidden transition-all group"
              >
                {/* Specular Purple Top Accent Line */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500" />

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="purple" dot={true}>CSR / Industry Partner</Badge>
                      {hqLocation && (
                        <span className="text-[11px] text-slate-400 font-mono bg-black/40 px-2 py-0.5 rounded-md border border-white/[0.06]">
                          HQ: {hqLocation}
                        </span>
                      )}
                      {ind.allocatedJharkhand && (
                        <span className="text-[11px] text-amber-300 font-mono bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                          Jharkhand CSR: {ind.allocatedJharkhand}
                        </span>
                      )}
                      {ind.matchScore !== undefined && (
                        <span className="text-xs text-emerald-400 font-bold font-mono">{ind.matchScore}% Domain Fit</span>
                      )}
                    </div>

                    <h3 className="text-xl font-bold text-white group-hover:text-purple-300 transition-colors font-display">
                      {ind.name}
                    </h3>

                    {focusTags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {focusTags.map((f, idx) => (
                          <span key={idx} className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/[0.04] text-slate-300 border border-white/[0.06]">
                            {f}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Offered Support Chips */}
                    {supportItems.length > 0 && (
                      <div className="pt-2 space-y-2">
                        <span className="text-xs font-semibold text-slate-300 block uppercase tracking-wider">Committed Support Offerings:</span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          {supportItems.map((sup, idx) => {
                            const label = typeof sup === 'object' && sup !== null
                              ? (sup.type || "Support")
                              : (ind.supportType ? ind.supportType.replace(/_/g, ' ') : "Committed Support");
                            const detail = typeof sup === 'object' && sup !== null ? (sup.details || "") : sup;
                            return (
                              <div key={idx} className="p-3.5 rounded-xl saas-card space-y-1">
                                <strong className="text-purple-400 block text-[11px] uppercase tracking-wider font-semibold">{label}</strong>
                                <p className="text-slate-300 text-[11px] leading-relaxed">{detail}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Mentor / Nodal Contact details */}
                    {(ind.mentor || ind.contactPerson) && (
                      <div className="p-3.5 rounded-xl saas-card flex items-center space-x-3 text-xs">
                        <div className="p-2 rounded-lg bg-purple-500/15 border border-purple-500/25 text-purple-300">
                          <UserCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-slate-200 font-semibold">
                            {ind.mentor ? `Assigned Mentor: ${ind.mentor.name}` : `CSR Nodal Lead: ${ind.contactPerson}`}
                          </p>
                          <p className="text-slate-400 text-[11px]">
                            {ind.mentor
                              ? `${ind.mentor.title || ""} ${ind.mentor.organization ? `• ${ind.mentor.organization}` : ""}`
                              : `${ind.email || ""}${ind.activeProjects ? ` • ${ind.activeProjects} Active Projects` : ""}`}
                          </p>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Right Action Column */}
                  <div className="flex flex-col items-start lg:items-end justify-between gap-4 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/[0.08]">
                    {isAttached ? (
                      <div className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold flex items-center justify-center space-x-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Partnership Initiated</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAttach(ind)}
                        disabled={attachingId === ind.id}
                        className="w-full sm:w-auto px-6 py-3 rounded-xl btn-saas-purple text-xs font-bold flex items-center justify-center space-x-2 disabled:opacity-50"
                      >
                        {attachingId === ind.id ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Connecting...</span>
                          </>
                        ) : (
                          <>
                            <Handshake className="w-4 h-4" />
                            <span>Request Partnership</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
