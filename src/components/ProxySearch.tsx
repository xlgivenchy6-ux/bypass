import React, { useState } from "react";
import { Terminal, Globe } from "lucide-react";
import { motion } from "motion/react";

export default function ProxySearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    setIframeUrl(null);
    setResults([]);

    // Check if it's a URL
    if (query.startsWith("http://") || query.startsWith("https://")) {
      setIframeUrl(query);
      setLoading(false);
      return;
    }

    // Otherwise, fetch from Wikipedia API as a proxy for DuckDuckGo
    try {
      const res = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&utf8=&format=json&origin=*`,
      );
      const data = await res.json();
      setResults(data.query.search);
    } catch (err) {
      console.error(err);
      setResults([
        { title: "ERROR", snippet: "CONNECTION REFUSED. PROXY FAILED." },
      ]);
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="border border-matrix p-4 bg-matrix-bg/50">
        <form onSubmit={handleSearch} className="flex items-center space-x-2">
          <Terminal className="w-5 h-5 text-matrix" />
          <span className="text-matrix font-bold">
            {"> root@network: search"}
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-matrix placeholder-matrix/50 font-mono"
            placeholder="_"
            autoFocus
          />
          <button type="submit" className="hidden">
            Search
          </button>
        </form>
      </div>

      <div className="flex-1 border border-matrix p-4 overflow-y-auto relative">
        {loading && (
          <div className="animate-pulse">DECRYPTING DATA PACKETS...</div>
        )}

        {iframeUrl && (
          <iframe
            src={iframeUrl}
            className="w-full h-full border-none bg-white"
            title="Proxy View"
            sandbox="allow-scripts allow-same-origin"
          />
        )}

        {!iframeUrl && results.length > 0 && (
          <div className="space-y-4">
            {results.map((res, idx) => (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                key={idx}
                className="border border-matrix/30 p-3 hover:border-matrix hover:bg-matrix/10 hover:shadow-[0_0_15px_rgba(0,255,65,0.5)] transition-all cursor-pointer group"
              >
                <div className="flex items-center space-x-2 mb-2">
                  <Globe className="w-4 h-4 group-hover:animate-spin" />
                  <h3
                    className="font-bold text-lg"
                    dangerouslySetInnerHTML={{ __html: res.title }}
                  />
                </div>
                <p
                  className="text-sm opacity-80 font-mono"
                  dangerouslySetInnerHTML={{ __html: res.snippet }}
                />
              </motion.div>
            ))}
          </div>
        )}

        {!loading && !iframeUrl && results.length === 0 && (
          <div className="h-full flex items-center justify-center opacity-50">
            AWAITING INPUT...
          </div>
        )}
      </div>
    </div>
  );
}
