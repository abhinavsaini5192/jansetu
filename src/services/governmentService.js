import { apiClient } from "../api/client";
import { ENDPOINTS } from "../api/endpoints";
import { challengeService } from "./challengeService";

function matchesFilters(challenge, filters = {}) {
  if (!filters || typeof filters !== "object") return true;
  if (filters.status && (challenge.status || challenge.validation_status) !== filters.status) {
    return false;
  }
  if (filters.domain && challenge.domain !== filters.domain) {
    return false;
  }
  if (filters.district) {
    const dist = challenge.location?.district || challenge.district;
    if (dist !== filters.district) return false;
  }
  return true;
}

export const governmentService = {
  async getValidationQueue(filters = {}) {
    try {
      const data = await apiClient.get(ENDPOINTS.GOVERNMENT.QUEUE, filters);
      const items = Array.isArray(data) ? data : (data?.items || []);
      if (items.length > 0) return data;
    } catch (err) {
      console.warn("Backend government queue unavailable. Displaying validation intake challenges.");
    }

    const allChallenges = await challengeService.getChallenges();
    const list = Array.isArray(allChallenges) ? allChallenges : (allChallenges?.items || []);
    return list.filter(item => matchesFilters(item, filters));
  },

  async validateChallenge(challengeId, { remarks, department }) {
    if (!challengeId) throw new Error("Challenge ID is required");
    try {
      return await apiClient.post(ENDPOINTS.GOVERNMENT.VALIDATE(challengeId), { remarks, department });
    } catch (err) {
      console.warn("Backend validation endpoint unavailable. Recording validation locally.");
      return challengeService.updateChallenge(challengeId, {
        validation_status: "VALIDATED",
        status: "VALIDATED",
        assigned_department: department,
        validationRemarks: remarks,
        validated_at: new Date().toISOString()
      });
    }
  },

  async rejectChallenge(challengeId, { reason }) {
    if (!challengeId) throw new Error("Challenge ID is required");
    try {
      return await apiClient.post(ENDPOINTS.GOVERNMENT.REJECT(challengeId), { reason });
    } catch (err) {
      console.warn("Backend rejection endpoint unavailable. Recording rejection locally.");
      return challengeService.updateChallenge(challengeId, {
        validation_status: "REJECTED",
        status: "REJECTED",
        rejectionReason: reason,
        rejected_at: new Date().toISOString()
      });
    }
  },

  async assignDepartment(challengeId, department) {
    if (!challengeId) throw new Error("Challenge ID is required");
    try {
      return await apiClient.post(ENDPOINTS.GOVERNMENT.ASSIGN_DEPARTMENT(challengeId), { department });
    } catch (err) {
      return challengeService.updateChallenge(challengeId, {
        assigned_department: department
      });
    }
  },

  async getDepartments() {
    try {
      return await apiClient.get(ENDPOINTS.GOVERNMENT.DEPARTMENTS);
    } catch (err) {
      return [
        "Drinking Water and Sanitation Department (DWSD)",
        "Department of Agriculture, Animal Husbandry & Co-operative",
        "Health, Medical Education & Family Welfare Department",
        "Jharkhand Renewable Energy Development Agency (JREDA)",
        "Rural Development Department (RDD)",
        "Department of Forest, Environment & Climate Change"
      ];
    }
  },
};
