'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { useBackendAPI } from '@/hooks/useBackendAPI';
import { 
    FaMicrophone, FaStop, FaPlay, FaTrash, FaChevronDown, FaChevronUp, 
    FaArrowLeft, FaRedo, FaList, FaSpinner 
} from 'react-icons/fa';

// MOCK DATA - Should match with the data from topic selection page
const FULL_QUESTIONS_DATA: { [key: string]: { [key: string]: { id: number; text: string }[] } } = {
    '1': {
        'doing-something-well': [
            { id: 1, text: 'Do you have an experience when you did something well?' },
            { id: 2, text: 'Do you often tell your friends when they do something well?' },
            { id: 3, text: 'Do you have an experience when your teacher thought you did a good job?' },
            { id: 4, text: 'What do you think makes someone good at something?' },
            { id: 5, text: 'How do you feel when you do something well?' },
        ],
        'rules': [
            { id: 6, text: 'Are there any rules for students at your school?' },
            { id: 7, text: 'Do you think students would benefit more from more rules?' },
            { id: 8, text: 'Have you ever had a really strict teacher?' },
            { id: 9, text: 'Do you think rules are important in society?' },
            { id: 10, text: 'Do you prefer to have more or fewer rules at school?' },
            { id: 11, text: 'Do you think students would benefit from fewer rules?' },
        ],
    },
    '2': {
        'memorable-event': [
            { id: 12, text: 'Describe a memorable event in your life.' },
        ],
    },
    '3': {
        'environmental-problems': [
            { id: 13, text: 'What are the most serious environmental problems in your country?' },
        ],
    },
};

const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')} : ${secs.toString().padStart(2, '0')}`;
};

const ScoreBar = ({ score }: { score: number }) => {
    const percentage = (score / 9) * 100;
    let colorClass = 'bg-red-500';
    if (score >= 7) colorClass = 'bg-green-500';
    else if (score >= 5) colorClass = 'bg-yellow-500';

    return (
        <div className="h-2 w-full bg-gray-200 rounded-full mt-2">
            <div 
                className={`h-full rounded-full ${colorClass}`} 
                style={{ width: `${percentage}%` }}
            ></div>
        </div>
    );
};

const ScoreItem = ({ title, score, details }: { title: string, score: number, details?: string }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    let colorClass = 'text-red-600';
    if (score >= 7) colorClass = 'text-green-600';
    else if (score >= 5) colorClass = 'text-yellow-600';

    return (
        <div className="border border-gray-200 rounded-lg p-4 mb-3 bg-white">
            <div 
                className="flex justify-between items-center cursor-pointer"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-3">
                    <span className={`font-bold text-lg ${colorClass}`}>{score}</span>
                    <span className="font-medium text-gray-700">{title}</span>
                </div>
                {isOpen ? <FaChevronUp className="text-gray-400" /> : <FaChevronDown className="text-gray-400" />}
            </div>
            <ScoreBar score={score} />
            {isOpen && details && (
                <div className="mt-3 text-sm text-gray-600 pt-3 border-t border-gray-100">
                    {details}
                </div>
            )}
        </div>
    );
};

