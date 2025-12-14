import { useState } from 'react';
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';
import { getAzureSpeechToken } from '@/utils/azureSpeechToken';

// ============= Type Definitions =============

export interface PronunciationWord {
  Word: string;
  Offset: number;
  Duration: number;
  PronunciationAssessment: {
    AccuracyScore: number;
    ErrorType: string;
    Feedback?: {
      Prosody?: {
        Break?: {
          ErrorTypes: string[];
          UnexpectedBreak?: {
            Confidence: number;
          };
          MissingBreak?: {
            Confidence: number;
          };
        };
        Intonation?: {
          ErrorTypes: string[];
          Monotone?: {
            SyllablePitchDeltaConfidence: number;
          };
        };
      };
    };
  };
  Phonemes?: Array<{
    Phoneme: string;
    PronunciationAssessment: {
      AccuracyScore: number;
      NBestPhonemes?: Array<{
        Phoneme: string;
        Score: number;
      }>;
    };
  }>;
  Syllables?: Array<{
    Syllable: string;
    PronunciationAssessment: {
      AccuracyScore: number;
    };
    Offset: number;
    Duration: number;
  }>;
}

export interface ContentAssessmentResult {
  GrammarScore: number;
  VocabularyScore: number;
  TopicScore: number;
}

export interface PronunciationResult {
  accuracyScore: number;
  pronunciationScore: number;
  completenessScore: number;
  fluencyScore: number;
  prosodyScore: number;
  words: PronunciationWord[];
}

interface TokenFetcher {
  getAzureToken: () => Promise<{ token: string; region: string } | null>;
}

interface UseAzurePronunciationReturn {
  // assessPronunciationTest: () => Promise<PronunciationResult | null>;
  assessPronunciation: (audioBlob: Blob, referenceText: string, topic?: string) => Promise<PronunciationResult | null>;
  isAssessing: boolean;
  assessmentError: string | null;
}

// ============= Helper Functions =============

/**
 * Convert Blob to ArrayBuffer
 */
async function blobToArrayBuffer(blob: Blob): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = reject;
    reader.readAsArrayBuffer(blob);
  });
}

/**
 * Convert webm audio to WAV format compatible with Azure Speech SDK
 */
async function convertToWav(audioBlob: Blob): Promise<ArrayBuffer> {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const arrayBuffer = await blobToArrayBuffer(audioBlob);
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

  // Convert to 16kHz mono WAV (Azure Speech SDK requirement)
  const sampleRate = 16000;
  const numberOfChannels = 1;
  const length = audioBuffer.duration * sampleRate;
  const offlineContext = new OfflineAudioContext(numberOfChannels, length, sampleRate);
  
  const source = offlineContext.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(offlineContext.destination);
  source.start(0);
  
  const renderedBuffer = await offlineContext.startRendering();
  
  // Convert AudioBuffer to WAV
  const wav = audioBufferToWav(renderedBuffer);
  return wav;
}

/**
 * Convert AudioBuffer to WAV format
 */
function audioBufferToWav(buffer: AudioBuffer): ArrayBuffer {
  const numberOfChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;
  
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numberOfChannels * bytesPerSample;
  
  const data = [];
  for (let i = 0; i < buffer.numberOfChannels; i++) {
    data.push(buffer.getChannelData(i));
  }
  
  const interleaved = interleave(data);
  const dataLength = interleaved.length * bytesPerSample;
  const headerLength = 44;
  const totalLength = headerLength + dataLength;
  
  const arrayBuffer = new ArrayBuffer(totalLength);
  const view = new DataView(arrayBuffer);
  
  // WAV header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, totalLength - 8, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, format, true);
  view.setUint16(22, numberOfChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true);
  
  // Write audio data
  let offset = 44;
  for (let i = 0; i < interleaved.length; i++) {
    const sample = Math.max(-1, Math.min(1, interleaved[i]));
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
    offset += 2;
  }
  
  return arrayBuffer;
}

function interleave(channelData: Float32Array[]): Float32Array {
  const length = channelData[0].length;
  const numberOfChannels = channelData.length;
  const result = new Float32Array(length * numberOfChannels);
  
  let offset = 0;
  for (let i = 0; i < length; i++) {
    for (let channel = 0; channel < numberOfChannels; channel++) {
      result[offset++] = channelData[channel][i];
    }
  }
  
  return result;
}

