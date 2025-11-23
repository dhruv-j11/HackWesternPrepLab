import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const ResumeReview = () => {
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [resume, setResume] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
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

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!resume) {
      toast.error('Please upload your resume');
      return;
    }

    if (!jobTitle || !jobDescription) {
      toast.error('Please fill in job title and description');
      return;
    }

    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('resume', resume);
      formData.append('jobTitle', jobTitle);
      formData.append('jobDescription', jobDescription);

      const response = await axios.post('/api/resume-review/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setReview(response.data);
      toast.success('Resume analyzed successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to analyze resume');
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmail = async () => {
    if (!email.trim()) {
      toast.error('Please enter an email address');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    if (!review) {
      toast.error('Please analyze your resume first');
      return;
    }

    setSendingEmail(true);
    try {
      await axios.post('/api/resume-review/send-report', {
        email,
        jobTitle,
        scores: review.scores,
        feedback: review.feedback,
      });
      toast.success(`Report sent to ${email}`);
      setEmail('');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to send report');
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-10">
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-5xl font-bold mb-4 gradient-text">Resume Review</h1>
          <p className="text-black/60 text-lg">Get AI-powered analysis and improvement suggestions</p>
        </div>

        {!review ? (
          <form onSubmit={handleAnalyze} className="card max-w-3xl mx-auto space-y-8 animate-slide-in">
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
            
            {/* File Upload */}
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
                      ? 'border-black/40 bg-black/10' 
                      : 'border-black/20 bg-black/5 hover:border-black/40 hover:bg-black/10'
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
                      <div className="text-5xl mb-4 font-bold text-black/60">+</div>
                      <p className="text-black font-semibold text-lg mb-2">Click to upload your resume</p>
                      <p className="text-black/50 text-sm">PDF files only (max 10MB)</p>
                    </>
                  )}
                </label>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-lg py-4"
            >
              {loading ? 'Analyzing...' : 'Analyze Resume'}
            </button>
          </form>
        ) : (
          <div className="space-y-6 animate-fade-in">
            {/* Scores Card */}
            <div className="card">
              <h2 className="text-3xl font-bold mb-6 text-black text-center">Analysis Results</h2>
              
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="bg-gradient-to-br from-white/10 to-white/5 rounded-xl p-6 border border-black/10 text-center">
                  <p className="text-black/70 mb-2 text-sm font-medium">Overall Score</p>
                  <div className={`text-5xl font-bold ${
                    review.scores.overall >= 80 ? 'text-black' : 
                    review.scores.overall >= 60 ? 'text-black/80' : 'text-black/60'
                  }`}>
                    {Math.round(review.scores.overall)}/100
                  </div>
                </div>
                
                <div className="bg-black/5 rounded-xl p-6 border border-black/10 text-center">
                  <p className="text-black/70 mb-2 text-sm font-medium">ATS Compatibility</p>
                  <div className="text-5xl font-bold text-black/80">
                    {Math.round(review.scores.ats)}/100
                  </div>
                </div>
              </div>

              {/* Feedback */}
              <div className="mb-8">
                <h3 className="text-2xl font-bold mb-4 text-black">Detailed Analysis</h3>
                <div className="bg-black/5 rounded-xl p-6 border border-black/10">
                  <div className="text-black/90 leading-relaxed whitespace-pre-wrap font-sans text-base">
                    {review.feedback}
                  </div>
                </div>
              </div>

              {/* Email Section */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-3 text-black/80">
                  Email Address for Report
                </label>
                <div className="flex gap-4">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your-email@example.com"
                    className="input-field flex-1 text-lg py-4"
                    disabled={sendingEmail}
                  />
                  <button
                    onClick={handleSendEmail}
                    disabled={sendingEmail || !email.trim()}
                    className="btn-primary whitespace-nowrap text-lg px-8"
                  >
                    {sendingEmail ? 'Sending...' : 'Send Report'}
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setReview(null);
                    setResume(null);
                    setJobTitle('');
                    setJobDescription('');
                  }}
                  className="btn-secondary flex-1 text-lg py-4"
                >
                  Analyze Another Resume
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="btn-secondary text-lg py-4 px-8"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeReview;
