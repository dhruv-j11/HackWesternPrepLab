import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Report = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [interview, setInterview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailAddress, setEmailAddress] = useState('');

  useEffect(() => {
    if (id) {
      fetchInterview();
    }
  }, [id]);

  const fetchInterview = async () => {
    try {
      const response = await axios.get(`/api/interview/${id}`);
      setInterview(response.data);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to fetch report');
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmail = async () => {
    if (!emailAddress.trim()) {
      toast.error('Please enter an email address');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailAddress)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setSendingEmail(true);
    try {
      await axios.post(`/api/report/send/${id}`, { email: emailAddress });
      toast.success(`Report sent to ${emailAddress}!`);
      setEmailAddress(''); // Clear input after sending
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to send email');
    } finally {
      setSendingEmail(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-black text-xl">Loading...</div>
      </div>
    );
  }

  if (!interview || !interview.completedAt) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="card text-center max-w-md">
          <p className="mb-6 text-black/80 text-lg">Interview not completed yet.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-10">
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-4xl font-bold text-black">Interview Report</h2>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-secondary"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="card mb-8">
          <div className="text-center mb-10">
            <h3 className="text-3xl font-bold mb-3 text-black">{interview.jobTitle}</h3>
            <p className="text-black/60">
              Completed on {new Date(interview.completedAt).toLocaleDateString()}
            </p>
          </div>

          <div className="bg-gradient-to-br from-white/20 to-white/90/10 rounded-2xl p-12 text-center mb-10 border border-black/30">
            <p className="text-black/70 mb-4 text-lg font-medium">Your Score</p>
            <div
              className={`text-7xl font-bold ${
                interview.score >= 80
                  ? 'text-black/80'
                  : interview.score >= 60
                  ? 'text-black/70'
                  : 'text-black/60'
              }`}
            >
              {interview.score}/100
            </div>
          </div>

          {interview.feedback && (
            <div className="mb-10">
              <h4 className="text-2xl font-bold mb-4 text-black">Feedback</h4>
              <div className="bg-black/5 rounded-xl p-6 border border-black/10">
                <p className="text-black/90 leading-relaxed text-lg">{interview.feedback}</p>
              </div>
            </div>
          )}

          {interview.detailedReport && (
            <div className="mb-10">
              <h4 className="text-2xl font-bold mb-4 text-black">Detailed Report</h4>
              <div className="bg-black/5 rounded-xl p-8 border border-black/10">
                <div className="text-black/90 leading-relaxed whitespace-pre-wrap text-base">
                  {interview.detailedReport}
                </div>
              </div>
            </div>
          )}

          {/* Email Input */}
          <div className="mb-8">
            <label className="block text-sm font-semibold mb-4 text-black/80">
              Email Address for Report
            </label>
            <div className="flex gap-4">
              <input
                type="email"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                placeholder="your-email@example.com"
                className="input-field flex-1 text-lg py-4"
                disabled={sendingEmail || interview.emailSent}
              />
              <button
                onClick={handleSendEmail}
                disabled={sendingEmail || interview.emailSent || !emailAddress.trim()}
                className="btn-primary whitespace-nowrap text-lg px-8"
              >
                {sendingEmail
                  ? 'Sending...'
                  : interview.emailSent
                  ? 'Sent'
                  : 'Send Report'}
              </button>
            </div>
            {interview.emailSent && (
              <p className="text-sm text-black/80 mt-3 flex items-center gap-2">
                Report has been sent via email
              </p>
            )}
          </div>

          <div className="flex gap-4 pt-4">
            <button
              onClick={() => navigate('/interview/new')}
              className="btn-primary flex-1 text-lg py-4"
            >
              Start New Interview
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
    </div>
  );
};

export default Report;