function writeString(view: DataView, offset: number, string: string): void {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

// ============= Main Hook =============

export function useAzurePronunciation(tokenFetcher: TokenFetcher): UseAzurePronunciationReturn {
  const [isAssessing, setIsAssessing] = useState(false);
  const [assessmentError, setAssessmentError] = useState<string | null>(null);

  const assessPronunciation = async (
    audioBlob: Blob,
    referenceText: string,
    topic?: string
  ): Promise<PronunciationResult | null> => {
    setIsAssessing(true);
    setAssessmentError(null);

    try {
      console.log('Original audio blob:', {
        size: audioBlob.size,
        type: audioBlob.type
      });

      // Get Azure Speech token from backend API
      const tokenObj = await getAzureSpeechToken(tokenFetcher);
      
      if (!tokenObj.authToken || !tokenObj.region) {
        throw new Error('Failed to get Azure Speech token from backend');
      }

      // Convert audio to WAV format
      const wavArrayBuffer = await convertToWav(audioBlob);
      console.log('Converted WAV size:', wavArrayBuffer.byteLength);
      const wavBlob = new Blob([wavArrayBuffer], { type: 'audio/wav' });

      // Create speech config with authorization token
      const speechConfig = sdk.SpeechConfig.fromAuthorizationToken(
        tokenObj.authToken,
        tokenObj.region
      );
      speechConfig.speechRecognitionLanguage = 'en-US';

      // Create audio config from WAV blob - using push stream for complete file upload
      const pushStream = sdk.AudioInputStream.createPushStream();
      const audioConfig = sdk.AudioConfig.fromStreamInput(pushStream);

      // Create pronunciation assessment config
      const pronunciationAssessmentConfig = new sdk.PronunciationAssessmentConfig(
        referenceText,
        sdk.PronunciationAssessmentGradingSystem.HundredMark,
        sdk.PronunciationAssessmentGranularity.Phoneme,
        true // enable miscue
      );
      pronunciationAssessmentConfig.enableProsodyAssessment = true;
      pronunciationAssessmentConfig.phonemeAlphabet = "IPA";

      // Create speech recognizer
      const recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);
      pronunciationAssessmentConfig.applyTo(recognizer);

      // Write complete file to stream and then perform recognition
      const arrayBuffer = await wavBlob.arrayBuffer();
      pushStream.write(arrayBuffer);
      pushStream.close();

      // Perform recognition
      const result = await new Promise<sdk.SpeechRecognitionResult>((resolve, reject) => {
        recognizer.recognizeOnceAsync(
          (successResult: sdk.SpeechRecognitionResult) => {
            console.log('Recognition result:', sdk.ResultReason[successResult.reason]);
            recognizer.close();
            resolve(successResult);
          },
          (error: string) => {
            console.error('Recognition error:', error);
            recognizer.close();
            reject(error);
          }
        );
      });

      if (result.reason === sdk.ResultReason.RecognizedSpeech) {
        const pronunciationResult = sdk.PronunciationAssessmentResult.fromResult(result);
        
        // Log JSON result as requested
        const json = result.properties.getProperty(sdk.PropertyId.SpeechServiceResponse_JsonResult);
        console.log("Azure Speech JSON:", json);

        // Map Azure SDK WordResult to our PronunciationWord interface
        const words: PronunciationWord[] = (pronunciationResult.detailResult?.Words || []).map((word: any) => ({
          Word: word.Word,
          Offset: word.Offset || 0,
          Duration: word.Duration || 0,
          PronunciationAssessment: {
            AccuracyScore: word.PronunciationAssessment?.AccuracyScore || 0,
            ErrorType: word.PronunciationAssessment?.ErrorType || 'None',
            Feedback: word.PronunciationAssessment?.Feedback,
          },
          Phonemes: word.Phonemes,
          Syllables: word.Syllables,
        }));
    

        return {
          accuracyScore: pronunciationResult.accuracyScore,
          pronunciationScore: pronunciationResult.pronunciationScore,
          completenessScore: pronunciationResult.completenessScore,
          fluencyScore: pronunciationResult.fluencyScore,
          prosodyScore: pronunciationResult.prosodyScore || 0,
          words: words,
        };
      } else if (result.reason === sdk.ResultReason.NoMatch) {
        const noMatchDetail = sdk.NoMatchDetails.fromResult(result);
        console.error('NoMatch reason:', sdk.NoMatchReason[noMatchDetail.reason]);
        throw new Error(`No speech recognized. Reason: ${sdk.NoMatchReason[noMatchDetail.reason]}`);
      } else {
        throw new Error(`Recognition failed: ${sdk.ResultReason[result.reason]}`);
      }
    } catch (error) {
      console.error('Azure Pronunciation Assessment error:', error);
      
      let errorMessage = 'Failed to assess pronunciation';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      
      setAssessmentError(errorMessage);
      return null;
    } finally {
      setIsAssessing(false);
    }
  };

  // const assessPronunciationTest = async (
    
  // ): Promise<PronunciationResult | null> => {
  //   setIsAssessing(true);
  //   setAssessmentError(null);

  //   try {
  //     // Get Azure Speech token from backend API
  //     const tokenObj = await getAzureSpeechToken(tokenFetcher);
      
  //     if (!tokenObj.authToken || !tokenObj.region) {
  //       throw new Error('Failed to get Azure Speech token from backend');
  //     }

  //     // Convert audio to WAV format
  //     // const wavArrayBuffer = await convertToWav(audioBlob);
  //     // const wavBlob = new Blob([wavArrayBuffer], { type: 'audio/wav' });

  //     // TEMPORARY: Read from a static WAV file for testing
  //     const response = await fetch('/test-audio.webm');
  //     const webmBlob = await response.blob();
  //     const wavArrayBuffer = await convertToWav(webmBlob);
  //     const wavBlob = new Blob([wavArrayBuffer], { type: 'audio/wav' });

  //     // Create speech config with authorization token
  //     const speechConfig = sdk.SpeechConfig.fromAuthorizationToken(
  //       tokenObj.authToken,
  //       tokenObj.region
  //     );
  //     speechConfig.speechRecognitionLanguage = 'en-US';

  //     // Create audio config from blob
  //     const pushStream = sdk.AudioInputStream.createPushStream();
  //     const audioConfig = sdk.AudioConfig.fromStreamInput(pushStream);

  //     // Push audio data to stream
  //     const reader = new FileReader();
  //     reader.onload = () => {
  //       const arrayBuffer = reader.result as ArrayBuffer;
  //       pushStream.write(arrayBuffer);
  //       pushStream.close();
  //     };
  //     reader.readAsArrayBuffer(wavBlob);

  //     // Create pronunciation assessment config
  //     const pronunciationAssessmentConfig = new sdk.PronunciationAssessmentConfig(
  //       // referenceText,
  //       "",
  //       sdk.PronunciationAssessmentGradingSystem.HundredMark,
  //       sdk.PronunciationAssessmentGranularity.Phoneme,
  //       false // enable miscue
  //     );
  //     pronunciationAssessmentConfig.enableProsodyAssessment = true;
  //     pronunciationAssessmentConfig.phonemeAlphabet = "IPA";
  //     // pronunciationAssessmentConfig.nbestPhonemeCount = 2;

  //     // Create speech recognizer
  //     const recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);
  //     pronunciationAssessmentConfig.applyTo(recognizer);

  //     // Perform recognition
  //     const result = await new Promise<sdk.SpeechRecognitionResult>((resolve, reject) => {
  //       recognizer.recognizeOnceAsync(
  //         (successResult: sdk.SpeechRecognitionResult) => {
  //           recognizer.close();
  //           resolve(successResult);
  //         },
  //         (error: string) => {
  //           recognizer.close();
  //           reject(error);
  //         }
  //       );
  //     });

  //     if (result.reason === sdk.ResultReason.RecognizedSpeech) {
  //       const pronunciationResult = sdk.PronunciationAssessmentResult.fromResult(result);
        
  //       // Log JSON result as requested
  //       const json = result.properties.getProperty(sdk.PropertyId.SpeechServiceResponse_JsonResult);
  //       console.log("Azure Speech JSON:", json);

  //       // Map Azure SDK WordResult to our PronunciationWord interface
  //       const words: PronunciationWord[] = (pronunciationResult.detailResult?.Words || []).map((word: any) => ({
  //         Word: word.Word,
  //         Offset: word.Offset || 0,
  //         Duration: word.Duration || 0,
  //         PronunciationAssessment: {
  //           AccuracyScore: word.PronunciationAssessment?.AccuracyScore || 0,
  //           ErrorType: word.PronunciationAssessment?.ErrorType || 'None',
  //           Feedback: word.PronunciationAssessment?.Feedback,
  //         },
  //         Phonemes: word.Phonemes,
  //         Syllables: word.Syllables,
  //       }));
        
  //       // Mock ContentAssessment as requested
  //       const contentScore: ContentAssessmentResult = {
  //           GrammarScore: 80,
  //           VocabularyScore: 90,
  //           TopicScore: 70
  //       };

  //       return {
  //         accuracyScore: pronunciationResult.accuracyScore,
  //         pronunciationScore: pronunciationResult.pronunciationScore,
  //         completenessScore: pronunciationResult.completenessScore,
  //         fluencyScore: pronunciationResult.fluencyScore,
  //         prosodyScore: pronunciationResult.prosodyScore || 0,
  //         contentScore: contentScore,
  //         words: words,
  //       };
  //     } else {
  //       throw new Error(`Recognition failed: ${sdk.ResultReason[result.reason]}`);
  //     }
  //   } catch (error) {
  //     console.error('Azure Pronunciation Assessment error:', error);
      
  //     let errorMessage = 'Failed to assess pronunciation';
  //     if (error instanceof Error) {
  //       errorMessage = error.message;
  //     } else if (typeof error === 'string') {
  //       errorMessage = error;
  //     }
      
  //     setAssessmentError(errorMessage);
  //     return null;
  //   } finally {
  //     setIsAssessing(false);
  //   }
  // };

  return {
    // assessPronunciationTest,
    assessPronunciation,
    isAssessing,
    assessmentError,
  };
}
