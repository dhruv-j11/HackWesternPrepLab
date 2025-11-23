import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <nav className="bg-white border-b border-black/10 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold gradient-text hover:scale-105 transition-transform">
            PrepLab
          </Link>
          
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors ${
                isActive('/') ? 'text-black' : 'text-black/70 hover:text-black'
              }`}
            >
              Home
            </Link>
            <Link
              to="/dashboard"
              className={`text-sm font-medium transition-colors ${
                isActive('/dashboard') ? 'text-black' : 'text-black/70 hover:text-black'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/resume-review"
              className={`text-sm font-medium transition-colors ${
                isActive('/resume-review') ? 'text-black' : 'text-black/70 hover:text-black'
              }`}
            >
              Resume Review
            </Link>
            <Link
              to="/pre-interview"
              className={`text-sm font-medium transition-colors ${
                isActive('/pre-interview') ? 'text-black' : 'text-black/70 hover:text-black'
              }`}
            >
              Pre-Interview Prep
            </Link>
            <Link
              to="/interview/new"
              className="btn-primary text-sm px-4 py-2"
            >
              Start Interview
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

