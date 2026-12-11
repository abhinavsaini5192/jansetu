import { apiClient } from "../api/client";
import { ENDPOINTS } from "../api/endpoints";
import { SEED_INDUSTRY_PARTNERS } from "../data/seedData";

const PARTNERSHIPS_KEY = "jansetu_project_partnerships";

function getStoredPartnerships() {
  try {
    const raw = localStorage.getItem(PARTNERSHIPS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveStoredPartnership(projectId, partnerId, record) {
  try {
    const existing = getStoredPartnerships();
    const list = Array.isArray(existing[projectId]) ? existing[projectId] : [];
    const updated = [record, ...list.filter(p => p.partnerId !== partnerId)];
    existing[projectId] = updated;
    localStorage.setItem(PARTNERSHIPS_KEY, JSON.stringify(existing));
  } catch (e) {
    console.warn("Storage error saving partnership:", e);
  }
}

export const industryService = {
  async getPartners(params = {}) {
    try {
      const data = await apiClient.get(ENDPOINTS.INDUSTRY.PARTNERS, params);
      const items = Array.isArray(data) ? data : (data?.items || []);
      if (items.length > 0) return data;
      return SEED_INDUSTRY_PARTNERS;
    } catch (err) {
      console.warn("Backend industry partners endpoint unavailable. Providing seed CSR partners.");
      return SEED_INDUSTRY_PARTNERS;
    }
  },

  async getPartnerById(id) {
    if (!id) throw new Error("Partner ID is required");
    try {
      return await apiClient.get(ENDPOINTS.INDUSTRY.DETAIL(id));
    } catch (err) {
      const found = SEED_INDUSTRY_PARTNERS.find(p => p.id === id);
      return found || SEED_INDUSTRY_PARTNERS[0];
    }
  },

  getAttachedPartnerIds(projectId) {
    if (!projectId) return [];
    const stored = getStoredPartnerships();
    const list = stored[projectId];
    return Array.isArray(list) ? list.map(p => p.partnerId) : [];
  },

  async attachPartner(projectId, partnerId, supportType) {
    if (!projectId || !partnerId) throw new Error("Project ID and Partner ID are required");
    const attachmentRecord = {
      success: true,
      message: "CSR partnership agreement recorded.",
      projectId,
      partnerId,
      supportType,
      attachedAt: new Date().toISOString()
    };

    try {
      const res = await apiClient.post(ENDPOINTS.INDUSTRY.ATTACH(projectId), { partnerId, supportType });
      saveStoredPartnership(projectId, partnerId, attachmentRecord);
      return res;
    } catch (err) {
      console.warn("Backend partner attachment unavailable. Recording agreement locally.");
      saveStoredPartnership(projectId, partnerId, attachmentRecord);
      return attachmentRecord;
    }
  },
};
