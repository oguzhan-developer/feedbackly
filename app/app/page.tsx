"use client";

import { useState } from "react";

interface AnalysisResult {
  overallScore: {
    clarity: number;
    trust: number;
    ux: number;
    conversion: number;
  };
  biggestProblems: string[];
  actionableChecklist: {
    what: string;
    why: string;
    example: string;
  }[];
  aiRewriteSuggestions: {
    headline: string;
    cta: string;
  };
  busyFounderSummary: string;
}

export default function Home() {
  const [step, setStep] = useState(1);
  const [context, setContext] = useState({
    goal: "",
    audience: "",
    platform: "",
  });
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleContextSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStep(2);
  };

  const handleUrlSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError(null); // Clear previous errors

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...context, url }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Something went wrong');
      }

      const data = await response.json();
      setResult(data);
      setStep(3);
    } catch (error: any) {
      console.error('Failed to analyze website:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-24 bg-gray-50">
      <div className="z-10 w-full max-w-5xl items-center justify-between text-sm lg:flex">
        <div className="w-full">
          <h1 className="text-4xl font-bold text-center text-gray-800">
            AI Website Feedback
          </h1>
          <p className="text-center text-gray-500 mt-2">
            Get instant, actionable feedback on your website's UX, copy, and
            conversion.
          </p>

          {error && (
            <div className="mt-8 text-center bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
              <strong className="font-bold">Error:</strong>
              <span className="block sm:inline"> {error}</span>
            </div>
          )}

          {step === 1 && (
            <form
              onSubmit={handleContextSubmit}
              className="mt-8 flex flex-col items-center"
            >
              <div className="w-full max-w-md">
                <label htmlFor="goal" className="block text-gray-700">What is the main goal of this website?</label>
                <input
                  id="goal"
                  type="text"
                  value={context.goal}
                  onChange={(e) => setContext({ ...context, goal: e.target.value })}
                  className="w-full mt-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="w-full max-w-md mt-4">
                <label htmlFor="audience" className="block text-gray-700">Who is the target audience?</label>
                <input
                  id="audience"
                  type="text"
                  value={context.audience}
                  onChange={(e) => setContext({ ...context, audience: e.target.value })}
                  className="w-full mt-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="w-full max-w-md mt-4">
                <label htmlFor="platform" className="block text-gray-700">Which platform is the website built on?</label>
                <input
                  id="platform"
                  type="text"
                  value={context.platform}
                  onChange={(e) => setContext({ ...context, platform: e.target.value })}
                  className="w-full mt-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <button
                type="submit"
                className="mt-6 px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Next
              </button>
            </form>
          )}

          {step === 2 && (
            <form
              onSubmit={handleUrlSubmit}
              className="mt-8 flex flex-col items-center"
            >
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Enter your website URL"
                className="w-full max-w-md px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <button
                type="submit"
                className="mt-4 px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                disabled={loading}
              >
                {loading ? "Analyzing..." : "Analyze"}
              </button>
            </form>
          )}

          {loading && step !== 3 && (
            <div className="mt-8 text-center">
              <p className="text-gray-500">Analyzing your website...</p>
            </div>
          )}

          {step === 3 && result && (
            <div className="mt-12 w-full max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-md">
              <h2 className="text-2xl font-bold text-gray-800">Analysis Report</h2>

              <div className="mt-6">
                <h3 className="text-xl font-semibold text-gray-700">Overall Score</h3>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <p>Clarity: {result.overallScore.clarity}/10</p>
                  <p>Trust: {result.overallScore.trust}/10</p>
                  <p>UX: {result.overallScore.ux}/10</p>
                  <p>Conversion: {result.overallScore.conversion}/10</p>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-xl font-semibold text-gray-700">Biggest Problems (Top 3)</h3>
                <ul className="list-disc list-inside mt-4 space-y-2">
                  {result.biggestProblems.map((problem, index) => (
                    <li key={index}>{problem}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <h3 className="text-xl font-semibold text-gray-700">Actionable Checklist</h3>
                {result.actionableChecklist.length > 0 ? (
                  <ul className="mt-4 space-y-4">
                    {result.actionableChecklist.map((item, index) => (
                      <li key={index} className="border-l-4 border-blue-500 pl-4">
                        <p className="font-semibold">{item.what}</p>
                        <p className="text-sm text-gray-600">{item.why}</p>
                        <p className="text-sm text-gray-500 italic">Example: {item.example}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-gray-500">No specific actions to recommend at this time.</p>
                )}
              </div>

              <div className="mt-6">
                <h3 className="text-xl font-semibold text-gray-700">AI Rewrite Suggestions</h3>
                <div className="mt-4">
                  <p><span className="font-semibold">Headline:</span> {result.aiRewriteSuggestions.headline}</p>
                  <p><span className="font-semibold">CTA:</span> {result.aiRewriteSuggestions.cta}</p>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-xl font-semibold text-gray-700">Busy Founder Summary</h3>
                <p className="mt-4 text-gray-600">{result.busyFounderSummary}</p>
              </div>

              <div className="text-center mt-8">
                <button
                  onClick={() => {
                    setStep(1);
                    setResult(null);
                    setUrl("");
                    setContext({ goal: "", audience: "", platform: "" });
                  }}
                  className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Start New Analysis
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}