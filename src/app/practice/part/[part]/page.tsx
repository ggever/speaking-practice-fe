'use client';

import { useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { FaPlayCircle } from 'react-icons/fa';

// MOCK DATA - In a real app, this would come from an API
const TOPICS_DATA: { [key: string]: { name: string; slug: string; questions: { id: number; text: string; score?: number }[] }[] } = {
  '1': [
    {
      name: 'Doing something well',
      slug: 'doing-something-well',
      questions: [
        { id: 1, text: 'Do you have an experience when you did something well?', score: 3.5 },
        { id: 2, text: 'Do you often tell your friends when they do something well?' },
        { id: 3, text: 'Do you have an experience when your teacher thought you did a good job?' },
        { id: 4, text: 'What do you think makes someone good at something?' },
        { id: 5, text: 'How do you feel when you do something well?', score: 4.5 },
      ],
    },
    {
      name: 'Rules',
      slug: 'rules',
      questions: [
        { id: 6, text: 'Are there any rules for students at your school?' },
        { id: 7, text: 'Do you think students would benefit more from more rules?' },
        { id: 8, text: 'Have you ever had a really strict teacher?' },
        { id: 9, text: 'Do you think rules are important in society?', score: 5.0 },
        { id: 10, text: 'Do you prefer to have more or fewer rules at school?' },
        { id: 11, text: 'Do you think students would benefit from fewer rules?' },
      ],
    },
    {
      name: 'Music',
      slug: 'music',
      questions: [
        { id: 12, text: 'What kind of music do you like to listen to?' },
        { id: 13, text: 'Do you prefer listening to music alone or with other people?' },
        { id: 14, text: 'Have you ever been to a concert?', score: 4.0 },
        { id: 15, text: 'Do you play any musical instruments?' },
        { id: 16, text: 'Has your taste in music changed over the years?' },
        { id: 17, text: 'Do you listen to music while working or studying?' },
      ],
    },
    {
      name: 'Reading',
      slug: 'reading',
      questions: [
        { id: 18, text: 'Do you like reading books?' },
        { id: 19, text: 'What kind of books do you usually read?' },
        { id: 20, text: 'Did you read a lot when you were a child?' },
        { id: 21, text: 'Do you prefer reading physical books or e-books?' },
        { id: 22, text: 'Where do you usually read?', score: 3.5 },
        { id: 23, text: 'Do you think reading is important for children?' },
      ],
    },
    {
      name: 'Sports',
      slug: 'sports',
      questions: [
        { id: 24, text: 'Do you like sports?' },
        { id: 25, text: 'What sports did you play when you were younger?' },
        { id: 26, text: 'Do you watch sports on TV?' },
        { id: 27, text: 'Do you prefer playing sports or watching sports?', score: 4.5 },
        { id: 28, text: 'What is the most popular sport in your country?' },
        { id: 29, text: 'Do you think children should play sports?' },
        { id: 30, text: 'Have you ever been to a live sports event?' },
      ],
    },
    {
      name: 'Food',
      slug: 'food',
      questions: [
        { id: 31, text: 'What is your favorite food?' },
        { id: 32, text: 'Do you like trying new foods?' },
        { id: 33, text: 'Can you cook?' },
        { id: 34, text: 'Do you prefer eating at home or eating out?' },
        { id: 35, text: 'What is a typical meal in your country?', score: 5.5 },
        { id: 36, text: 'Do you have any dietary restrictions?' },
        { id: 37, text: 'Who taught you how to cook?' },
      ],
    },
    {
      name: 'Traveling',
      slug: 'traveling',
      questions: [
        { id: 38, text: 'Do you like traveling?' },
        { id: 39, text: 'Where did you travel to recently?' },
        { id: 40, text: 'Do you prefer traveling alone or with others?' },
        { id: 41, text: 'What do you usually do when you travel?', score: 4.0 },
        { id: 42, text: 'Do you prefer domestic or international travel?' },
        { id: 43, text: 'What is your dream travel destination?' },
        { id: 44, text: 'How do you usually plan your trips?' },
        { id: 45, text: 'Do you like trying local food when you travel?' },
      ],
    },
    {
      name: 'Weather',
      slug: 'weather',
      questions: [
        { id: 46, text: 'What kind of weather do you like?' },
        { id: 47, text: 'Does the weather affect your mood?' },
        { id: 48, text: 'What is the weather like in your hometown?' },
        { id: 49, text: 'Do you prefer hot or cold weather?' },
        { id: 50, text: 'What do you usually do on rainy days?', score: 3.0 },
        { id: 51, text: 'Has the weather in your country changed over the years?' },
      ],
    },
    {
      name: 'Technology',
      slug: 'technology',
      questions: [
        { id: 52, text: 'Do you like using technology?' },
        { id: 53, text: 'What technological device do you use most often?' },
        { id: 54, text: 'Do you think technology makes life easier?' },
        { id: 55, text: 'Do you prefer reading news online or in newspapers?', score: 5.0 },
        { id: 56, text: 'What new technology would you like to learn about?' },
        { id: 57, text: 'Do you think people rely too much on technology?' },
        { id: 58, text: 'How has technology changed education?' },
      ],
    },
    {
      name: 'Friends',
      slug: 'friends',
      questions: [
        { id: 59, text: 'Do you have many friends?' },
        { id: 60, text: 'How do you usually make friends?' },
        { id: 61, text: 'Do you prefer having a few close friends or many friends?' },
        { id: 62, text: 'How often do you see your friends?', score: 4.5 },
        { id: 63, text: 'What do you usually do with your friends?' },
        { id: 64, text: 'Do you still keep in touch with childhood friends?' },
        { id: 65, text: 'What qualities do you value in a friend?' },
      ],
    },
    {
      name: 'Hometown',
      slug: 'hometown',
      questions: [
        { id: 66, text: 'Where are you from?' },
        { id: 67, text: 'What do you like about your hometown?' },
        { id: 68, text: 'Has your hometown changed much since you were a child?' },
        { id: 69, text: 'What is the most interesting place in your hometown?', score: 6.0 },
        { id: 70, text: 'Would you like to live in your hometown in the future?' },
        { id: 71, text: 'What is your hometown famous for?' },
      ],
    },
    {
      name: 'Work or Study',
      slug: 'work-or-study',
      questions: [
        { id: 72, text: 'Do you work or are you a student?' },
        { id: 73, text: 'What do you study/What is your job?' },
        { id: 74, text: 'Why did you choose this field?' },
        { id: 75, text: 'Do you enjoy your work/studies?', score: 4.0 },
        { id: 76, text: 'What do you find most challenging about your work/studies?' },
        { id: 77, text: 'What are your future career plans?' },
      ],
    },
    {
      name: 'Accommodation',
      slug: 'accommodation',
      questions: [
        { id: 78, text: 'Do you live in a house or an apartment?' },
        { id: 79, text: 'What is your favorite room in your home?' },
        { id: 80, text: 'Would you like to move to a different home in the future?' },
        { id: 81, text: 'How long have you lived in your current home?', score: 3.5 },
        { id: 82, text: 'What can you see from your window?' },
        { id: 83, text: 'Do you prefer living in a house or an apartment?' },
        { id: 84, text: 'What changes would you like to make to your home?' },
      ],
    },
    {
      name: 'Shopping',
      slug: 'shopping',
      questions: [
        { id: 85, text: 'Do you like shopping?' },
        { id: 86, text: 'Do you prefer shopping online or in stores?' },
        { id: 87, text: 'What do you usually buy when you go shopping?' },
        { id: 88, text: 'Do you compare prices when you shop?', score: 5.0 },
        { id: 89, text: 'Where is your favorite place to shop?' },
        { id: 90, text: 'Do you think shopping malls are better than street markets?' },
      ],
    },
    {
      name: 'Holidays',
      slug: 'holidays',
      questions: [
        { id: 91, text: 'What do you usually do on holidays?' },
        { id: 92, text: 'Do you prefer to relax or do activities on holidays?' },
        { id: 93, text: 'What was your last holiday like?' },
        { id: 94, text: 'Do you prefer long or short holidays?', score: 4.5 },
        { id: 95, text: 'What is the most popular holiday destination in your country?' },
        { id: 96, text: 'Do you prefer staying at home or traveling during holidays?' },
        { id: 97, text: 'How do you plan your holidays?' },
      ],
    },
    {
      name: 'Social media',
      slug: 'social-media',
      questions: [
        { id: 98, text: 'Do you use social media?' },
        { id: 99, text: 'Which social media platform do you use most?' },
        { id: 100, text: 'Do you think social media is good or bad?' },
        { id: 101, text: 'How much time do you spend on social media each day?', score: 5.5 },
        { id: 102, text: 'Do you follow any celebrities on social media?' },
        { id: 103, text: 'What do you usually post on social media?' },
      ],
    },
    {
      name: 'Exercise',
      slug: 'exercise',
      questions: [
        { id: 104, text: 'Do you exercise regularly?' },
        { id: 105, text: 'What kind of exercise do you do?' },
        { id: 106, text: 'Do you think exercise is important?' },
        { id: 107, text: 'Do you prefer exercising alone or with others?', score: 4.0 },
        { id: 108, text: 'Where do you usually exercise?' },
        { id: 109, text: 'Have you ever joined a gym?' },
        { id: 110, text: 'What exercises are popular in your country?' },
      ],
    },
    {
      name: 'Memory',
      slug: 'memory',
      questions: [
        { id: 111, text: 'Do you have a good memory?' },
        { id: 112, text: 'What do you do to remember things?' },
        { id: 113, text: 'What is your earliest memory?' },
        { id: 114, text: 'Do you prefer to remember things by writing them down?', score: 3.5 },
        { id: 115, text: 'Are you good at remembering names?' },
        { id: 116, text: 'Do you think memory is important?' },
      ],
    },
    {
      name: 'Apps',
      slug: 'apps',
      questions: [
        { id: 117, text: 'What apps do you use most often?' },
        { id: 118, text: 'Do you like trying new apps?' },
        { id: 119, text: 'What app would you recommend to others?' },
        { id: 120, text: 'Do you use apps for learning?', score: 5.0 },
        { id: 121, text: 'Have you ever paid for an app?' },
        { id: 122, text: 'Do you think apps make life easier?' },
        { id: 123, text: 'What kind of apps are most popular in your country?' },
      ],
    },
    {
      name: 'Pets',
      slug: 'pets',
      questions: [
        { id: 124, text: 'Do you have any pets?' },
        { id: 125, text: 'What is your favorite animal?' },
        { id: 126, text: 'Do you think people should keep pets?' },
        { id: 127, text: 'What are the benefits of having pets?', score: 4.5 },
        { id: 128, text: 'Did you have any pets when you were a child?' },
        { id: 129, text: 'What is the most popular pet in your country?' },
        { id: 130, text: 'Do you think it is good for children to have pets?' },
      ],
    },
  ],
  '2': [
    {
        name: 'A memorable event',
        slug: 'memorable-event',
        questions: [
            { id: 12, text: 'Describe a memorable event in your life.' },
        ],
    }
  ],
  '3': [
    {
        name: 'Environmental problems',
        slug: 'environmental-problems',
        questions: [
            { id: 13, text: 'What are the most serious environmental problems in your country?' },
        ],
    }
  ],
};


export default function TopicSelectionPage() {
  const router = useRouter();
  const params = useParams();
  const part = params.part as string;

  const topics = TOPICS_DATA[part] || [];
  const [selectedTopic, setSelectedTopic] = useState(topics.length > 0 ? topics[0] : null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | null>(null);
  const questionRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  const handleQuestionClick = (topic: typeof topics[0], questionId: number) => {
    setSelectedTopic(topic);
    setSelectedQuestionId(questionId);
    
    // Scroll to the question after a small delay to ensure the ref is set
    setTimeout(() => {
      const element = questionRefs.current[questionId];
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const handlePracticeTopic = (topicSlug: string) => {
    router.push(`/practice/part/${part}/${topicSlug}`);
  };

  if (!selectedTopic) {
    return (
        <div className="flex flex-col min-h-screen bg-white p-8">
            <p>No topics found for this part.</p>
        </div>
    )
  }

  return (
    <div className="flex flex-col bg-white h-screen">
      {/* Header */}
      <header className="bg-white z-10 border-b flex-shrink-0">
        <div className="px-8 py-4">
            {/* These buttons can be a separate component */}
            <div className="flex items-center space-x-2">
                <button className={`px-4 py-2 text-sm font-semibold rounded-full ${part === '1' ? 'text-white bg-indigo-600' : 'text-gray-700 bg-gray-100 hover:bg-gray-200'}`} onClick={() => router.push('/practice/part/1')}>Luyện Part 1</button>
                <button className={`px-4 py-2 text-sm font-semibold rounded-full ${part === '2' ? 'text-white bg-indigo-600' : 'text-gray-700 bg-gray-100 hover:bg-gray-200'}`} onClick={() => router.push('/practice/part/2')}>Luyện Part 2</button>
                <button className={`px-4 py-2 text-sm font-semibold rounded-full ${part === '3' ? 'text-white bg-indigo-600' : 'text-gray-700 bg-gray-100 hover:bg-gray-200'}`} onClick={() => router.push('/practice/part/3')}>Luyện Part 3</button>
                <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-full hover:bg-gray-200">Câu Bạn thêm</button>
            </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Topics and Questions List */}
        <aside className="w-1/4 border-r border-gray-200 flex flex-col">
          <div className="overflow-y-auto flex-1">
            <div className="py-6 px-4">
              <nav className="space-y-2">
                {topics.map((topic) => (
                  <div key={topic.slug} className="mb-2">
                    {/* Topic Name */}
                    <div
                      className={`px-4 py-2.5 text-sm font-semibold rounded-lg cursor-pointer ${
                        selectedTopic.slug === topic.slug
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedTopic(topic)}
                    >
                      {topic.name}
                    </div>
                    
                    {/* Questions under this topic */}
                    {selectedTopic.slug === topic.slug && (
                      <div className="ml-4 mt-1 space-y-1">
                        {topic.questions.map((question) => (
                          <div
                            key={question.id}
                            onClick={() => handleQuestionClick(topic, question.id)}
                            className={`px-3 py-2 text-xs rounded cursor-pointer flex items-center justify-between ${
                              selectedQuestionId === question.id
                                ? 'bg-indigo-50 text-indigo-600 font-medium'
                                : 'text-gray-600 hover:bg-gray-50'
                            }`}
                          >
                            <span className="truncate flex-1">{question.text}</span>
                            {question.score && (
                              <span className="ml-2 flex-shrink-0 w-7 h-7 flex items-center justify-center bg-yellow-100 text-yellow-800 font-bold rounded-full text-xs">
                                {question.score}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </nav>
            </div>
          </div>
        </aside>

        {/* Right Content - All Questions Display */}
        <main className="w-3/4 flex flex-col">
          <div className="overflow-y-auto flex-1">
            <div className="p-8">
              <h1 className="text-2xl font-bold text-gray-800 mb-6">
                Chủ đề: {selectedTopic.name}
              </h1>
              
              <div className="space-y-4">
                {selectedTopic.questions.map((question) => (
                  <div
                    key={question.id}
                    ref={(el) => {
                      questionRefs.current[question.id] = el;
                    }}
                    className={`p-6 rounded-xl border-2 transition-all ${
                      selectedQuestionId === question.id
                        ? 'border-indigo-500 bg-indigo-50 shadow-lg'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-lg font-semibold text-gray-800">
                        Câu hỏi {question.id}
                      </h3>
                      {question.score && (
                        <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-yellow-100 text-yellow-800 font-bold rounded-full">
                          {question.score}
                        </div>
                      )}
                    </div>
                    <p className="text-gray-700 text-base leading-relaxed mb-4">
                      {question.text}
                    </p>
                    <button
                      onClick={() => router.push(`/practice/part/${part}/${selectedTopic.slug}?questionId=${question.id}`)}
                      className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-pink-500 rounded-full hover:bg-pink-600 transition-colors"
                    >
                      <FaPlayCircle />
                      Luyện câu hỏi này
                    </button>
                  </div>
                ))}
              </div>

              {/* Practice all button at the bottom */}
              <div className="mt-8 text-center pb-4">
                <button
                  onClick={() => handlePracticeTopic(selectedTopic.slug)}
                  className="inline-flex items-center gap-2 px-8 py-3 text-base font-semibold text-white bg-indigo-600 rounded-full hover:bg-indigo-700 transition-colors shadow-md"
                >
                  <FaPlayCircle size={20} />
                  Luyện toàn bộ chủ đề này
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
