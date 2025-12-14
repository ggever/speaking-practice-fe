'use client';
import { useRouter } from 'next/navigation';
import { FaBicycle, FaFileAlt, FaKeyboard, FaMicrophone, FaBookOpen } from 'react-icons/fa';
import { useState, useEffect } from 'react';

// Mock data for the contribution graph
const ContributionGraph = () => {
  const [data, setData] = useState< { level: number }[] | null>(null);

  useEffect(() => {
    // Generate data only on the client side
    const generatedData = Array.from({ length: 12 * 7 }, (_, i) => ({
      level: Math.floor(Math.random() * 4),
    }));
    setData(generatedData);
  }, []);

  return (
    <div>
      <div className="flex justify-end text-xs text-gray-500 mb-1">
        <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
      </div>
      <div className="grid grid-cols-12 gap-1">
        {(data || Array.from({ length: 12 * 7 }, () => ({ level: 0 }))).map((day, index) => (
          <div
            key={index}
            className={`w-3 h-3 rounded-sm ${
              data ? ['bg-gray-200', 'bg-green-200', 'bg-green-400', 'bg-green-600'][day.level] : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
      <div className="flex justify-end items-center text-xs text-gray-500 mt-1">
        <span>Less</span>
        <div className="w-2 h-2 mx-1 bg-gray-200 rounded-sm"></div>
        <div className="w-2 h-2 mx-1 bg-green-200 rounded-sm"></div>
        <div className="w-2 h-2 mx-1 bg-green-400 rounded-sm"></div>
        <div className="w-2 h-2 mx-1 bg-green-600 rounded-sm"></div>
        <span>More</span>
      </div>
    </div>
  );
};


export default function HomePage() {
  const router = useRouter();

  return (
    <main className="flex-1 bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Tự Luyện IELTS Speaking</h1>

        {/* Top Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Left Part */}
          <div className="lg:col-span-2 space-y-6">
            {/* Daily Task */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center">
              <div className="relative w-24 h-24 flex-shrink-0">
                <svg className="w-full h-full" viewBox="0 0 36 36">
                  <path
                    className="text-gray-200"
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <path
                    className="text-blue-500"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    strokeDasharray="0, 100"
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-gray-800">0</span>
                  <span className="text-sm text-gray-500">/25</span>
                </div>
              </div>
              <div className="ml-6">
                <p className="text-sm text-gray-500 flex items-center">
                  <FaMicrophone className="mr-2 text-blue-500" /> Nhiệm vụ hôm nay
                </p>
                <h2 className="text-lg font-bold text-gray-800 mt-1">Luyện 25 lần để đạt aim nhé!</h2>
                <p className="text-sm text-gray-500 mt-1">Nói nhiều mới tiến bộ được á :)</p>
              </div>
            </div>

            {/* Day Streak */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800">Day(s) Streak</h3>
              <p className="text-sm text-gray-500 mt-1">Hoàn thành nhiệm vụ để bắt đầu streak nè :)</p>
              <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
                <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '10%' }}></div>
              </div>
            </div>
          </div>

          {/* Right Part - Forecast */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="font-bold text-gray-800 mb-4">Forecast</h3>
            <ContributionGraph />
            <div className="mt-4 space-y-3">
              <div>
                <div className="flex justify-between text-sm font-medium text-gray-600">
                  <span>Part 1</span>
                  <span>1/203</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                  <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '10%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm font-medium text-gray-600">
                  <span>Part 2</span>
                  <span>0/78</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                  <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '0%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm font-medium text-gray-600">
                  <span>Part 3</span>
                  <span>0/234</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                  <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: '0%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section - Features */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-semibold text-gray-700">Các tính năng</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Practice by sentence */}
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center">
            <FaBicycle className="text-4xl text-blue-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800">Luyện theo câu</h3>
            <p className="text-gray-500 mt-2 mb-6">Trả lời câu hỏi tự chọn. Nhận sửa lỗi và đánh giá liên tục.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button onClick={() => router.push('/practice/part/1')} className="bg-blue-500 text-white px-5 py-2 rounded-full font-semibold hover:bg-blue-600 transition-colors">PART 1 &gt;</button>
              <button onClick={() => router.push('/practice/part/2')} className="bg-blue-500 text-white px-5 py-2 rounded-full font-semibold hover:bg-blue-600 transition-colors">PART 2 &gt;</button>
              <button onClick={() => router.push('/practice/part/3')} className="bg-blue-500 text-white px-5 py-2 rounded-full font-semibold hover:bg-blue-600 transition-colors">PART 3 &gt;</button>
              <button className="bg-gray-200 text-gray-700 px-5 py-2 rounded-full font-semibold hover:bg-gray-300 transition-colors">Tự thêm câu</button>
            </div>
          </div>

          {/* Mock Test */}
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center">
            <FaFileAlt className="text-4xl text-pink-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800">Thi Thử</h3>
            <p className="text-gray-500 mt-2 mb-6">Trả lời một bộ câu hỏi ngẫu nhiên. Cấu trúc giống bài thi thật.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button className="border border-pink-500 text-pink-500 px-5 py-2 rounded-full font-semibold hover:bg-pink-50 transition-colors">PART 1 &gt;</button>
              <button className="border border-pink-500 text-pink-500 px-5 py-2 rounded-full font-semibold hover:bg-pink-50 transition-colors">PART 2 &gt;</button>
              <button className="border border-pink-500 text-pink-500 px-5 py-2 rounded-full font-semibold hover:bg-pink-50 transition-colors">PART 3 &gt;</button>
              <button className="border border-pink-500 text-pink-500 px-5 py-2 rounded-full font-semibold hover:bg-pink-50 transition-colors">FULL TEST &gt;</button>
            </div>
          </div>
        </div>

        {/* Extra Buttons */}
        <div className="flex justify-center gap-4">
          <button className="flex items-center gap-2 bg-white border border-teal-500 text-teal-500 px-5 py-2 rounded-full font-semibold hover:bg-teal-50 transition-colors">
            <FaKeyboard />
            Khóa học phát âm
          </button>
          <button className="flex items-center gap-2 bg-white border border-orange-500 text-orange-500 px-5 py-2 rounded-full font-semibold hover:bg-orange-50 transition-colors">
            <FaBookOpen />
            Sổ từ vựng
          </button>
        </div>
      </div>
    </main>
  );
}
