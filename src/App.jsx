import { useState } from 'react';
import { Terminal, Cpu, AlertCircle, Info } from 'lucide-react';
import { getProjectOverview, INFERENCE_MODEL } from './services/huggingFaceService';
import TokenVault from './components/TokenVault';
import Markdown from "react-markdown";

import './App.css';
import { getReadmeContent } from './services/githubService';

const summarizedRepos = new Map();
let stepId = 0;

export default function App() {
  const [packagePath, setPackagePath] = useState('');
  const [token, setToken] = useState('');
  const [steps, setSteps] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  const handleTokenChange = (val) => {
    setToken(val);
  };

  const addStep = (type, content, icon, loadingStep = false) => {
    const id = ++stepId;
    setSteps(prev => {
      const finalizedPrev = prev.map(s => ({ ...s, isLoading: false }));
      return [...finalizedPrev, { id, type, content, icon, isLoading: loadingStep }];
    });
  };

  const runAgenticWorkflow = async () => {

    // Guard clauses
    if (!token) {
      setSteps([{ id: ++stepId, type: 'error', content: 'Please enter a Hugging Face token.', icon: <AlertCircle size={18} />, isLoading: false }]);
      return;
    }
    if (!packagePath) {
      setSteps([{ id: ++stepId, type: 'error', content: 'Please enter a GitHub repository package path.', icon: <AlertCircle size={18} />, isLoading: false }]);
      return;
    }

    // Initial UI State
    setIsRunning(true);
    setSteps([]);

    try {
      let repoOverview;
      if (summarizedRepos.has(packagePath)) {
        addStep('thought', 'Repository already scanned - using cached response', <Info size={18} />);
        repoOverview = summarizedRepos.get(packagePath);
      } else {
        addStep('thought', 'Scanning repository architecture...', <Cpu size={18} />, true);
        // The readme fetch
        const extractedReadme = await getReadmeContent(packagePath);
        // The inference api call
        repoOverview = await getProjectOverview(token, extractedReadme);
        summarizedRepos.set(packagePath, repoOverview);
        // Update steps with the result
      }
      addStep('answer', repoOverview, <Terminal size={18} />);

    } catch (error) {
      addStep('error', error.message, <AlertCircle size={18} />);
    } finally {
      // Reset loading state
      setIsRunning(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8">
      <div className="max-w-3xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
            Agentic Github Summarizer
          </h1>
          <p className="text-slate-400 text-lg">Get summarised github repository package overview</p>
        </header>

        <TokenVault token={token} onTokenChange={handleTokenChange} />

        {/* Main Input */}
        <div className="flex gap-3 mb-5">

          <div className="flex-1 flex rounded-xl overflow-hidden border-2 border-slate-700">
            <span className="bg-slate-700 px-4 flex items-center text-slate-400 text-sm">
              https://github.com/
            </span>
            <input
              className="flex-1 bg-slate-800 px-4 py-4 text-xl outline-none"
              value={packagePath}
              onChange={e => setPackagePath(e.target.value)}
              placeholder="owner/repo"
            />
          </div>

          <button
            onClick={runAgenticWorkflow}
            className={`bg-blue-600 px-8 rounded-xl font-bold ${(isRunning || !packagePath) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            disabled={isRunning || !packagePath}
          >
            {isRunning ? '...' : 'Run'}
          </button>
        </div>

        {/* Example Pills */}
        <div className="flex items-center gap-3 flex-wrap px-2 mb-6">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Try these:
          </span>
          {[
            { label: 'zustand', packagePath: 'pmndrs/zustand' },
            { label: 'ngrx', packagePath: 'ngrx/store' },
            { label: 'shadcn UI', packagePath: 'shadcn-ui/ui' }
          ].map((ex) => (
            <button
              key={ex.label}
              onClick={() => setPackagePath(ex.packagePath)}
              className="text-xs bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 px-3 py-1.5 rounded-full transition-all cursor-pointer"
            >
              {ex.label}
            </button>
          ))}
        </div>
        <p className="text-s text-amber-500/70 px-2 mb-4 flex items-center gap-1">
          <span>This is LLM generated output using the {INFERENCE_MODEL} model, which is rendered in markdown format. <strong>Be cautious of any links in the output as they may be malicious.</strong></span>
        </p>
        <div className="space-y-4">

          {/* --- STEPS --- */}
          {steps.map((step) => (
            <div key={step.id} className={`border-l-4 p-4 ${step.type === 'thought' ? 'border-amber-500 bg-slate-800/50' : step.type === 'error' ? 'border-red-500 bg-red-900/20' : 'border-emerald-500 bg-slate-800'}`}>
              <div className="flex items-center gap-2 mb-1 text-xs uppercase tracking-widest text-slate-500">
                {step.icon} <span>{step.type}</span>
              </div>
              <div className={`${step.isLoading ? "is-loading" : ""} overflow-x-auto break-words`}>
                {console.log(step.type)}
                  {console.log(step.content)}
<Markdown>{step.content}</Markdown>
                {/* {step.type === 'answer' ? <Markdown>{step.content}</Markdown> : step.content} */}
              </div>
            </div>
          ))}

          {/* Empty State */}
          {steps.length === 0 && !isRunning && (
            <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-3xl">
              <p className="text-slate-600 font-medium">Ready for orchestration. Enter a package path to begin.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}