const PronunciationDetailsSection = ({ pronunciationDetails, isAssessing }: { pronunciationDetails: any, isAssessing: boolean }) => {
    const [filter, setFilter] = useState({
        mispronunciation: true,
        omission: true,
        insertion: true,
        unexpectedBreak: true,
        missingBreak: true,
        monotone: true
    });

    if (isAssessing) {
        return (
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 mt-6 flex flex-col items-center justify-center min-h-[300px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-600 font-medium">Đang phân tích phát âm chi tiết...</p>
                <p className="text-sm text-gray-400 mt-2">Quá trình này có thể mất vài giây</p>
            </div>
        );
    }

    if (!pronunciationDetails) return null;

    // Calculate counts
    const counts = {
        mispronunciation: 0,
        omission: 0,
        insertion: 0,
        unexpectedBreak: 0,
        missingBreak: 0,
        monotone: 0
    };
    
    pronunciationDetails.words.forEach((word: any) => {
        const errorType = word.PronunciationAssessment.ErrorType;
        if (errorType === 'Mispronunciation') counts.mispronunciation++;
        if (errorType === 'Omission') counts.omission++;
        if (errorType === 'Insertion') counts.insertion++;
        
        const feedback = word.PronunciationAssessment.Feedback;
        if (feedback?.Prosody?.Break?.UnexpectedBreak) counts.unexpectedBreak++;
        if (feedback?.Prosody?.Break?.MissingBreak) counts.missingBreak++;
        if (feedback?.Prosody?.Intonation?.Monotone) counts.monotone++;
    });

    // Helper to calculate content score average if not provided
    // const contentScore = pronunciationDetails.contentScore;
    
    const Toggle = ({ label, count, color, checked, onChange, info }: any) => (
        <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
                <span className={`flex items-center justify-center w-6 h-6 rounded text-xs font-bold text-white ${color}`}>
                    {count}
                </span>
                <span className="text-gray-700 text-sm font-medium flex items-center gap-1">
                    {label}
                    {info && <span className="text-gray-400 cursor-help" title={info}>ⓘ</span>}
                </span>
            </div>
            <button 
                onClick={() => onChange(!checked)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${checked ? 'bg-blue-600' : 'bg-gray-200'}`}
            >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
        </div>
    );

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mt-6">
            <style dangerouslySetInnerHTML={{__html: `
                .custom-scrollbar::-webkit-scrollbar {
                    height: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #94a3b8;
                }
            `}} />
            {/* Top Section: Text & Errors */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                {/* Left: Transcript Analysis */}
                <div className="lg:col-span-2">
                    <div className="bg-white p-0 leading-loose text-lg">
                        {pronunciationDetails.words.map((word: any, idx: number) => {
                            const errorType = word.PronunciationAssessment.ErrorType;
                            const accuracy = word.PronunciationAssessment.AccuracyScore;
                            const feedback = word.PronunciationAssessment.Feedback;
                            
                            let className = "inline-block px-1 rounded mx-0.5 transition-colors duration-200 cursor-pointer relative group";
                            
                            // Apply styles based on error type and filter
                            if (errorType === 'Mispronunciation' && filter.mispronunciation) {
                                className += " bg-yellow-300 text-black"; // Yellow highlight
                            } else if (errorType === 'Omission' && filter.omission) {
                                className += " bg-gray-300 text-gray-500 line-through decoration-gray-500 opacity-70"; // Gray strikethrough
                            } else if (errorType === 'Insertion' && filter.insertion) {
                                className += " bg-purple-300 text-purple-900"; // Purple highlight
                            } else if (accuracy < 80 && errorType === 'None') {
                                // Low score but no specific error - maybe light underline?
                                className += " border-b border-blue-200";
                            }

                            const getScoreColor = (score: number) => {
                                if (score >= 80) return "text-green-600";
                                if (score >= 60) return "text-yellow-600";
                                return "text-red-600";
                            };

                            return (
                                <span key={idx} className={className}>
                                    {word.Word}
                                    {/* Tooltip */}
                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 pb-2 hidden group-hover:block z-50">
                                        <div className="bg-white text-gray-800 text-sm rounded-lg shadow-xl border border-gray-200 p-3 min-w-[140px] max-w-[280px]">
                                            <div className="font-bold border-b border-gray-100 pb-2 mb-2 text-center">
                                                {word.Word} : {accuracy}
                                            </div>
                                            <div className="flex overflow-x-auto gap-3 pb-2 custom-scrollbar">
                                                {word.Phonemes?.map((phone: any, pIdx: number) => (
                                                    <div key={pIdx} className="flex flex-col items-center min-w-[20px]">
                                                        <span className="text-gray-600 font-serif text-lg">{phone.Phoneme}</span>
                                                        <span className={`text-xs font-bold ${getScoreColor(phone.PronunciationAssessment.AccuracyScore)}`}>
                                                            {phone.PronunciationAssessment.AccuracyScore}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                            {/* Arrow */}
                                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-[1px] border-8 border-transparent border-t-white"></div>
                                        </div>
                                    </div>
                                </span>
                            );
                        })}
                    </div>
                </div>

                {/* Right: Errors List */}
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 h-fit">
                    <h4 className="font-bold text-gray-800 mb-4">Errors</h4>
                    <div className="space-y-1">
                        <Toggle 
                            label="Mispronunciations" 
                            count={counts.mispronunciation} 
                            color="bg-yellow-500" 
                            checked={filter.mispronunciation} 
                            onChange={(v: boolean) => setFilter({...filter, mispronunciation: v})}
                            info="Words that were not pronounced correctly."
                        />
                        <Toggle 
                            label="Omissions" 
                            count={counts.omission} 
                            color="bg-gray-500" 
                            checked={filter.omission} 
                            onChange={(v: boolean) => setFilter({...filter, omission: v})}
                            info="Words that were skipped."
                        />
                        <Toggle 
                            label="Insertions" 
                            count={counts.insertion} 
                            color="bg-purple-500" 
                            checked={filter.insertion} 
                            onChange={(v: boolean) => setFilter({...filter, insertion: v})}
                            info="Extra words that were added."
                        />
                        <div className="h-px bg-gray-200 my-2"></div>
                        <Toggle 
                            label="Unexpected break" 
                            count={counts.unexpectedBreak} 
                            color="bg-red-400" 
                            checked={filter.unexpectedBreak} 
                            onChange={(v: boolean) => setFilter({...filter, unexpectedBreak: v})}
                            info="Pauses where there shouldn't be any."
                        />
                        <Toggle 
                            label="Missing break" 
                            count={counts.missingBreak} 
                            color="bg-gray-400" 
                            checked={filter.missingBreak} 
                            onChange={(v: boolean) => setFilter({...filter, missingBreak: v})}
                            info="Missing pauses between phrases."
                        />
                        <Toggle 
                            label="Monotone" 
                            count={counts.monotone} 
                            color="bg-indigo-400" 
                            checked={filter.monotone} 
                            onChange={(v: boolean) => setFilter({...filter, monotone: v})}
                            info="Flat intonation."
                        />
                    </div>
                </div>
            </div>

            {/* Bottom Section: Scores */}
            <div className="border-t border-gray-100 pt-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    {/* Pronunciation Score (Left) */}
                    <div className="flex flex-col items-center justify-center">
                        <h4 className="font-bold text-gray-800 mb-6 text-lg">Pronunciation score</h4>
                        <div className="relative w-48 h-48">
                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#E5E7EB" strokeWidth="3" />
                                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#EAB308" strokeWidth="3" strokeDasharray={`${pronunciationDetails.pronunciationScore}, 100`} />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-5xl font-bold text-gray-800">{pronunciationDetails.pronunciationScore.toFixed(0)}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 mt-6">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 bg-red-600 rounded-sm"></span>
                                <span className="text-xs text-gray-500">0 ~ 59</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 bg-yellow-500 rounded-sm"></span>
                                <span className="text-xs text-gray-500">60 ~ 79</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 bg-green-600 rounded-sm"></span>
                                <span className="text-xs text-gray-500">80 ~ 100</span>
                            </div>
                        </div>
                    </div>

                    {/* Score Breakdown (Right) */}
                    <div>
                        <h4 className="font-bold text-gray-800 mb-6 text-lg">Score breakdown</h4>
                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-600 flex items-center gap-1">Accuracy score <span className="text-gray-400 cursor-help" title="Pronunciation accuracy">ⓘ</span></span>
                                    <span className="font-bold text-gray-800">{pronunciationDetails.accuracyScore.toFixed(0)} / 100</span>
                                </div>
                                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${pronunciationDetails.accuracyScore}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-600 flex items-center gap-1">Fluency score <span className="text-gray-400 cursor-help" title="Smoothness and speed">ⓘ</span></span>
                                    <span className="font-bold text-gray-800">{pronunciationDetails.fluencyScore.toFixed(0)} / 100</span>
                                </div>
                                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-green-600 rounded-full" style={{ width: `${pronunciationDetails.fluencyScore}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-600 flex items-center gap-1">Completeness score <span className="text-gray-400 cursor-help" title="How much of the text was spoken">ⓘ</span></span>
                                    <span className="font-bold text-gray-800">{pronunciationDetails.completenessScore.toFixed(0)} / 100</span>
                                </div>
                                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${pronunciationDetails.completenessScore}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-600 flex items-center gap-1">Prosody score <span className="text-gray-400 cursor-help" title="Intonation, rhythm, and stress">ⓘ</span></span>
                                    <span className="font-bold text-gray-800">{pronunciationDetails.prosodyScore.toFixed(0)} / 100</span>
                                </div>
                                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-red-700 rounded-full" style={{ width: `${pronunciationDetails.prosodyScore}%` }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Scores (Optional - keeping it as it adds value) */}
            {/* {contentScore && (
                <div className="mt-12 pt-8 border-t border-gray-100">
                    <h4 className="font-bold text-gray-800 mb-6 text-lg">Content Assessment</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                            <div className="text-sm text-green-800 font-medium mb-1">Vocabulary</div>
                            <div className="text-2xl font-bold text-green-600">{contentScore.VocabularyScore.toFixed(0)}</div>
                        </div>
                        <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                            <div className="text-sm text-purple-800 font-medium mb-1">Grammar</div>
                            <div className="text-2xl font-bold text-purple-600">{contentScore.GrammarScore.toFixed(0)}</div>
                        </div>
                        <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                            <div className="text-sm text-orange-800 font-medium mb-1">Topic</div>
                            <div className="text-2xl font-bold text-orange-600">{contentScore.TopicScore.toFixed(0)}</div>
                        </div>
                    </div>
                </div>
            )} */}
        </div>
    );
};

export default function PracticeSessionPage() {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();

    const { part, topic } = params as { part: string; topic: string };
    const retakeId = searchParams.get('retake');

    const [question, setQuestion] = useState('');
    const {
        isRecording,
        recordingTime,
        startRecording,
        stopRecording,
        audioBlob,
        audioUrl,
        resetRecording,
    } = useAudioRecorder();

    const {
        isUploading,
        isProcessing,
        uploadProgress,
        transcript,
        scores,
        pronunciationDetails,
        isAssessing,
        error,
        uploadToS3,
        resetUpload,
        // testFunction,
	} = useBackendAPI();

	useEffect(() => {
        const questionIdParam = searchParams.get('questionId');
        const questionsForTopic = FULL_QUESTIONS_DATA[part]?.[topic] || [];
        
        if (questionIdParam) {
            // If questionId is provided, find that specific question
            const questionId = parseInt(questionIdParam);
            const foundQuestion = questionsForTopic.find(q => q.id === questionId);
            if (foundQuestion) {
                setQuestion(foundQuestion.text);
            } else if (questionsForTopic.length > 0) {
                setQuestion(questionsForTopic[0].text);
            } else {
                setQuestion('No questions found for this topic.');
            }
        } else {
            // If no questionId, use the first question
            if (questionsForTopic.length > 0) {
                setQuestion(questionsForTopic[0].text);
            } else {
                setQuestion('No questions found for this topic.');
            }
        }
    }, [part, topic, searchParams]);    const handleStartPractice = () => {
        resetRecording();
        resetUpload();
        startRecording();
    };

    const handleStopPractice = () => {
        stopRecording();
    };

    const handleSend = async () => {
        // testFunction();
        if (audioBlob) {
            await uploadToS3(audioBlob, question, `Part ${part}`);
        }
    };

    const handleReset = () => {
        resetRecording();
        resetUpload();
    };

    // ================= RENDER: RESULT SCREEN =================
    if (transcript && scores) {
        return (
            <div className="min-h-screen bg-gray-50 p-4 md:p-8">
                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Kết quả & Phân tích Bài nói</h1>
                            <p className="text-gray-500 mt-1">Đề bài: {question}</p>
                        </div>
                        <div className="flex gap-3">
                            <button 
                                onClick={handleReset}
                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium flex items-center gap-2"
                            >
                                <FaRedo size={14} /> Thử lại đề này
                            </button>
                            <button 
                                onClick={() => router.push('/practice')}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2"
                            >
                                <FaList size={14} /> Chọn đề khác
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left Column: Scores */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Overall Score Card */}
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col sm:flex-row items-center gap-6">
                                <div className="flex flex-col items-center justify-center w-32 h-32 bg-gray-50 rounded-full border-4 border-blue-100">
                                    <span className="text-4xl font-bold text-gray-800">{scores.overallScore}</span>
                                    <span className="text-sm text-gray-500">Overall</span>
                                </div>
                                <div className="flex-1 text-center sm:text-left">
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">Điểm tổng thể</h3>
                                    <p className="text-gray-600 mb-4">
                                        Một kết quả rất tốt! Bạn đã thể hiện khả năng sử dụng ngôn ngữ một cách linh hoạt và hiệu quả. Hãy tiếp tục phát huy nhé.
                                    </p>
                                    <button 
                                        onClick={() => router.push('/practice')}
                                        className="text-blue-600 bg-blue-50 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-100"
                                    >
                                        Xem lịch sử luyện tập
                                    </button>
                                </div>
                            </div>

                            {/* Detailed Analysis */}
                            <div>
                                <h3 className="text-lg font-bold text-gray-800 mb-4">Phân tích chi tiết</h3>
                                <ScoreItem 
                                    title="Sự trôi chảy và mạch lạc" 
                                    score={scores.coherence} 
                                    details="Bạn nói khá trôi chảy nhưng đôi khi còn ngập ngừng để tìm từ. Cố gắng giảm các từ đệm như 'uhm', 'ah' để bài nói được tự nhiên hơn."
                                />
                                <ScoreItem 
                                    title="Từ vựng" 
                                    score={scores.vocabulary} 
                                    details="Vốn từ vựng phong phú, sử dụng đúng ngữ cảnh."
                                />
                                <ScoreItem 
                                    title="Ngữ pháp" 
                                    score={scores.grammar} 
                                    details="Cấu trúc câu đa dạng, tuy nhiên cần chú ý chia động từ ở thì quá khứ."
                                />
                                <ScoreItem 
                                    title="Phát âm" 
                                    score={scores.pronunciation} 
                                    details="Phát âm rõ ràng, ngữ điệu tốt."
                                />
                            </div>

                            {/* Azure Pronunciation Details */}
                            {(pronunciationDetails || isAssessing) && (
                                <PronunciationDetailsSection 
                                    pronunciationDetails={pronunciationDetails} 
                                    isAssessing={isAssessing}
                                />
                            )}
                        </div>

                        {/* Right Column: Transcript */}
                        <div className="lg:col-span-1">
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-full">
                                <h3 className="text-lg font-bold text-gray-800 mb-4">Bài nói của bạn</h3>
                                
                                {/* Audio Player */}
                                {audioUrl && (
                                    <div className="bg-gray-50 p-3 rounded-lg mb-4">
                                        <audio src={audioUrl} controls className="w-full" />
                                    </div>
                                )}

                                {/* Transcript Text */}
                                <div className="prose prose-sm max-w-none text-gray-700 mb-6 max-h-[500px] overflow-y-auto">
                                    <p className="whitespace-pre-wrap leading-relaxed">
                                        {transcript}
                                    </p>
                                </div>

                                {/* Legend */}
                                <div className="space-y-2 text-sm border-t border-gray-100 pt-4">
                                    <div className="flex items-center gap-2">
                                        <span className="w-3 h-3 rounded-full bg-green-400"></span>
                                        <span className="text-gray-600">Sử dụng tốt (Từ vựng, cấu trúc)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="w-3 h-3 rounded-full bg-red-400"></span>
                                        <span className="text-gray-600">Lỗi cần sửa (Ngữ pháp, từ vựng)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
                                        <span className="text-gray-600">Điểm cần cải thiện (Sự trôi chảy)</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ================= RENDER: RECORDING SCREEN =================
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                <div className="flex items-center gap-2 text-blue-600 font-semibold">
                    <span className="bg-blue-100 p-1 rounded">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.9 1.35a1 1 0 01-1.66 1.1L10 16 7.98 18.45a1 1 0 01-1.66-1.1l.9-1.35H5a2 2 0 01-2-2V5z"/></svg>
                    </span>
                    IELTS Speaking - Part {part}
                </div>
                <button 
                    onClick={() => router.back()}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                    End Session
                </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center p-4 text-center max-w-4xl mx-auto w-full">
                
                {/* Question */}
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                    {question}
                </h1>
                
                <p className="text-gray-500 mb-12">
                    Click the button below to start recording your answer.
                </p>

                {/* Timer */}
                <div className="flex items-center gap-4 mb-8 bg-gray-100 px-8 py-4 rounded-2xl">
                    <div className="text-center">
                        <span className="text-2xl font-bold text-gray-800 block w-12">
                            {Math.floor(recordingTime / 60).toString().padStart(2, '0')}
                        </span>
                        <span className="text-xs text-gray-500 uppercase">Minutes</span>
                    </div>
                    <span className="text-2xl font-bold text-gray-400">:</span>
                    <div className="text-center">
                        <span className="text-2xl font-bold text-gray-800 block w-12">
                            {recordingTime % 60 < 10 ? `0${recordingTime % 60}` : recordingTime % 60}
                        </span>
                        <span className="text-xs text-gray-500 uppercase">Seconds</span>
                    </div>
                </div>

                {/* Visualizer Placeholder */}
                <div className="h-16 w-32 mb-8 flex items-center justify-center">
                    {isRecording ? (
                        <div className="flex gap-1 h-full items-center">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="w-2 bg-green-500 rounded-full animate-pulse" style={{ height: `${Math.random() * 100}%`, animationDuration: '0.5s' }}></div>
                            ))}
                        </div>
                    ) : (
                        <div className="w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center">
                            <div className="w-full h-1 bg-green-500 opacity-50"></div>
                        </div>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 text-red-600 bg-red-50 px-4 py-2 rounded-lg">
                        {error}
                    </div>
                )}

                {/* Controls */}
                {isUploading || isProcessing ? (
                    <div className="flex flex-col items-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mb-4"></div>
                        <p className="text-blue-600 font-medium">
                            {isUploading ? `Uploading... ${uploadProgress}%` : 'Analyzing your speech...'}
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-6">
                        {!isRecording && !audioBlob && (
                            <button
                                onClick={handleStartPractice}
                                className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-blue-700 transition-transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300"
                            >
                                <FaMicrophone size={32} />
                            </button>
                        )}

                        {isRecording && (
                            <button
                                onClick={handleStopPractice}
                                className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-red-600 transition-transform hover:scale-105 animate-pulse"
                            >
                                <FaStop size={32} />
                            </button>
                        )}

                        {audioBlob && (
                            <div className="flex gap-4">
                                <button
                                    onClick={handleReset}
                                    className="px-6 py-3 bg-gray-200 text-gray-700 rounded-full font-medium hover:bg-gray-300 transition-colors flex items-center gap-2"
                                >
                                    <FaTrash /> Discard
                                </button>
                                <button
                                    onClick={handleSend}
                                    className="px-8 py-3 bg-green-600 text-white rounded-full font-bold hover:bg-green-700 transition-colors shadow-md flex items-center gap-2"
                                >
                                    Submit Answer
                                </button>
                            </div>
                        )}
                        
                        {audioBlob && audioUrl && (
                            <div className="mt-4 w-full max-w-md">
                                <audio src={audioUrl} controls className="w-full" />
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
