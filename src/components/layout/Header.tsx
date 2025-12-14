'use client';

import { useState } from 'react';
import { FaHome, FaBicycle, FaFileAlt, FaUser, FaSignOutAlt, FaBars, FaTimes } from 'react-icons/fa';
import { useRouter, usePathname } from 'next/navigation';

const Sidebar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { icon: FaHome, label: 'Trang chủ', path: '/' },
    { icon: FaBicycle, label: 'Luyện theo câu', path: '/practice' },
    { icon: FaFileAlt, label: 'Thi thử', path: '/test' },
  ];

  const NavLink = ({ item }: { item: typeof navItems[0] }) => (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        router.push(item.path);
        if (isOpen) setIsOpen(false);
      }}
      className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
        pathname === item.path
          ? 'bg-blue-500 text-white'
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      <item.icon className="mr-3 text-lg" />
      <span>{item.label}</span>
    </a>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-30 p-2 bg-white rounded-full shadow-md"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <FaTimes /> : <FaBars />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed lg:relative inset-y-0 left-0 z-20 bg-white w-64 transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 transition-transform duration-300 ease-in-out flex flex-col border-r border-gray-200`}
      >
        <div className="flex items-center justify-center h-20 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-blue-600">Luyện Nói</h1>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <NavLink key={item.path} item={item} />
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <div className="mb-4">
            <button className="w-full text-left flex items-center px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg">
              <FaUser className="mr-3" />
              Tài khoản
            </button>
          </div>
          <button className="w-full bg-blue-100 text-blue-600 px-4 py-3 rounded-lg font-semibold hover:bg-blue-200 transition-colors">
            Mua Xin
          </button>
        </div>
      </aside>
      
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-10 lg:hidden"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </>
  );
};

export default Sidebar;