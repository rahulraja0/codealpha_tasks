import { Settings } from 'lucide-react';

const Navbar = () => {
  const userName = localStorage.getItem("user");
  return (
    <nav className="bg-white shadow-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left side - ProjectManagement text */}
          <div className="flex items-center">
            <div className="shrink-0 flex items-center">
              <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-sm">PM</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-800">
                Project<span className="text-indigo-600">Management</span>
              </h1>
            </div>
          </div>
          
          <div className="flex items-center">
            <span className="mr-4 text-gray-700">Hello, {userName}</span>
            <button className="p-2 rounded-lg text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 transition duration-200">
              <Settings className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;