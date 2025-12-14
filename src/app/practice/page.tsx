'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FaPlay, FaQuestionCircle } from 'react-icons/fa';
import { FiRefreshCw } from 'react-icons/fi';
import { useBackendAPI, type PracticeHistoryItem } from '@/hooks/useBackendAPI';

// Helper function to format date
const formatDate = (dateString: string) => {
	const date = new Date(dateString);
	const now = new Date();
	const diffInMs = now.getTime() - date.getTime();
	const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
	
	if (diffInDays === 0) {
		return 'Hôm nay';
	} else if (diffInDays === 1) {
		return '1 ngày trước';
	} else if (diffInDays < 7) {
		return `${diffInDays} ngày trước`;
	} else if (diffInDays < 30) {
		const weeks = Math.floor(diffInDays / 7);
		return `${weeks} tuần trước`;
	} else {
		const months = Math.floor(diffInDays / 30);
		return `${months} tháng trước`;
	}
};

// Helper function to extract part number from PART_TIMESTAMP
const getPartNumber = (partTimestamp: string) => {
	const match = partTimestamp.match(/Part (\d+)/i);
	return match ? match[1] : '1';
};

export default function PracticePage() {
	const router = useRouter();
	const { 
		practiceHistory, 
		isLoadingHistory, 
		historyError, 
		fetchPracticeHistory 
	} = useBackendAPI();

	useEffect(() => {
		fetchPracticeHistory();
	}, []);

	const handleStartPractice = (part: string) => {
		router.push(`/practice/part/${part}`);
	};

	return (
		<div className="p-4 sm:p-6 md:p-8 bg-gray-50 min-h-screen">
			<div className="max-w-4xl mx-auto">
				{/* Header */}
				<div className="flex justify-between items-start mb-8">
					<div>
						<h1 className="text-3xl font-bold text-gray-800">Luyện theo câu</h1>
						<p className="text-gray-500 mt-1">
							Luyện trả lời câu hỏi bất kỳ, nhận phản hồi, điểm số và hướng dẫn cải
							thiện tức thì.
						</p>
					</div>
					<div className="hidden md:block">
						{/* Placeholder for image */}
						<div className="w-48 h-32 bg-gray-200 rounded-lg flex items-center justify-center">
							<span className="text-gray-400 text-sm">Image</span>
						</div>
					</div>
				</div>

				{/* Practice Part Buttons */}
				<div className="flex flex-wrap gap-3 mb-10">
					<button
						onClick={() => handleStartPractice('1')}
						className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
					>
						Luyện Part 1
					</button>
					<button
						onClick={() => handleStartPractice('2')}
						className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
					>
						Luyện Part 2
					</button>
					<button
						onClick={() => handleStartPractice('3')}
						className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
					>
						Luyện Part 3
					</button>
					<button
						// onClick={() => router.push('/practice/custom')} // TODO: Create this page
						className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
					>
						Câu Bạn thêm
					</button>
				</div>

				{/* Practice History */}
				<div>
					<div className="flex justify-between items-center mb-4">
						<h2 className="text-xl font-bold text-gray-800">
							Lịch sử luyện tập
						</h2>
						<button 
							onClick={fetchPracticeHistory}
							className="text-gray-500 hover:text-indigo-600"
						>
							<FiRefreshCw size={18} />
						</button>
					</div>

					{isLoadingHistory ? (
						<p className="text-gray-500">Đang tải lịch sử...</p>
					) : historyError ? (
						<div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
							{historyError}
						</div>
					) : practiceHistory.length === 0 ? (
						<div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
							<p className="text-gray-500">Chưa có lịch sử luyện tập nào</p>
							<p className="text-sm text-gray-400 mt-2">Hãy bắt đầu luyện tập ngay!</p>
						</div>
					) : (
						<div className="space-y-4">
							{practiceHistory.map((item, index) => (
								<PracticeHistoryItem key={item.objectKey || index} item={item} />
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

function PracticeHistoryItem({ item }: { item: PracticeHistoryItem }) {
	const [expanded, setExpanded] = useState(false);
	const partNumber = getPartNumber(item.PART_TIMESTAMP);
	const formattedDate = formatDate(item.CREATED_AT);

	return (
		<div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
			<div className="flex justify-between items-start">
				<div className="flex-1">
					<div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
						<FaQuestionCircle className="text-gray-400" />
						<span>
							PART {partNumber}: {item.question}
						</span>
					</div>
					<div className="flex items-center gap-3">
						<button className="text-green-600 hover:text-green-700">
							<FaPlay size={16} />
						</button>
						<p className="text-gray-700">{item.transcript}</p>
					</div>
				</div>
				<div className="text-right flex-shrink-0 ml-4">
					<p className="text-xs text-gray-400 mb-2">{formattedDate}</p>
					<div className="flex items-center gap-2">
						<Link
							href={`/practice/part/${partNumber}?retake=${item.objectKey}`}
							className="text-sm text-indigo-600 hover:underline"
						>
							Luyện lại câu này
						</Link>
						<div className="w-12 h-12 flex items-center justify-center bg-yellow-100 text-yellow-800 font-bold rounded-full text-lg">
							{item.scores?.overallScore}
						</div>
						<button
							onClick={() => setExpanded(!expanded)}
							className="p-1 text-gray-500 hover:bg-gray-100 rounded-full"
						>
							<svg
								className={`w-5 h-5 transition-transform ${
									expanded ? 'rotate-180' : ''
								}`}
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M19 9l-7 7-7-7"
								/>
							</svg>
						</button>
					</div>
				</div>
			</div>
			{expanded && (
				<div className="mt-4 pt-4 border-t border-gray-200">
					<div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
						<div>
							<p className="text-sm text-gray-500">Mạch lạc</p>
							<p className="text-lg font-semibold text-gray-800">
								{item.scores?.coherence}
							</p>
						</div>
						<div>
							<p className="text-sm text-gray-500">Từ vựng</p>
							<p className="text-lg font-semibold text-gray-800">
								{item.scores?.vocabulary}
							</p>
						</div>
						<div>
							<p className="text-sm text-gray-500">Ngữ pháp</p>
							<p className="text-lg font-semibold text-gray-800">
								{item.scores?.grammar}
							</p>
						</div>
						<div>
							<p className="text-sm text-gray-500">Phát âm</p>
							<p className="text-lg font-semibold text-gray-800">
								{item.scores?.pronunciation}
							</p>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}