import { motion } from 'framer-motion';
import { Check, Crown, Zap, BookOpen, Trophy, MessageCircle, X } from 'lucide-react';
import { useState } from 'react';

export default function Premium() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const plans = [
    {
      id: 'monthly',
      name: 'Monthly',
      price: 99,
      period: 'month',
      popular: false,
      features: [
        'Ad-free experience',
        'Access to all premium PDFs',
        '2x Grow Coins on quizzes',
        'Priority forum support',
        'HD video quality',
      ],
    },
    {
      id: 'yearly',
      name: 'Yearly',
      price: 499,
      period: 'year',
      popular: true,
      features: [
        'Everything in Monthly',
        'Save ₹689 (54% off)',
        'Exclusive study groups',
        '1-on-1 career counseling',
        'Early access to new courses',
        'Certificate of completion',
      ],
    },
    {
      id: 'lifetime',
      name: 'Lifetime',
      price: 1999,
      period: 'one-time',
      popular: false,
      features: [
        'Everything forever',
        'One-time payment',
        'All future updates',
        'VIP community access',
        'Personal mentor assigned',
        'Resume review service',
      ],
    },
  ];

  const benefits = [
    { icon: BookOpen, title: 'Premium Content', desc: 'Access exclusive study materials and notes' },
    { icon: Trophy, title: 'Double Rewards', desc: 'Earn 2x coins on every quiz you take' },
    { icon: Zap, title: 'Ad-Free Learning', desc: 'Focus on your studies without distractions' },
    { icon: MessageCircle, title: 'Priority Support', desc: 'Get your questions answered faster' },
  ];

  const handleSubscribe = (planId: string) => {
    setSelectedPlan(planId);
  };

  const confirmPayment = () => {
    alert('Payment integration coming soon! Contact support for premium access.');
    setSelectedPlan(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white mb-6">
              <Crown className="w-5 h-5" />
              <span className="font-medium">Premium Membership</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6">
              Unlock Your Full Potential
            </h1>
            <p className="text-lg text-white/90 max-w-2xl mx-auto">
              Get unlimited access to premium content, exclusive features, and personalized support 
              to accelerate your learning journey.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <benefit.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{benefit.title}</h3>
                <p className="text-sm text-gray-500">{benefit.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className="py-16 bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Plan</h2>
            <p className="text-gray-500">Select the plan that works best for you</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`relative bg-white rounded-2xl shadow-lg overflow-hidden ${
                  plan.popular ? 'ring-2 ring-orange-500 scale-105' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-sm font-semibold px-4 py-1 rounded-bl-xl">
                    Most Popular
                  </div>
                )}
                <div className="p-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <div className="flex items-baseline mb-6">
                    <span className="text-4xl font-bold text-gray-900">₹{plan.price}</span>
                    <span className="text-gray-500 ml-2">/{plan.period}</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start space-x-3">
                        <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-600 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => handleSubscribe(plan.id)}
                    className={`w-full py-3 rounded-xl font-semibold transition-all ${
                      plan.popular
                        ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:shadow-lg'
                        : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    }`}
                  >
                    Get Started
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Payment Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-8 max-w-md w-full"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Complete Payment</h2>
              <button onClick={() => setSelectedPlan(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="text-center mb-6">
              <p className="text-gray-500 mb-2">You are subscribing to</p>
              <h3 className="text-xl font-semibold">
                {plans.find(p => p.id === selectedPlan)?.name} Plan
              </h3>
              <p className="text-3xl font-bold text-orange-600 mt-2">
                ₹{plans.find(p => p.id === selectedPlan)?.price}
              </p>
            </div>
            <div className="space-y-3 mb-6">
              <button className="w-full py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800">
                Pay with Card
              </button>
              <button className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">
                Pay with UPI
              </button>
              <button className="w-full py-3 border-2 border-gray-200 rounded-xl font-medium hover:bg-gray-50">
                Other Payment Methods
              </button>
            </div>
            <button
              onClick={confirmPayment}
              className="w-full py-3 bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-xl font-medium"
            >
              Confirm Payment (Demo)
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
