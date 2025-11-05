import { useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { Headphones, MessageCircle, Phone, Mail, Search, FileText } from 'lucide-react';

export default function Support() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const faqCategories = [
    { id: 'account', name: 'Account & Security', count: 12 },
    { id: 'trading', name: 'Trading & Orders', count: 18 },
    { id: 'portfolio', name: 'Portfolio Management', count: 15 },
    { id: 'payments', name: 'Deposits & Withdrawals', count: 9 },
    { id: 'technical', name: 'Technical Issues', count: 7 }
  ];

  const faqs = [
    {
      category: 'account',
      question: 'How do I enable two-factor authentication?',
      answer: 'Go to Settings > Security and toggle on Two-Factor Authentication. Follow the setup process to link your authenticator app.'
    },
    {
      category: 'trading',
      question: 'What are the trading hours for different markets?',
      answer: 'Stock markets: 9:30 AM - 4:00 PM ET. Forex: 24/5. Crypto: 24/7. Extended hours trading is available for eligible securities.'
    },
    {
      category: 'portfolio',
      question: 'How is my portfolio performance calculated?',
      answer: 'Portfolio performance is calculated based on time-weighted returns, including dividends and fees, compared to your benchmark.'
    },
    {
      category: 'payments',
      question: 'How long do deposits take to process?',
      answer: 'Bank transfers: 1-3 business days. Wire transfers: Same day. Credit/debit cards: Instant. Crypto deposits: Network dependent.'
    },
    {
      category: 'technical',
      question: 'Why am I seeing login issues?',
      answer: 'Clear your browser cache, disable VPN if active, or try incognito mode. Contact support if issues persist.'
    }
  ];

  const filteredFaqs = faqs.filter(faq => 
    (selectedCategory === '' || faq.category === selectedCategory) &&
    (searchTerm === '' || faq.question.toLowerCase().includes(searchTerm.toLowerCase()) || 
     faq.answer.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const contactOptions = [
    {
      icon: MessageCircle,
      title: 'Live Chat',
      description: 'Get instant help from our support team',
      availability: 'Available 24/7',
      color: 'text-blue-400'
    },
    {
      icon: Phone,
      title: 'Phone Support',
      description: 'Speak directly with a support specialist',
      availability: 'Mon-Fri 8AM-8PM ET',
      color: 'text-green-400'
    },
    {
      icon: Mail,
      title: 'Email Support',
      description: 'Send us a detailed message',
      availability: 'Response within 24 hours',
      color: 'text-purple-400'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      
      <div className="flex gap-6 p-6">
        <Sidebar />
        
        <main className="flex-1 space-y-6">
          {/* Support Header */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <Headphones className="w-6 h-6 text-blue-400" />
              <h1 className="text-2xl font-bold text-white">Support Center</h1>
            </div>
            <p className="text-slate-300">
              We're here to help! Find answers to common questions or contact our support team.
            </p>
          </div>

          {/* Contact Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {contactOptions.map((option, index) => {
              const Icon = option.icon;
              return (
                <div key={index} className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all cursor-pointer">
                  <div className="text-center">
                    <Icon className={`w-8 h-8 ${option.color} mx-auto mb-4`} />
                    <h3 className="text-lg font-semibold text-white mb-2">{option.title}</h3>
                    <p className="text-slate-300 text-sm mb-3">{option.description}</p>
                    <p className="text-slate-400 text-xs">{option.availability}</p>
                    <button className={`mt-4 bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-lg text-sm transition-colors`}>
                      Contact Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* FAQ Section */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <h2 className="text-xl font-bold text-white mb-6">Frequently Asked Questions</h2>
            
            {/* Search and Filter */}
            <div className="mb-6 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  id="faq-search"
                  type="text"
                  placeholder="Search FAQs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  aria-label="Search frequently asked questions"
                />
              </div>
              
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCategory('')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedCategory === ''
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  All Categories
                </button>
                {faqCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      selectedCategory === category.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {category.name} ({category.count})
                  </button>
                ))}
              </div>
            </div>

            {/* FAQ List */}
            <div className="space-y-4">
              {filteredFaqs.map((faq, index) => (
                <div key={index} className="bg-black/20 rounded-xl p-5 border border-white/5">
                  <h3 className="font-semibold text-white mb-3 flex items-start gap-2">
                    <FileText className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                    {faq.question}
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed ml-7">{faq.answer}</p>
                </div>
              ))}
            </div>

            {filteredFaqs.length === 0 && (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No FAQs Found</h3>
                <p className="text-slate-400">Try adjusting your search terms or browse all categories.</p>
              </div>
            )}
          </div>

          {/* Contact Form */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <h2 className="text-xl font-bold text-white mb-6">Send us a Message</h2>
            
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="support-subject" className="block text-sm font-medium text-slate-300 mb-2">Subject</label>
                  <select id="support-subject" className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors">
                    <option>General Inquiry</option>
                    <option>Technical Support</option>
                    <option>Account Issues</option>
                    <option>Trading Questions</option>
                    <option>Billing & Payments</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="support-priority" className="block text-sm font-medium text-slate-300 mb-2">Priority</label>
                  <select id="support-priority" className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors">
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="support-message" className="block text-sm font-medium text-slate-300 mb-2">Message</label>
                <textarea
                  id="support-message"
                  rows={6}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                  placeholder="Describe your issue or question in detail..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  Send Message
                </button>
                <button
                  type="button"
                  className="bg-white/5 hover:bg-white/10 text-slate-300 px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
