import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Droplets, Heart, TrendingDown, Target, LineChart, Zap, Archive } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Landing() {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const features = [
    { icon: Heart, title: 'Smart Wishlist', desc: 'Add products with priority, urgency, and personal notes' },
    { icon: TrendingDown, title: 'Price Tracking', desc: 'We monitor prices so you don\'t have to' },
    { icon: Target, title: 'Target Alerts', desc: 'Get notified the moment prices hit your target' },
    { icon: LineChart, title: 'Price History', desc: 'See how prices have moved over time' },
    { icon: Zap, title: 'Smart Ranking', desc: 'WishDrop Score surfaces what deserves your attention' },
    { icon: Archive, title: 'Archive & Track', desc: 'Never lose track of items you bought or paused' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 pb-16 sm:pb-24 lg:pb-32">
        <nav className="pt-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center text-white">
            <Droplets className="h-8 w-8 mr-2" />
            <span className="text-2xl font-bold">WishDrop</span>
          </div>
          <div className="space-x-4">
            <Link to="/login" className="text-white hover:text-indigo-100 font-medium">Sign In</Link>
          </div>
        </nav>
        <div className="mt-16 mx-auto max-w-7xl px-4 sm:mt-24 sm:px-6 lg:mt-32">
          <div className="text-center text-white">
            <h1 className="text-4xl tracking-tight font-extrabold sm:text-5xl md:text-6xl">
              <span className="block mb-2">WishDrop </span>
              <span className="block text-indigo-200">Save it. Watch it. Buy it when the price drops.</span>
            </h1>
            <p className="mt-3 max-w-md mx-auto text-base text-indigo-100 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
              Your wishlist shouldn't just remember what you want. It should tell you what deserves your attention.
            </p>
            <div className="mt-5 max-w-md mx-auto sm:flex sm:justify-center md:mt-8">
              <div className="rounded-md shadow">
                <Link to="/register" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-indigo-700 bg-white hover:bg-indigo-50 md:py-4 md:text-lg px-10">
                  Get Started Free
                </Link>
              </div>
              <div className="mt-3 rounded-md shadow sm:mt-0 sm:ml-3">
                <Link to="/login" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-500 bg-opacity-60 hover:bg-opacity-70 md:py-4 md:text-lg px-10">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:py-24 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, idx) => (
            <div key={idx} className="pt-6">
              <div className="flow-root bg-white rounded-lg px-6 pb-8 h-full shadow-sm border border-slate-100">
                <div className="-mt-6">
                  <div>
                    <span className="inline-flex items-center justify-center p-3 bg-indigo-500 rounded-md shadow-lg">
                      <feature.icon className="h-6 w-6 text-white" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-8 text-lg font-medium text-slate-900 tracking-tight">{feature.title}</h3>
                  <p className="mt-5 text-base text-slate-500">{feature.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <footer className="bg-white">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 md:flex md:items-center md:justify-between lg:px-8 border-t border-slate-200">
          <div className="flex justify-center md:order-2">
            <p className="text-base text-slate-400">Save it. Watch it. Buy it when the price drops.</p>
          </div>
          <div className="mt-8 md:mt-0 md:order-1">
            <p className="text-center text-base text-slate-400">&copy; 2026 WishDrop. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
