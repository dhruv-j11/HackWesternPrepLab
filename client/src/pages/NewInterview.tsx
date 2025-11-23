import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const NewInterview = () => {
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [resume, setResume] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type !== 'application/pdf') {
        toast.error('Please upload a PDF file');
        return;
      }
      setResume(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!resume) {
      toast.error('Please upload your resume');
      return;
    }

    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('resume', resume);
      formData.append('jobTitle', jobTitle);
      formData.append('jobDescription', jobDescription);

      const response = await axios.post('/api/interview/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Interview created! Generating questions...');
      navigate(`/interview/${response.data.interviewId}`);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create interview');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-white flex items-center justify-center overflow-hidden px-4" style={{ maxHeight: '100vh' }}>
      <div className="w-full max-w-4xl overflow-y-auto" style={{ maxHeight: 'calc(100vh - 40px)' }}>
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-5xl font-bold mb-4 gradient-text">Start New Interview</h1>
          <p className="text-black/60 text-lg">Upload your resume and job details to begin</p>
        </div>
        
        <form onSubmit={handleSubmit} className="card max-w-2xl mx-auto space-y-8 animate-slide-in">
          <div>
            <label className="block text-sm font-semibold mb-3 text-black/80">Job Title</label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="input-field w-full text-lg py-4"
              required
              placeholder="e.g., Software Engineer, Product Manager"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold mb-3 text-black/80">Job Description</label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="input-field w-full h-48 resize-none text-base py-4"
              required
              placeholder="Paste the complete job description here..."
            />
          </div>
          
          {/* Modern File Upload */}
          <div>
            <label className="block text-sm font-semibold mb-3 text-black/80">Resume (PDF)</label>
            <div className="relative">
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
                id="resume-upload"
                required
              />
              <label
                htmlFor="resume-upload"
                className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 ${
                  resume 
                    ? 'border-white bg-black/10' 
                    : 'border-black/20 bg-black/5 hover:border-black/50 hover:bg-black/10'
                }`}
              >
                {resume ? (
                  <>
                    <div className="text-5xl mb-4 font-bold text-black/60">PDF</div>
                    <p className="text-black font-semibold text-lg mb-1">{resume.name}</p>
                    <p className="text-black/60 text-sm">Click to change file</p>
                  </>
                ) : (
                  <>
                    <div className="text-6xl mb-4 font-bold text-black/60">+</div>
                    <p className="text-black font-semibold text-lg mb-2">Click to upload your resume</p>
                    <p className="text-black/50 text-sm">PDF files only (max 10MB)</p>
                  </>
                )}
              </label>
            </div>
          </div>
          
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary flex-1 text-lg py-4"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 text-lg py-4"
            >
              {loading ? 'Creating Interview...' : 'Start Interview'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewInterview;

