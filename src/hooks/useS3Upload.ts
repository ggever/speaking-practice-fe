// import { useState } from 'react';
// import { fetchAuthSession } from 'aws-amplify/auth';

// interface PresignUrlResponse {
//   success: boolean;
//   response: {
//     presignedUrl: string;
//     objectKey: string;
//   };
// }

// interface ProcessResponse {
//   success: boolean;
//   response: {
//     transcript: string;
//     scores: {
//       vocabulary: number;
//       grammar: number;
//       coherence: number;
//       pronunciation: number | object;
//     };
//     details: {
//       vocabulary: string;
//       grammar: string;
//       coherence: string;
//       phonemes: string;
//     };
//   };
// }

// interface UseS3UploadReturn {
//   isUploading: boolean;
//   uploadProgress: number;
//   uploadToS3: (audioBlob: Blob, question: string, spPart: string) => Promise<string | null>;
//   error: string | null;
//   transcript: string | null;
//   isProcessing: boolean;
//   scores: {
//     vocabulary: number;
//     grammar: number;
//     coherence: number;
//     pronunciation: number;
//   } | null;
//   resetUpload: () => void;
// }

// const BACKEND_API = process.env.NEXT_PUBLIC_BACKEND_API || 'http://localhost:3001';

// export function useS3Upload(): UseS3UploadReturn {
//   const [isUploading, setIsUploading] = useState(false);
//   const [uploadProgress, setUploadProgress] = useState(0);
//   const [error, setError] = useState<string | null>(null);
//   const [transcript, setTranscript] = useState<string | null>(null);
//   const [isProcessing, setIsProcessing] = useState(false);
//   const [scores, setScores] = useState<{
//     vocabulary: number;
//     grammar: number;
//     coherence: number;
//     pronunciation: number;
//   } | null>(null);

//   const resetUpload = () => {
//     setIsUploading(false);
//     setUploadProgress(0);
//     setError(null);
//     setTranscript(null);
//     setIsProcessing(false);
//     setScores(null);
//   };

//   const getPresignUrl = async (): Promise<PresignUrlResponse | null> => {
//     try {
//       // Get access token from Cognito
//       const session = await fetchAuthSession();
//       const accessToken = session?.tokens?.accessToken?.toString();
//       console.log('Access Token:', accessToken);

//       if (!accessToken) {
//         throw new Error('No access token found. Please login first.');
//       }

//       const response = await fetch(`${BACKEND_API}/audio/presigned-url`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${accessToken}`,
//         },
//         body: JSON.stringify({
//           contentType: 'audio/webm',
//         }),
//       });

//       if (!response.ok) {
//         throw new Error('Failed to get presign URL');
//       }

//       const data: PresignUrlResponse = await response.json();
      
//       if (!data.success || !data.response || !data.response.presignedUrl || !data.response.objectKey) {
//         throw new Error('Invalid presign URL response');
//       }
      
//       return data;
//     } catch (err) {
//       let message = 'Đã xảy ra lỗi. Vui lòng thử lại';
      
//       if (err instanceof TypeError && err.message.includes('fetch')) {
//         message = 'Mất kết nối. Vui lòng kiểm tra internet và thử lại';
//       } else if (err instanceof Error) {
//         message = err.message.includes('access token') 
//           ? err.message 
//           : 'Đã xảy ra lỗi. Vui lòng thử lại';
//       }
      
//       setError(message);
//       console.error('Presign URL error:', err);
//       return null;
//     }
//   };

//   const notifyUploadComplete = async (objectKey: string, question: string, spPart: string): Promise<string | null> => {
//     try {
//       setIsProcessing(true);
//       setTranscript(null);
      
//       const session = await fetchAuthSession();
//       const accessToken = session?.tokens?.accessToken?.toString();
      
//       if (!accessToken) {
//         throw new Error('No access token found');
//       }

//       const response = await fetch(`${BACKEND_API}/ielts/sst-process`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${accessToken}`,
//         },
//         body: JSON.stringify({
//           objectKey,
//           question,
//           spPart,
//         }),
//       });

