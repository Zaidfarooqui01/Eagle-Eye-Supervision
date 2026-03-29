/**
 * HTTP client for face_service microservice
 * Embedding generation + matching
 */

import axios from 'axios';
import { envConfig } from '../config/env';

const FACE_SERVICE_URL = envConfig.faceServiceUrl;

interface FaceMatchResponse {
  studentId: string | null;
  confidence: number;
  livenessPassed: boolean;
}

export class FaceClient {
  static async generateEmbedding(images: string[]): Promise<number[]> {
    try {
      const response = await axios.post(`${FACE_SERVICE_URL}/embed`, { images });
      return response.data.embedding;
    } catch (error) {
      console.error('Face embedding failed:', error);
      throw new Error('Face service unavailable');
    }
  }

  static async matchFace(image: string, embeddings: number[][]): Promise<FaceMatchResponse> {
    try {
      const response = await axios.post(`${FACE_SERVICE_URL}/match`, { 
        image, 
        embeddings 
      });
      return response.data;
    } catch (error) {
      console.error('Face matching failed:', error);
      throw new Error('Face service unavailable');
    }
  }
}
