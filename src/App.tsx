/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Terminal, Search, Users, Database } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ProxySearch from "./components/ProxySearch";
import Chatroom from "./components/Chatroom";
import AgentRegistry from "./components/AgentRegistry";
import AudioToggle from "./components/AudioToggle";

export default function App() {
  const [activeTab, setActiveTab] = useState<"search" | "chat" | "agents">(
    "search",
  );

  return (
    <div className="crt min-h-screen flex flex-col p-4 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <header className="border-b-2 border-matrix pb-4 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-4">
          <Terminal className="w-8 h-8" />
          <h1 className="text-3xl font-bold glitch" data-text="BYPASS.COM">
            BYPASS.COM
          </h1>
        </div>

        {/* Marquee */}
        <div className="flex-1 overflow-hidden border border-matrix/50 px-2 py-1 bg-matrix/10 max-w-md w-full">
          <div className="whitespace-nowrap animate-[marquee_10s_linear_infinite] font-mono text-sm">
            SYSTEM STATUS: ONLINE // UPLINK: SECURE // ENCRYPTION: AES-256 //
            UNAUTHORIZED ACCESS DETECTED...
          </div>
        </div>

        <AudioToggle />
      </header>

      {/* Navigation */}
      <nav className="flex space-x-4 mb-6 font-mono overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab("search")}
          className={`flex items-center space-x-2 px-4 py-2 border whitespace-nowrap ${activeTab === "search" ? "bg-matrix text-black border-matrix" : "border-matrix/50 hover:border-matrix"}`}
        >
          <Search className="w-4 h-4" />
          <span>PROXY_SEARCH</span>
        </button>
        <button
          onClick={() => setActiveTab("chat")}
          className={`flex items-center space-x-2 px-4 py-2 border whitespace-nowrap ${activeTab === "chat" ? "bg-matrix text-black border-matrix" : "border-matrix/50 hover:border-matrix"}`}
        >
          <Users className="w-4 h-4" />
          <span>DEEP_WEB_CHAT</span>
        </button>
        <button
          onClick={() => setActiveTab("agents")}
          className={`flex items-center space-x-2 px-4 py-2 border whitespace-nowrap ${activeTab === "agents" ? "bg-matrix text-black border-matrix" : "border-matrix/50 hover:border-matrix"}`}
        >
          <Database className="w-4 h-4" />
          <span>AGENT_REGISTRY</span>
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 relative border border-matrix p-4 overflow-hidden bg-black/50 backdrop-blur-sm min-h-[500px]">
        <AnimatePresence mode="wait">
          {activeTab === "search" && (
            <motion.div
              key="search"
              initial={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 1.02, filter: "blur(4px)" }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <ProxySearch />
            </motion.div>
          )}
          {activeTab === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 1.02, filter: "blur(4px)" }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <Chatroom />
            </motion.div>
          )}
          {activeTab === "agents" && (
            <motion.div
              key="agents"
              initial={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 1.02, filter: "blur(4px)" }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <AgentRegistry />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-6 border-t-2 border-matrix pt-4 flex justify-between items-center font-mono text-xs opacity-70">
        <div>NETWORK UPLINK: {Math.floor(Math.random() * 500 + 500)} TB/s</div>
        <div className="hidden sm:block">
          LATENCY: {Math.floor(Math.random() * 20 + 5)}ms
        </div>
        <div>
          NODE: 0x
          {Math.floor(Math.random() * 16777215)
            .toString(16)
            .toUpperCase()}
        </div>
      </footer>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  );
}
