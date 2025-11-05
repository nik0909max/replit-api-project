import { useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import LiveChat from '../components/LiveChat';
import CountryFlag from '../components/CountryFlag';
import { useLanguage } from '../hooks/useLanguage';
import { Mail, Phone, MapPin, Clock, Send, MessageCircle, Globe } from 'lucide-react';

export default function Contact() {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    priority: 'medium',
    country: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    alert('Your message has been sent successfully! We will get back to you within 24 hours.');
    setFormData({
      name: '',
      email: '',
      subject: '',
      message: '',
      priority: 'medium',
      country: ''
    });
    setIsSubmitting(false);
  };

  const contactInfo = [
    {
      icon: Phone,
      title: t('contact.phone'),
      details: ['+41 58 590 1123 (Switzerland)', '+1 646 934 8084 (USA)'],
      availability: 'Monday - Friday, 8AM - 8PM CET',
      color: 'text-green-400',
      countries: ['CH', 'US']
    },
    {
      icon: Mail,
      title: t('contact.email'),
      details: ['support@stability-power-banking.com', 'info@stability-power-banking.com'],
      availability: 'Response within 24 hours',
      color: 'text-blue-400'
    },
    {
      icon: MapPin,
      title: 'Registered Agent',
      details: ['NORTHWEST REGISTERED AGENT, LLC', '401 Ryland St. Ste 200 A, Reno, NV 89502, USA'],
      availability: 'Entity ID: E44391162024-5',
      color: 'text-purple-400',
      countries: ['US']
    }
  ];

  const departments = [
    {
      name: 'General Inquiries',
      email: 'info@stability-power-banking.com',
      description: 'General information, business inquiries, partnership opportunities'
    },
    {
      name: 'Customer Support',
      email: 'support@stability-power-banking.com',
      description: 'Technical support, account assistance, platform issues'
    },
    {
      name: 'Treuhand Services',
      email: 'treuhand@stability-power-banking.com',
      description: 'Trust services, asset management, fiduciary services'
    },
    {
      name: 'Business Entity',
      email: 'admin@stability-power-banking.com',
      description: 'Stability Treuhand LLC - Filing #20244439114, Active Status'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      
      <div className="flex gap-6 p-6">
        <Sidebar />
        
        <main className="flex-1 space-y-6">
          {/* Contact Header */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-6 h-6 text-blue-400" />
              <h1 className="text-2xl font-bold text-white">{t('contact.title')}</h1>
            </div>
            <p className="text-slate-300">
              {t('contact.description')}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Contact Form */}
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <h2 className="text-xl font-bold text-white mb-6">{t('contact.sendMessageTitle')}</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      {t('contact.fullName')} *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Your full name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      {t('auth.email')} *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="your.email@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      {t('contact.subject')} *
                    </label>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Brief description of your inquiry"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      {t('auth.country')}
                    </label>
                    <div className="relative">
                      <select
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Country</option>
                        <option value="US">🇺🇸 United States</option>
                        <option value="DE">🇩🇪 Germany</option>
                        <option value="CH">🇨🇭 Switzerland</option>
                        <option value="AT">🇦🇹 Austria</option>
                        <option value="FR">🇫🇷 France</option>
                        <option value="IT">🇮🇹 Italy</option>
                        <option value="ES">🇪🇸 Spain</option>
                        <option value="GB">🇬🇧 United Kingdom</option>
                        <option value="CA">🇨🇦 Canada</option>
                        <option value="AU">🇦🇺 Australia</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      {t('contact.priority')}
                    </label>
                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={handleInputChange}
                      className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    {t('contact.message')} *
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    rows={6}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Please provide detailed information about your inquiry..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all ${
                    isSubmitting
                      ? 'bg-gray-600 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 transform hover:scale-105'
                  } text-white`}
                >
                  {isSubmitting ? (
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                  {isSubmitting ? t('contact.sending') : t('contact.sendMessage')}
                </button>
              </form>
            </div>

            {/* Contact Information */}
            <div className="space-y-6">
              {/* Contact Methods */}
              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <h2 className="text-xl font-bold text-white mb-6">Get in Touch</h2>
                
                <div className="space-y-6">
                  {contactInfo.map((info, index) => {
                    const Icon = info.icon;
                    return (
                      <div key={index} className="flex items-start gap-4">
                        <div className={`p-3 bg-black/20 rounded-lg ${info.color}`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-white">{info.title}</h3>
                            {info.countries && info.countries.map((country, idx) => (
                              <CountryFlag key={idx} countryCode={country} size="sm" />
                            ))}
                          </div>
                          {info.details.map((detail, idx) => (
                            <p key={idx} className="text-slate-300 text-sm">{detail}</p>
                          ))}
                          <p className="text-slate-400 text-xs mt-1">{info.availability}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Business Hours */}
              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-4">
                  <Clock className="w-5 h-5 text-yellow-400" />
                  <h3 className="text-lg font-semibold text-white">{t('contact.businessHours')}</h3>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Monday - Friday</span>
                    <span className="text-white">8:00 AM - 8:00 PM ET</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Saturday</span>
                    <span className="text-white">9:00 AM - 5:00 PM ET</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Sunday</span>
                    <span className="text-slate-400">Closed</span>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <p className="text-blue-400 text-xs">
                    <strong>{t('contact.emergency')}:</strong> {t('contact.emergencyDesc')}
                  </p>
                  <p className="text-blue-300 text-xs mt-2 font-medium">
                    📞 +1 646 934 8084 (Always Online)
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Department Contacts */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <h2 className="text-xl font-bold text-white mb-6">Department Contacts</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {departments.map((dept, index) => (
                <div key={index} className="bg-black/20 rounded-xl p-5">
                  <h3 className="font-semibold text-white mb-2">{dept.name}</h3>
                  <p className="text-blue-400 text-sm mb-2">{dept.email}</p>
                  <p className="text-slate-400 text-xs">{dept.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Resources */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <h2 className="text-xl font-bold text-white mb-6">Additional Resources</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-black/20 rounded-xl p-5 text-center">
                <MessageCircle className="w-8 h-8 text-green-400 mx-auto mb-3" />
                <h3 className="font-semibold text-white mb-2">{t('contact.liveChat')}</h3>
                <p className="text-slate-400 text-sm mb-4">{t('contact.liveChatDesc')}</p>
                <button 
                  onClick={() => setIsChatOpen(true)}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  {t('contact.startChat')}
                </button>
                <p className="text-green-300 text-xs mt-2">support@stability-power-banking.com</p>
              </div>
              
              <div className="bg-black/20 rounded-xl p-5 text-center">
                <Globe className="w-8 h-8 text-blue-400 mx-auto mb-3" />
                <h3 className="font-semibold text-white mb-2">Knowledge Base</h3>
                <p className="text-slate-400 text-sm mb-4">Self-service help articles and guides</p>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                  Browse Articles
                </button>
              </div>
              
              <div className="bg-black/20 rounded-xl p-5 text-center">
                <Phone className="w-8 h-8 text-purple-400 mx-auto mb-3" />
                <h3 className="font-semibold text-white mb-2">{t('contact.scheduleCall')}</h3>
                <p className="text-slate-400 text-sm mb-4">{t('contact.scheduleCallDesc')}</p>
                <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                  {t('contact.bookNow')}
                </button>
                <p className="text-purple-300 text-xs mt-2">info@stability-power-banking.com</p>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Live Chat Component */}
      <LiveChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
}
