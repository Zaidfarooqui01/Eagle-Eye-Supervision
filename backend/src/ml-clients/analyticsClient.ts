/**
 * HTTP client for analytics_service (risk prediction)
 */

import axios from 'axios';
import { envConfig } from '../config/env';

const ANALYTICS_SERVICE_URL = envConfig.analyticsServiceUrl;

export interface RiskPrediction {
  riskScore: number;
  willFallBelow75: boolean;
  classesNeeded: number;
}

export class AnalyticsClient {
  static async predictRisk(history: Array<{date: string; status: string}>): Promise<RiskPrediction> {
    try {
      const response = await axios.post(`${ANALYTICS_SERVICE_URL}/predict_risk`, { history });
      return response.data;
    } catch (error) {
      console.error('Analytics prediction failed:', error);
      return { riskScore: 0.5, willFallBelow75: true, classesNeeded: 3 };
    }
  }
}
