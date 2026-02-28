/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Loader2, AlertCircle, Lightbulb, TrendingDown, Package, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeAsin, AnalysisResult } from './services/analyzer';

function App() {
  const [asin, setAsin] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!asin.trim()) return;
    
    setIsAnalyzing(true);
    setError('');
    setResult(null);
    
    try {
      const res = await analyzeAsin(asin.trim(), setProgressMsg);
      setResult(res);
    } catch (err: any) {
      setError(err.message || '分析过程中出现错误，请重试。');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] font-sans text-slate-900">
      {/* Header */}
      <header className="bg-slate-900 text-white py-4 md:py-6 px-4 md:px-8 shadow-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="bg-orange-500 p-2 rounded-lg">
            <Lightbulb className="w-5 h-5 md:w-6 md:h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold tracking-tight">AmzMicroInnovator</h1>
            <p className="text-[10px] md:text-xs text-slate-400 font-mono mt-0.5 md:mt-1">ASIN REVIEWS -&gt; PRODUCT ITERATION</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10">
        {/* Input Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-8 mb-6 md:mb-8">
          <div className="max-w-2xl mx-auto text-center md:text-left">
            <h2 className="text-xl md:text-2xl font-semibold mb-2">产品微创新分析引擎</h2>
            <p className="text-sm md:text-base text-slate-500 mb-6">
              输入亚马逊 ASIN，我们将通过 AI 检索全网真实评价（模拟抓取 1000+ 差评），并利用深度思考模型提炼痛点，生成可落地的产品迭代建议。
            </p>
            
            <form onSubmit={handleAnalyze} className="flex flex-col md:flex-row gap-3 md:gap-4">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Package className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  value={asin}
                  onChange={(e) => setAsin(e.target.value)}
                  placeholder="输入 Amazon ASIN (例如: B08F7N8Z4J)"
                  className="block w-full pl-11 pr-4 py-3.5 md:py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all outline-none font-mono text-base"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isAnalyzing || !asin.trim()}
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3.5 md:py-3 rounded-xl font-medium flex justify-center items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm text-base"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    分析中...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    开始分析
                  </>
                )}
              </button>
            </form>
            
            <AnimatePresence>
              {isAnalyzing && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 md:mt-6 flex items-center gap-3 text-sm text-orange-600 bg-orange-50 p-4 rounded-lg border border-orange-100 overflow-hidden text-left"
                >
                  <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
                  <span className="font-mono">{progressMsg}</span>
                </motion.div>
              )}
              
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 md:mt-6 flex items-center gap-3 text-sm text-red-600 bg-red-50 p-4 rounded-lg border border-red-100 overflow-hidden text-left"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Results Section */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 md:space-y-8"
            >
              {/* Product Info */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-6 flex flex-col md:flex-row items-start gap-4 md:gap-6">
                <div className="w-16 h-16 md:w-24 md:h-24 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0 border border-slate-200">
                  <Package className="w-8 h-8 md:w-10 md:h-10 text-slate-400" />
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-2">{result.productName}</h3>
                  <p className="text-sm md:text-base text-slate-600 leading-relaxed">{result.productDescription}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                {/* Negative Themes */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4 md:mb-6">
                    <TrendingDown className="w-5 h-5 md:w-6 md:h-6 text-red-500" />
                    <h3 className="text-base md:text-lg font-bold">核心差评痛点提炼</h3>
                  </div>
                  
                  {result.negativeThemes.map((theme, idx) => (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      key={idx}
                      className="bg-white p-4 md:p-5 rounded-xl shadow-sm border border-slate-200 relative overflow-hidden"
                    >
                      <div className={`absolute top-0 left-0 w-1 h-full ${
                        theme.frequency === 'High' || theme.frequency === '高' ? 'bg-red-500' :
                        theme.frequency === 'Medium' || theme.frequency === '中' ? 'bg-orange-400' : 'bg-yellow-400'
                      }`} />
                      <div className="flex justify-between items-start mb-2 pl-2">
                        <h4 className="font-bold text-sm md:text-base text-slate-900 pr-2">{theme.theme}</h4>
                        <span className={`text-[10px] md:text-xs px-2 py-1 rounded-full font-mono whitespace-nowrap ${
                          theme.frequency === 'High' || theme.frequency === '高' ? 'bg-red-100 text-red-700' :
                          theme.frequency === 'Medium' || theme.frequency === '中' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          频率: {theme.frequency}
                        </span>
                      </div>
                      <p className="text-xs md:text-sm text-slate-600 pl-2">{theme.description}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Micro Innovations */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4 md:mb-6">
                    <Lightbulb className="w-5 h-5 md:w-6 md:h-6 text-emerald-500" />
                    <h3 className="text-base md:text-lg font-bold">微创新迭代建议</h3>
                  </div>
                  
                  {result.microInnovations.map((innovation, idx) => (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      key={idx}
                      className="bg-slate-900 text-white p-5 md:p-6 rounded-xl shadow-md relative"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-bold text-base md:text-lg text-emerald-400 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0" />
                          {innovation.title}
                        </h4>
                      </div>
                      <p className="text-slate-300 text-xs md:text-sm mb-4 leading-relaxed">
                        {innovation.description}
                      </p>
                      <div className="flex gap-3 mt-4 pt-4 border-t border-slate-700/50">
                        <div className="flex flex-col flex-1">
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider">Impact (影响)</span>
                          <span className="text-xs md:text-sm font-mono text-slate-300">{innovation.impact}</span>
                        </div>
                        <div className="w-px bg-slate-700/50"></div>
                        <div className="flex flex-col flex-1">
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider">Feasibility (可行性)</span>
                          <span className="text-xs md:text-sm font-mono text-slate-300">{innovation.feasibility}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
