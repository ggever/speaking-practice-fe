'use client';

export default function MockTestPage() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-2">Thi Thử</h2>
          <p className="text-gray-600">Trả lời một bộ câu hỏi ngẫu nhiên. Được trực giếng bài thi thử.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Full Test Card */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-xl font-semibold mb-4">FULL TEST</h3>
            <p className="text-gray-600 mb-6">Làm một bài thi hoàn chỉnh với 3 phần theo format IELTS Speaking.</p>
            
            <div className="space-y-4 mb-6">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Thời gian: 11-14 phút</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5m.75-9l3-3 2.148 2.148A12.061 12.061 0 0116.5 7.605" />
                </svg>
                <span>Độ khó: Trung bình</span>
              </div>
            </div>

            <button className="w-full bg-indigo-600 text-white py-2 px-4 rounded hover:bg-indigo-700">
              Bắt đầu thi thử
            </button>
          </div>

          {/* Individual Parts */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-xl font-semibold mb-4">Thi thử từng phần</h3>
            <p className="text-gray-600 mb-6">Lựa chọn phần bạn muốn thực hành.</p>
            
            <div className="space-y-3">
              <button className="w-full bg-purple-100 text-purple-700 py-2 px-4 rounded hover:bg-purple-200 font-medium">
                PART 1
              </button>
              <button className="w-full bg-indigo-100 text-indigo-700 py-2 px-4 rounded hover:bg-indigo-200 font-medium">
                PART 2
              </button>
              <button className="w-full bg-pink-100 text-pink-700 py-2 px-4 rounded hover:bg-pink-200 font-medium">
                PART 3
              </button>
            </div>
          </div>
        </div>

        {/* Help Section */}
        <div className="flex gap-4 mt-8">
          <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" />
            </svg>
            <span>Khóa học phát âm</span>
          </button>
          <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
            </svg>
            <span>Số tờ sử dụng</span>
          </button>
        </div>
    </div>
  );
}