//       if (!response.ok) {
//         throw new Error('Failed to notify upload completion');
//       }

//       const data: ProcessResponse = await response.json();
      
//       if (data.success && data.response?.transcript) {
//         const transcriptText = data.response.transcript;
//         setTranscript(transcriptText);
        
//         if (data.response.scores) {
//           // Extract pronunciation score (handle both number and object)
//           const pronunciationScore = typeof data.response.scores.pronunciation === 'number' 
//             ? data.response.scores.pronunciation 
//             : 0;
          
//           setScores({
//             vocabulary: data.response.scores.vocabulary,
//             grammar: data.response.scores.grammar,
//             coherence: data.response.scores.coherence,
//             pronunciation: pronunciationScore,
//           });
//         }
        
//         console.log('Transcript received:', transcriptText);
//         console.log('Scores received:', data.response.scores);
//         return transcriptText;
//       }
      
//       return null;
//     } catch (err) {
//       let message = 'Đã xảy ra lỗi. Vui lòng thử lại';
      
//       if (err instanceof TypeError && err.message.includes('fetch')) {
//         message = 'Mất kết nối. Vui lòng kiểm tra internet và thử lại';
//       } else if (err instanceof Error && err.message.includes('access token')) {
//         message = err.message;
//       }
      
//       console.error('Error notifying upload completion:', err);
//       setError(message);
//       throw err;
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   const uploadToS3 = async (audioBlob: Blob, question: string, spPart: string): Promise<string | null> => {
//     try {
//       setError(null);
//       setIsUploading(true);
//       setUploadProgress(0);

//       // Get presign URL
//       const presignData = await getPresignUrl();
//       console.log('Presign Data:', presignData);
//       if (!presignData) {
//         throw new Error('Could not get presign URL');
//       }

//       // Upload to S3
//       const xhr = new XMLHttpRequest();

//       xhr.upload.addEventListener('progress', (e) => {
//         if (e.lengthComputable) {
//           const percentComplete = (e.loaded / e.total) * 100;
//           setUploadProgress(Math.round(percentComplete));
//         }
//       });

//       return new Promise(async (resolve, reject) => {
//         xhr.addEventListener('load', async () => {
//           if (xhr.status === 200) {
//             setUploadProgress(100);
            
//             try {
//               // Notify backend that upload is complete
//               await notifyUploadComplete(presignData.response.objectKey, question, spPart);
//             } catch (err) {
//               console.error('Failed to notify upload completion:', err);
//               // Error already set by notifyUploadComplete
//             }
            
//             setIsUploading(false);
//             resolve(presignData.response.objectKey);
//           } else {
//             setError('Đã xảy ra lỗi khi tải lên S3. Vui lòng thử lại');
//             reject(new Error(`Upload failed with status ${xhr.status}`));
//           }
//         });

//         xhr.addEventListener('error', () => {
//           setError('Mất kết nối khi tải lên. Vui lòng kiểm tra internet và thử lại');
//           reject(new Error('Upload failed'));
//         });

//         xhr.open('PUT', presignData.response.presignedUrl);
//         xhr.setRequestHeader('Content-Type', 'audio/webm');
//         xhr.send(audioBlob);
//       });
//     } catch (err) {
//       let message = 'Đã xảy ra lỗi. Vui lòng thử lại';
      
//       if (err instanceof TypeError && err.message.includes('fetch')) {
//         message = 'Mất kết nối. Vui lòng kiểm tra internet và thử lại';
//       } else if (err instanceof Error && !err.message.includes('Đã xảy ra lỗi')) {
//         // Only override if error message is not already user-friendly
//         message = 'Đã xảy ra lỗi. Vui lòng thử lại';
//       }
      
//       setError(message);
//       setIsUploading(false);
//       console.error('Upload error:', err);
//       return null;
//     }
//   };

//   return {
//     isUploading,
//     uploadProgress,
//     uploadToS3,
//     error,
//     transcript,
//     isProcessing,
//     scores,
//     resetUpload,
//   };
// }
