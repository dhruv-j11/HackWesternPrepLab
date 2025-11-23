import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// AUTH DISABLED - import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Interview {
  _id: string;
  jobTitle: string;
  score: number;
  completedAt: string;
  emailSent: boolean;
}

const Dashboard = () => {
  // AUTH DISABLED - const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      const response = await axios.get('/api/report/history');
      setInterviews(response.data);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to fetch interviews');
    } finally {
      setLoading(false);
    }
  };

  const handleNewInterview = () => {
    navigate('/interview/new');
  };

  const handleDeleteInterview = async (e: React.MouseEvent, interviewId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!window.confirm('Are you sure you want to delete this interview?')) {
      return;
    }

    try {
      await axios.delete(`/api/report/${interviewId}`);
      toast.success('Interview deleted successfully');
      fetchInterviews(); // Refresh the list
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete interview');
    }
  };

  return (
    <div className="min-h-screen bg-white">

      <main className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-12">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-4xl font-bold text-black mb-2">Dashboard</h2>
            <p className="text-black/60">Your interview practice history</p>
          </div>
          <button
            onClick={handleNewInterview}
            className="btn-primary px-8 py-4 text-lg"
          >
            Start New Interview
          </button>
        </div>

        <div className="card max-w-5xl mx-auto">
          <h3 className="text-2xl font-bold mb-8 text-black">Interview History</h3>
          
          {loading ? (
            <div className="text-center py-16 text-black/60 text-lg">Loading...</div>
          ) : interviews.length === 0 ? (
            <div className="text-center py-16">
              <p className="mb-6 text-black/80 text-lg">No interviews yet. Start your first practice interview!</p>
              <button
                onClick={handleNewInterview}
                className="btn-primary px-8 py-4 text-lg"
              >
                Start Interview
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {interviews.map((interview) => (
                <div
                  key={interview._id}
                  className="relative group"
                >
                  <Link
                    to={`/report/${interview._id}`}
                    className="block p-6 bg-black/5 rounded-xl border border-black/10 hover:border-black/50 hover:bg-black/10 transition-all duration-300"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-xl text-black mb-2 group-hover:text-black/80 transition-colors">{interview.jobTitle}</h4>
                        <p className="text-sm text-black/50">
                          {new Date(interview.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className={`text-4xl font-bold mb-1 ${
                          interview.score >= 80 ? 'text-black/80' : 
                          interview.score >= 60 ? 'text-black/70' : 'text-black/60'
                        }`}>
                          {interview.score}/100
                        </div>
                        {interview.emailSent && (
                          <span className="text-xs text-black/80">Email sent</span>
                        )}
                      </div>
                    </div>
                  </Link>
                  <button
                    onClick={(e) => handleDeleteInterview(e, interview._id)}
                    className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-full bg-black/10 hover:bg-black/20 text-black/60 hover:text-black transition-all duration-200 opacity-0 group-hover:opacity-100"
                    aria-label="Delete interview"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

