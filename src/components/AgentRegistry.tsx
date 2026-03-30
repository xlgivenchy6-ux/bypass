import React, { useState, useEffect } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
  runTransaction,
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { motion, AnimatePresence } from "motion/react";
import { Folder, CheckCircle, XCircle } from "lucide-react";

export default function AgentRegistry() {
  const [agents, setAgents] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<any>(null);

  useEffect(() => {
    const q = query(collection(db, "agents"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAgents(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const handleValidate = async (agentId: string) => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const validationRef = doc(db, "validations", `${uid}_${agentId}`);
    const agentRef = doc(db, "agents", agentId);

    try {
      await runTransaction(db, async (transaction) => {
        const valDoc = await transaction.get(validationRef);
        if (valDoc.exists()) {
          throw "Already validated!";
        }
        const agentDoc = await transaction.get(agentRef);
        if (!agentDoc.exists()) {
          throw "Agent does not exist!";
        }

        const newValidations = (agentDoc.data().validations || 0) + 1;
        transaction.update(agentRef, { validations: newValidations });
        transaction.set(validationRef, { agentId, userId: uid });
      });
    } catch (e) {
      console.error("Validation failed: ", e);
    }
  };

  return (
    <div className="h-full flex flex-col relative">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold glitch" data-text="AGENT REGISTRY">
          AGENT REGISTRY
        </h2>
        <button
          onClick={() => setShowForm(true)}
          className="border border-matrix px-4 py-2 hover:bg-matrix hover:text-black transition-colors font-bold"
        >
          [ CREATE NEW IDENTITY ]
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pb-20">
        {agents.map((agent) => (
          <motion.div
            key={agent.id}
            whileHover={{ scale: 1.02 }}
            onClick={() => setSelectedAgent(agent)}
            className="border border-matrix/50 p-4 cursor-pointer hover:border-matrix hover:bg-matrix/5 flex flex-col"
          >
            <div className="flex items-center space-x-2 mb-2">
              <Folder className="w-6 h-6" />
              <span className="font-bold text-lg">{agent.codename}</span>
            </div>
            <div className="text-sm opacity-80 mb-2">
              SPEC: {agent.specialty}
            </div>
            <div className="mt-auto flex justify-between items-center text-xs">
              <span
                className={`px-2 py-1 ${agent.status === "Active" ? "bg-matrix/20 text-matrix" : "bg-red-900/50 text-red-500"}`}
              >
                STATUS: {agent.status}
              </span>
              <span>VAL: {agent.validations || 0}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showForm && <AgentForm onClose={() => setShowForm(false)} />}
        {selectedAgent && (
          <AgentDetails
            agent={selectedAgent}
            onClose={() => setSelectedAgent(null)}
            onValidate={() => handleValidate(selectedAgent.id)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function AgentForm({ onClose }: { onClose: () => void }) {
  const [formData, setFormData] = useState({
    codename: "",
    specialty: "",
    bio: "",
    status: "Active",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    try {
      await addDoc(collection(db, "agents"), {
        ...formData,
        validations: 0,
        uid: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
      onClose();
    } catch (err) {
      console.error("Error creating agent:", err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      className="absolute inset-0 bg-black/90 border border-matrix p-6 z-10 flex flex-col"
    >
      <div className="flex justify-between items-center mb-6 border-b border-matrix pb-2">
        <h3 className="text-xl font-bold">UPLOAD NEW IDENTITY TO MAINFRAME</h3>
        <button onClick={onClose} className="text-matrix hover:text-white">
          <XCircle />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex-1 flex flex-col space-y-4 font-mono"
      >
        <div>
          <label className="block mb-1 opacity-70">CODENAME</label>
          <input
            required
            maxLength={50}
            value={formData.codename}
            onChange={(e) =>
              setFormData({ ...formData, codename: e.target.value })
            }
            className="w-full bg-transparent border border-matrix/50 p-2 text-matrix focus:border-matrix outline-none"
          />
        </div>
        <div>
          <label className="block mb-1 opacity-70">SPECIALTY</label>
          <input
            required
            maxLength={100}
            value={formData.specialty}
            onChange={(e) =>
              setFormData({ ...formData, specialty: e.target.value })
            }
            className="w-full bg-transparent border border-matrix/50 p-2 text-matrix focus:border-matrix outline-none"
          />
        </div>
        <div className="flex-1 flex flex-col">
          <label className="block mb-1 opacity-70">BIO</label>
          <textarea
            required
            maxLength={1000}
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className="w-full flex-1 bg-transparent border border-matrix/50 p-2 text-matrix focus:border-matrix outline-none resize-none"
          />
        </div>
        <div>
          <label className="block mb-1 opacity-70">STATUS</label>
          <select
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
            className="w-full bg-black border border-matrix/50 p-2 text-matrix focus:border-matrix outline-none"
          >
            <option>Active</option>
            <option>MIA</option>
            <option>KIA</option>
            <option>Retired</option>
          </select>
        </div>
        <button
          type="submit"
          className="bg-matrix text-black font-bold py-3 hover:bg-white transition-colors"
        >
          [ UPLOAD TO MAINFRAME ]
        </button>
      </form>
    </motion.div>
  );
}

function AgentDetails({
  agent,
  onClose,
  onValidate,
}: {
  agent: any;
  onClose: () => void;
  onValidate: () => void;
}) {
  const [booting, setBooting] = useState(true);
  const [bootText, setBootText] = useState("");

  useEffect(() => {
    const sequence = [
      "INITIALIZING SECURE CONNECTION...",
      "BYPASSING FIREWALL...",
      "DECRYPTING AGENT DOSSIER...",
      "ACCESS GRANTED.",
    ];
    let i = 0;
    const interval = setInterval(() => {
      if (i < sequence.length) {
        setBootText((prev) => prev + "\n" + sequence[i]);
        i++;
      } else {
        clearInterval(interval);
        setTimeout(() => setBooting(false), 500);
      }
    }, 300);
    return () => clearInterval(interval);
  }, []);

  if (booting) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/95 border-2 border-matrix p-8 z-20 flex flex-col justify-center items-center font-mono text-matrix"
      >
        <div className="whitespace-pre-wrap text-center animate-pulse">
          {bootText}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0, filter: "blur(10px)" }}
      animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
      exit={{ scale: 0.95, opacity: 0, filter: "blur(10px)" }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 bg-black/95 border-2 border-matrix p-8 z-20 flex flex-col"
    >
      <div className="flex justify-between items-start mb-6 border-b border-matrix pb-4">
        <div>
          <h2 className="text-3xl font-bold glitch" data-text={agent.codename}>
            {agent.codename}
          </h2>
          <div className="text-matrix-dark mt-1 font-mono">ID: {agent.id}</div>
        </div>
        <button onClick={onClose} className="text-matrix hover:text-white">
          <XCircle className="w-8 h-8" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 font-mono text-lg">
        <div>
          <span className="opacity-50 block text-sm">SPECIALTY</span>
          <span className="font-bold">{agent.specialty}</span>
        </div>
        <div>
          <span className="opacity-50 block text-sm">STATUS</span>
          <span
            className={`font-bold ${agent.status === "Active" ? "text-matrix" : "text-red-500"}`}
          >
            {agent.status}
          </span>
        </div>
        <div>
          <span className="opacity-50 block text-sm">BIOGRAPHY</span>
          <p className="whitespace-pre-wrap leading-relaxed">{agent.bio}</p>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-matrix flex justify-between items-center">
        <div className="font-mono">
          VALIDATIONS:{" "}
          <span className="font-bold text-xl">{agent.validations || 0}</span>
        </div>
        <button
          onClick={onValidate}
          className="flex items-center space-x-2 border border-matrix px-6 py-3 hover:bg-matrix hover:text-black transition-colors font-bold"
        >
          <CheckCircle className="w-5 h-5" />
          <span>[ VALIDATE AGENT ]</span>
        </button>
      </div>
    </motion.div>
  );
}
