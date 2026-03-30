import React, { useState, useEffect, useRef } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { motion } from "motion/react";

const ADJECTIVES = [
  "Ghost",
  "Root",
  "Cyber",
  "Neon",
  "Void",
  "Null",
  "Zero",
  "Dark",
];
const NOUNS = [
  "User",
  "Hacker",
  "Runner",
  "Phreak",
  "Byte",
  "Node",
  "Protocol",
];

function generateHandle() {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const num = Math.floor(Math.random() * 99);
  return `${adj}_${noun}_${num}`;
}

export default function Chatroom() {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [handle] = useState(generateHandle());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(collection(db, "messages"), orderBy("timestamp", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    });
    return () => unsubscribe();
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !auth.currentUser) return;

    const text = input;
    setInput("");

    try {
      await addDoc(collection(db, "messages"), {
        text,
        handle,
        timestamp: serverTimestamp(),
        uid: auth.currentUser.uid,
      });
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  return (
    <div className="flex flex-col h-full border border-matrix bg-matrix-bg/80">
      <div className="p-2 border-b border-matrix bg-matrix/10 font-bold">
        SECURE COMMLINK ESTABLISHED // IDENTITY: {handle}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-sm">
        {messages.map((msg) => (
          <DecryptingMessage key={msg.id} msg={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} className="p-2 border-t border-matrix flex">
        <span className="mr-2 text-matrix/70">[INPUT MESSAGE]:</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-transparent border-none outline-none text-matrix"
          autoFocus
        />
      </form>
    </div>
  );
}

function DecryptingMessage({ msg }: { msg: any; key?: any }) {
  const [decrypted, setDecrypted] = useState(false);
  const [display, setDisplay] = useState("");

  useEffect(() => {
    const chars = "!<>-_\\/[]{}—=+*^?#________";
    const duration = 500; // 0.5 seconds
    const intervalTime = 30;
    const totalSteps = duration / intervalTime;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      const progress = step / totalSteps;

      setDisplay(
        msg.text
          .split("")
          .map((char: string, index: number) => {
            // Reveal characters based on progress
            if (index < msg.text.length * progress) return char;
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join(""),
      );

      if (step >= totalSteps) {
        clearInterval(interval);
        setDisplay(msg.text);
        setDecrypted(true);
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, [msg.text]);

  const time = msg.timestamp?.toDate
    ? msg.timestamp.toDate().toLocaleTimeString()
    : "...";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex space-x-2"
    >
      <span className="opacity-50">[{time}]</span>
      <span className="font-bold text-matrix-dark">&lt;{msg.handle}&gt;</span>
      <span className={decrypted ? "" : "text-matrix/70"}>{display}</span>
    </motion.div>
  );
}
