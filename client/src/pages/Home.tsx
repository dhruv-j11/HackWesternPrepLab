import { useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';

const Home = () => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (statsRef.current) {
      observer.observe(statsRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-black/5 to-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-24">
          <div className="text-center mb-20 animate-fade-in">
            <div className="inline-block mb-6">
              <span className="text-sm font-semibold text-black/60 bg-black/5 px-4 py-2 rounded-full border border-black/10">
                AI-Powered Interview Practice
              </span>
            </div>
            <h1 className="text-7xl md:text-8xl font-bold mb-8 gradient-text leading-tight">
              PrepLab
            </h1>
            <p className="text-3xl md:text-4xl text-black/80 mb-6 font-light">
              Interview practice that actually works
            </p>
            <p className="text-xl text-black/60 max-w-3xl mx-auto mb-12 leading-relaxed">
              Master your interview skills with real-time AI feedback, comprehensive biometric analysis, and personalized coaching tailored to your role
            </p>
            <div className="flex gap-4 justify-center mb-16">
              <button
                onClick={() => navigate('/interview/new')}
                className="btn-primary text-lg px-10 py-5 text-lg font-semibold transform hover:scale-105 transition-all duration-300"
              >
                Try Demo
              </button>
              <button
                onClick={() => navigate('/resume-review')}
                className="btn-secondary text-lg px-10 py-5 text-lg font-semibold transform hover:scale-105 transition-all duration-300"
              >
                Review Resume
              </button>
            </div>
          </div>

          {/* Demo Section */}
          <div className="max-w-6xl mx-auto mb-24 animate-scale-in">
            <div className="card overflow-hidden p-2 border-2 border-black/20 shadow-2xl">
              <div className="relative bg-gradient-to-br from-black/5 to-black/10 rounded-xl overflow-hidden aspect-video flex items-center justify-center border border-black/10">
                <div className="text-center p-12">
                  <div className="w-24 h-24 mx-auto mb-6 bg-black/10 rounded-full flex items-center justify-center animate-float">
                    <svg className="w-12 h-12 text-black/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-black mb-3">Watch PrepLab in Action</h3>
                  <p className="text-black/60 mb-6 max-w-md mx-auto">
                    See how PrepLab helps candidates prepare for interviews with AI-powered questions and real-time feedback
                  </p>
                  <button 
                    onClick={() => navigate('/interview/new')}
                    className="btn-primary"
                  >
                    Start Your First Interview
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-24 animate-slide-in">
            <div className="card text-center transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
              <div className="w-16 h-16 mx-auto mb-6 bg-black/10 rounded-2xl flex items-center justify-center">
                <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-black">AI Interviewer</h3>
              <p className="text-black/70 leading-relaxed">
                Practice with an intelligent AI interviewer that adapts to your role, experience level, and industry standards
              </p>
            </div>
            <div className="card text-center transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
              <div className="w-16 h-16 mx-auto mb-6 bg-black/10 rounded-2xl flex items-center justify-center">
                <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-black">Real-Time Metrics</h3>
              <p className="text-black/70 leading-relaxed">
                Track your performance with live biometrics including eye contact, posture analysis, lighting, and speech patterns
              </p>
            </div>
            <div className="card text-center transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
              <div className="w-16 h-16 mx-auto mb-6 bg-black/10 rounded-2xl flex items-center justify-center">
                <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-black">Detailed Reports</h3>
              <p className="text-black/70 leading-relaxed">
                Get comprehensive feedback with actionable insights and improvement suggestions after each practice session
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-black/10 py-24 bg-gradient-to-b from-white to-black/5">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-6 gradient-text">
              How It Works
            </h2>
            <p className="text-xl text-black/60 max-w-2xl mx-auto">
              Get interview-ready in four simple steps
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8 max-w-6xl mx-auto">
            <div className="text-center transform hover:scale-105 transition-all duration-300">
              <div className="w-20 h-20 rounded-2xl bg-black/10 border-2 border-black/20 flex items-center justify-center text-black font-bold text-3xl mx-auto mb-6 animate-float">
                1
              </div>
              <h3 className="text-xl font-bold mb-3 text-black">Upload Resume</h3>
              <p className="text-black/60 leading-relaxed">Upload your resume and paste the job description for the role you're targeting</p>
            </div>
            <div className="text-center transform hover:scale-105 transition-all duration-300">
              <div className="w-20 h-20 rounded-2xl bg-black/10 border-2 border-black/20 flex items-center justify-center text-black font-bold text-3xl mx-auto mb-6 animate-float" style={{ animationDelay: '0.2s' as const }}>
                2
              </div>
              <h3 className="text-xl font-bold mb-3 text-black">AI Questions</h3>
              <p className="text-black/60 leading-relaxed">Get personalized, role-specific questions generated by our AI based on your experience</p>
            </div>
            <div className="text-center transform hover:scale-105 transition-all duration-300">
              <div className="w-20 h-20 rounded-2xl bg-black/10 border-2 border-black/20 flex items-center justify-center text-black font-bold text-3xl mx-auto mb-6 animate-float" style={{ animationDelay: '0.4s' as const }}>
                3
              </div>
              <h3 className="text-xl font-bold mb-3 text-black">Practice</h3>
              <p className="text-black/60 leading-relaxed">Record your answers with real-time feedback on your delivery, body language, and content</p>
            </div>
            <div className="text-center transform hover:scale-105 transition-all duration-300">
              <div className="w-20 h-20 rounded-2xl bg-black/10 border-2 border-black/20 flex items-center justify-center text-black font-bold text-3xl mx-auto mb-6 animate-float" style={{ animationDelay: '0.6s' as const }}>
                4
              </div>
              <h3 className="text-xl font-bold mb-3 text-black">Get Report</h3>
              <p className="text-black/60 leading-relaxed">Receive detailed analysis with specific improvement suggestions and performance metrics</p>
            </div>
          </div>
        </div>
      </section>

      {/* Technology Partners */}
      <section className="border-t border-black/10 py-24 bg-gradient-to-b from-white to-black/5">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 gradient-text">
              Powered by Industry-Leading Technology
            </h2>
            <p className="text-xl text-black/60 max-w-2xl mx-auto">
              PrepLab leverages cutting-edge AI and biometric analysis platforms to deliver the most comprehensive interview preparation experience
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {/* Gemini */}
            <div className="card text-center transform hover:scale-105 transition-all duration-300 hover:shadow-xl">
              <div className="w-24 h-24 mx-auto mb-4 bg-white rounded-xl flex items-center justify-center border border-black/10 shadow-lg">
                <img 
                  src="/logos/gemini-logo.png" 
                  alt="Google Gemini" 
                  className="w-20 h-20 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="text-3xl font-bold text-black">🤖</div>';
                  }}
                />
              </div>
              <h3 className="text-xl font-bold mb-2 text-black">Google Gemini</h3>
              <p className="text-sm text-black/70 leading-relaxed">
                Advanced AI for question generation and interview analysis
              </p>
            </div>

            {/* Presage */}
            <div className="card text-center transform hover:scale-105 transition-all duration-300 hover:shadow-xl">
              <div className="w-24 h-24 mx-auto mb-4 bg-white rounded-xl flex items-center justify-center border border-black/10 shadow-lg">
                <img 
                  src="/logos/presage-logo.png" 
                  alt="Presage" 
                  className="w-20 h-20 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="text-3xl font-bold text-black">💓</div>';
                  }}
                />
              </div>
              <h3 className="text-xl font-bold mb-2 text-black">Presage</h3>
              <p className="text-sm text-black/70 leading-relaxed">
                Real-time heart rate and breathing rate analysis from video
              </p>
            </div>

            {/* SendGrid */}
            <div className="card text-center transform hover:scale-105 transition-all duration-300 hover:shadow-xl">
              <div className="w-24 h-24 mx-auto mb-4 bg-white rounded-xl flex items-center justify-center border border-black/10 shadow-lg">
                <img 
                  src="/logos/sendgrid-logo.png" 
                  alt="SendGrid" 
                  className="w-20 h-20 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="text-3xl font-bold text-black">📧</div>';
                  }}
                />
              </div>
              <h3 className="text-xl font-bold mb-2 text-black">SendGrid</h3>
              <p className="text-sm text-black/70 leading-relaxed">
                Reliable email delivery for reports and session summaries
              </p>
            </div>

            {/* ElevenLabs */}
            <div className="card text-center transform hover:scale-105 transition-all duration-300 hover:shadow-xl">
              <div className="w-24 h-24 mx-auto mb-4 bg-white rounded-xl flex items-center justify-center border border-black/10 shadow-lg">
                <img 
                  src="/logos/elevenlabs-logo.png" 
                  alt="ElevenLabs" 
                  className="w-20 h-20 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="text-3xl font-bold text-black">🎙️</div>';
                  }}
                />
              </div>
              <h3 className="text-xl font-bold mb-2 text-black">ElevenLabs</h3>
              <p className="text-sm text-black/70 leading-relaxed">
                Natural voice synthesis for question narration and guidance
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="border-t border-black/10 py-20 bg-black/5">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10" ref={statsRef}>
          <div className={`grid md:grid-cols-4 gap-8 max-w-5xl mx-auto transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="text-center">
              <div className="text-5xl font-bold text-black mb-3">50+</div>
              <div className="text-black/60 font-medium">Practice Interviews</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-black mb-3">76%</div>
              <div className="text-black/60 font-medium">Success Rate</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-black mb-3">4.8/5</div>
              <div className="text-black/60 font-medium">User Rating</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-black mb-3">8+</div>
              <div className="text-black/60 font-medium">Companies Interested</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Try Interview Demo */}
      <section className="border-t border-black/10 py-24 bg-black text-white">
        <div className="max-w-4xl mx-auto px-6 sm:px-8 lg:px-10 text-center">
          <h2 className="text-5xl font-bold mb-6 text-white">
            Ready to Ace Your Next Interview?
          </h2>
          <p className="text-xl text-white/80 mb-10 leading-relaxed">
            Join thousands of candidates who've improved their interview skills with PrepLab
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate('/interview/new')}
              className="bg-white text-black hover:bg-white/90 font-semibold py-4 px-10 rounded-xl text-lg transform hover:scale-105 transition-all duration-300 shadow-lg"
            >
              Start Practicing Now
            </button>
            <button
              onClick={() => navigate('/resume-review')}
              className="bg-white/10 text-white hover:bg-white/20 font-semibold py-4 px-10 rounded-xl text-lg border border-white/20 transform hover:scale-105 transition-all duration-300"
            >
              Review Your Resume
            </button>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="border-t border-black/10 py-24">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-6 gradient-text">
              Pricing for Businesses
            </h2>
            <p className="text-xl text-black/60 max-w-2xl mx-auto">
              Flexible plans designed to scale with your hiring needs
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Starter Plan */}
            <div className="card text-center border-black/10 transform hover:scale-105 transition-all duration-300">
              <h3 className="text-2xl font-bold mb-4 text-black">Personal</h3>
              <div className="mb-8">
                <span className="text-5xl font-bold gradient-text">$19</span>
                <span className="text-black/60 text-xl">/month</span>
              </div>
              <ul className="space-y-4 text-left mb-10">
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>Up to 50 interviews/month</span>
                </li>
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>Basic analytics dashboard</span>
                </li>
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>Email support</span>
                </li>
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>Standard reports</span>
                </li>
              </ul>
              <button className="btn-secondary w-full text-lg py-4">Get Started</button>
            </div>

            {/* Professional Plan */}
            <div className="card text-center border-black/20 pink-glow scale-105 relative transform hover:scale-110 transition-all duration-300">
              <div className="absolute top-4 right-4 bg-black text-white text-xs px-4 py-2 rounded-full font-semibold">
                Popular
              </div>
              <h3 className="text-2xl font-bold mb-4 text-black">Professional</h3>
              <div className="mb-8">
                <span className="text-5xl font-bold gradient-text">$49</span>
                <span className="text-black/60 text-xl">/month</span>
              </div>
              <ul className="space-y-4 text-left mb-10">
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>Unlimited interviews</span>
                </li>
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>Advanced analytics & reports</span>
                </li>
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>Team management tools</span>
                </li>
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>Priority support</span>
                </li>
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>Custom integrations</span>
                </li>
              </ul>
              <button className="btn-primary w-full text-lg py-4">Get Started</button>
            </div>

            {/* Enterprise Plan */}
            <div className="card text-center border-black/10 transform hover:scale-105 transition-all duration-300">
              <h3 className="text-2xl font-bold mb-4 text-black">Enterprise</h3>
              <div className="mb-8">
                <span className="text-5xl font-bold gradient-text">Custom</span>
              </div>
              <ul className="space-y-4 text-left mb-10">
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>Custom integrations</span>
                </li>
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>Dedicated account manager</span>
                </li>
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>White-label options</span>
                </li>
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>Custom feature development</span>
                </li>
                <li className="text-black/70 flex items-start gap-3">
                  <span className="text-black mt-1">•</span>
                  <span>SLA guarantees</span>
                </li>
              </ul>
              <button className="btn-secondary w-full text-lg py-4">Contact Sales</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
