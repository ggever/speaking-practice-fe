import { useState } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { useAzurePronunciation, type PronunciationResult } from './useAzurePronunciation';

// ============= Type Definitions =============

interface AzureTokenResponse {
  response: {
    authToken: string;
    region: string;
  };
  success: boolean;
}

interface PresignUrlResponse {
  success: boolean;
  response: {
    presignedUrl: string;
    objectKey: string;
  };
}

interface ProcessResponse {
  success: boolean;
  response: {
    transcript: string;
    vocab: {
      score: number;
      detail: string;
    };
    grammar: {
      score: number;
      detail: string;
    };
  };
}

export interface PracticeHistoryItem {
  objectKey: string;
  question: string;
  scores: {
    grammar: number;
    vocabulary: number;
    coherence: number;
    pronunciation: number;
    overallScore: number;
  };
  CREATED_AT: string;
  PART_TIMESTAMP: string;
  ROLE_EMAIL: string;
  transcript: string;
  details?: {
    grammar: number;
    vocabulary: number;
    coherence: number;
    phonemes: string;
  };
}

interface PracticeHistoryResponse {
  response: {
    items: PracticeHistoryItem[];
    count: number;
    nextToken: string | null;
  };
  success: boolean;
}

interface UseBackendAPIReturn {
  // Audio upload states
  isUploading: boolean;
  uploadProgress: number;
  uploadToS3: (audioBlob: Blob, question: string, spPart: string) => Promise<string | null>;
  error: string | null;
  transcript: string | null;
  isProcessing: boolean;
  scores: {
    vocabulary: number;
    grammar: number;
    coherence: number;
    pronunciation: number;
    overallScore?: number;
  } | null;
  pronunciationDetails: PronunciationResult | null;
  isAssessing: boolean;
  resetUpload: () => void;
  
  // Practice history states
  practiceHistory: PracticeHistoryItem[];
  isLoadingHistory: boolean;
  historyError: string | null;
  fetchPracticeHistory: () => Promise<void>;
  
  // Azure token
  getAzureToken: () => Promise<{ token: string; region: string } | null>;
  // testFunction: () => Promise<string | null>;
}

// ============= Main Hook =============

const BACKEND_API = process.env.NEXT_PUBLIC_BACKEND_API || 'http://localhost:3001';

