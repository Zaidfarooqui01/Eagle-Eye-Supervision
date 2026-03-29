/**
 * HTTP client for proctor_service (YOLOv8 + gaze detection)
 */

import axios from 'axios';
import { envConfig } from '../config/env';

const PROCTOR_SERVICE_URL = envConfig.proctorServiceUrl;

export interface Violation {
  type: string;
  severity: 'low' | 'medium' | 'high';
  bbox: [number, number, number, number];
}

export class ProctorClient {
  static async analyzeFrame(image: string): Promise<Violation[]> {
    try {
      const response = await axios.post(`${PROCTOR_SERVICE_URL}/analyze_frame`, { image });
      return response.data.violations;
    } catch (error) {
      console.error('Proctor analysis failed:', error);
      return [];
    }
  }
}