export function useBackendAPI(): UseBackendAPIReturn {
  // Audio upload states
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scores, setScores] = useState<{
    vocabulary: number;
    grammar: number;
    coherence: number;
    pronunciation: number;
    overallScore?: number;
  } | null>(null);
  const [pronunciationDetails, setPronunciationDetails] = useState<PronunciationResult | null>(null);

  // Practice history states
  const [practiceHistory, setPracticeHistory] = useState<PracticeHistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // ============= Azure Token Function =============
  
  const getAzureToken = async (): Promise<{ token: string; region: string } | null> => {
    try {
      const session = await fetchAuthSession();
      const accessToken = session?.tokens?.accessToken?.toString();

      if (!accessToken) {
        throw new Error('No access token found. Please login first.');
      }

      const response = await fetch(`${BACKEND_API}/ielts/aToken`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to get Azure token');
      }

      const data: AzureTokenResponse = await response.json();
      
      if (!data.success || !data.response) {
        throw new Error('Invalid Azure token response');
      }
      
      return {
        token: data.response.authToken,
        region: data.response.region,
      };
    } catch (err) {
      console.error('Azure token error:', err);
      return null;
    }
  };

  // Azure Pronunciation Assessment
  const { 
    // assessPronunciationTest, 
    assessPronunciation, isAssessing } = useAzurePronunciation({
    getAzureToken,
  });

  // ============= Reset Function =============
  
  const resetUpload = () => {
    setIsUploading(false);
    setUploadProgress(0);
    setError(null);
    setTranscript(null);
    setIsProcessing(false);
    setScores(null);
    setPronunciationDetails(null);
  };

  // ============= Audio Upload Functions =============

  const getPresignUrl = async (): Promise<PresignUrlResponse | null> => {
    try {
      const session = await fetchAuthSession();
      const accessToken = session?.tokens?.accessToken?.toString();

      if (!accessToken) {
        throw new Error('No access token found. Please login first.');
      }

      const response = await fetch(`${BACKEND_API}/audio/presigned-url`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          contentType: 'audio/webm',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get presign URL');
      }

      const data: PresignUrlResponse = await response.json();
      
      if (!data.success || !data.response || !data.response.presignedUrl || !data.response.objectKey) {
        throw new Error('Invalid presign URL response');
      }
      
      return data;
    } catch (err) {
      let message = 'Đã xảy ra lỗi. Vui lòng thử lại';
      
      if (err instanceof TypeError && err.message.includes('fetch')) {
        message = 'Mất kết nối. Vui lòng kiểm tra internet và thử lại';
      } else if (err instanceof Error) {
        message = err.message.includes('access token') 
          ? err.message 
          : 'Đã xảy ra lỗi. Vui lòng thử lại';
      }
      
      setError(message);
      console.error('Presign URL error:', err);
      return null;
    }
  };

  const notifyUploadComplete = async (objectKey: string, question: string, spPart: string): Promise<any | null> => {
    try {
      setIsProcessing(true);
      setTranscript(null);
      
      const session = await fetchAuthSession();
      const accessToken = session?.tokens?.accessToken?.toString();
      
      if (!accessToken) {
        throw new Error('No access token found');
      }

      const response = await fetch(`${BACKEND_API}/ielts/sst-process`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          objectKey,
          question,
          spPart,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to notify upload completion');
      }

      const data: ProcessResponse = await response.json();
      
      if (data.success && data.response?.transcript) {
        const transcriptText = data.response.transcript;
        setTranscript(transcriptText);
        
        // Extract scores from new API format
        const vocabularyScore = data.response.vocab?.score || 0;
        const grammarScore = data.response.grammar?.score || 0;
        
        // // Calculate overall score (average of vocab and grammar)
        // const overallScore = Math.round((vocabularyScore + grammarScore) / 2);
        
        // setScores({
        //   vocabulary: vocabularyScore,
        //   grammar: grammarScore,
        //   coherence: 0, // Not provided in new API
        //   pronunciation: 0, // Will be filled by Azure assessment
        //   overallScore: overallScore,
        // });
        
        return {
          vocabularyScore: vocabularyScore,
          grammarScore: grammarScore,
          transcriptText: transcriptText,
        };
      }
      
      return null;
    } catch (err) {
      let message = 'Đã xảy ra lỗi. Vui lòng thử lại';
      
      if (err instanceof TypeError && err.message.includes('fetch')) {
        message = 'Mất kết nối. Vui lòng kiểm tra internet và thử lại';
      } else if (err instanceof Error && err.message.includes('access token')) {
        message = err.message;
      }
      
      console.error('Error notifying upload completion:', err);
      setError(message);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  const uploadToS3 = async (audioBlob: Blob, question: string, spPart: string): Promise<string | null> => {
    try {
      setError(null);
      setIsUploading(true);
      setUploadProgress(0);

      const presignData = await getPresignUrl();
      if (!presignData) {
        throw new Error('Could not get presign URL');
      }

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setUploadProgress(Math.round(percentComplete));
        }
      });

      return new Promise(async (resolve, reject) => {
        xhr.addEventListener('load', async () => {
          if (xhr.status === 200) {
            setUploadProgress(100);
            
            try {
              // First, get transcript from backend
              const {vocabularyScore, grammarScore, transcriptText} = await notifyUploadComplete(presignData.response.objectKey, question, spPart);
              
              // Then run Azure pronunciation assessment with the transcript as reference text
              if (transcriptText) {
                const azurePronResult = await assessPronunciation(audioBlob, transcriptText, question);
                
                // Store Azure pronunciation details
                if (azurePronResult) {
                  setPronunciationDetails(azurePronResult);
                  console.log('Azure Pronunciation Assessment:', azurePronResult);
                  
                  // Convert Azure 0-100 scale to IELTS 0-9 band scale
                  const convertToIELTSBand = (azureScore: number): number => {
                    if (azureScore >= 90) return 9;
                    if (azureScore >= 80) return 8;
                    if (azureScore >= 70) return 7;
                    if (azureScore >= 60) return 6;
                    if (azureScore >= 50) return 5;
                    if (azureScore >= 40) return 4;
                    if (azureScore >= 30) return 3;
                    if (azureScore >= 20) return 2;
                    if (azureScore >= 10) return 1;
                    return 0;
                  };
                  
                  // Convert pronunciation score to IELTS band
                  const pronunciationBand = convertToIELTSBand(azurePronResult.pronunciationScore);
                  
                  // Calculate overall score (average of vocab, grammar, and pronunciation)
                  // Round to 1 decimal place
                  const overallScore = Math.round(((vocabularyScore + grammarScore + pronunciationBand) / 3) * 10) / 10;
                  
                  // Set final scores
                  setScores({
                    vocabulary: vocabularyScore,
                    grammar: grammarScore,
                    coherence: 0, // Not provided in current API
                    pronunciation: pronunciationBand,
                    overallScore: overallScore,
                  });
                  
                  console.log('Final Scores:', {
                    vocabulary: vocabularyScore,
                    grammar: grammarScore,
                    pronunciation: pronunciationBand,
                    overall: overallScore,
                  });
                }
              }
            } catch (err) {
              console.error('Failed to process audio:', err);
            }
            
            setIsUploading(false);
            resolve(presignData.response.objectKey);
          } else {
            setError('Đã xảy ra lỗi khi tải lên S3. Vui lòng thử lại');
            reject(new Error(`Upload failed with status ${xhr.status}`));
          }
        });

        xhr.addEventListener('error', () => {
          setError('Mất kết nối khi tải lên. Vui lòng kiểm tra internet và thử lại');
          reject(new Error('Upload failed'));
        });

        xhr.open('PUT', presignData.response.presignedUrl);
        xhr.setRequestHeader('Content-Type', 'audio/webm');
        xhr.send(audioBlob);
      });
    } catch (err) {
      let message = 'Đã xảy ra lỗi. Vui lòng thử lại';
      
      if (err instanceof TypeError && err.message.includes('fetch')) {
        message = 'Mất kết nối. Vui lòng kiểm tra internet và thử lại';
      } else if (err instanceof Error && !err.message.includes('Đã xảy ra lỗi')) {
        message = 'Đã xảy ra lỗi. Vui lòng thử lại';
      }
      
      setError(message);
      setIsUploading(false);
      console.error('Upload error:', err);
      return null;
    }
  };

  // const testFunction = async (): Promise<string | null> => {
  //   try {
  //     const azurePronResult = await assessPronunciationTest();
                
  //     // Store Azure pronunciation details
  //     if (azurePronResult) {
  //       setPronunciationDetails(azurePronResult);
  //       console.log('Azure Pronunciation Assessment:', azurePronResult);
  //     }
  //     return null;

  //   } catch (err) {
  //     let message = 'Đã xảy ra lỗi. Vui lòng thử lại';
      
  //     if (err instanceof TypeError && err.message.includes('fetch')) {
  //       message = 'Mất kết nối. Vui lòng kiểm tra internet và thử lại';
  //     } else if (err instanceof Error && !err.message.includes('Đã xảy ra lỗi')) {
  //       message = 'Đã xảy ra lỗi. Vui lòng thử lại';
  //     }
      
  //     setError(message);
  //     setIsUploading(false);
  //     console.error('Upload error:', err);
  //     return null;
  //   }
  // };

  // ============= Practice History Functions =============

  const fetchPracticeHistory = async () => {
    setIsLoadingHistory(true);
    setHistoryError(null);
    
    try {
      const session = await fetchAuthSession();
      const accessToken = session?.tokens?.accessToken?.toString();
      
      if (!accessToken) {
        throw new Error('No access token found. Please login first.');
      }

      const response = await fetch(`${BACKEND_API}/ielts/practice-history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch practice history');
      }

      const data: PracticeHistoryResponse = await response.json();
      
      if (data.success && data.response.items) {
        setPracticeHistory(data.response.items);
      } else {
        setHistoryError('Không thể tải lịch sử luyện tập');
      }
    } catch (err) {
      console.error('Error fetching practice history:', err);
      
      if (err instanceof Error && err.message.includes('access token')) {
        setHistoryError('Vui lòng đăng nhập lại');
      } else {
        setHistoryError('Đã có lỗi xảy ra khi tải lịch sử');
      }
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // ============= Return =============

  return {
    // Audio upload
    isUploading,
    uploadProgress,
    uploadToS3,
    error,
    transcript,
    isProcessing,
    scores,
    pronunciationDetails,
    resetUpload,
    
    // Practice history
    practiceHistory,
    isLoadingHistory,
    historyError,
    fetchPracticeHistory,
    
    // Azure token
    getAzureToken,
    isAssessing,
    // testFunction
  };
}
