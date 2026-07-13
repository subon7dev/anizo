import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, X, Trash2, ArrowRight, Check, Clock } from 'lucide-react';
import { SandboxEmail } from '../types';

interface SandboxMailboxProps {
  isOpen: boolean;
  onClose: () => void;
  onVerifyCodeEntered?: (code: string) => void;
  emails: SandboxEmail[];
  fetchEmails: () => void;
  onClearMailbox: () => void;
}

export default function SandboxMailbox({
  isOpen,
  onClose,
  onVerifyCodeEntered,
  emails,
  fetchEmails,
  onClearMailbox
}: SandboxMailboxProps) {
  const [selectedEmail, setSelectedEmail] = useState<SandboxEmail | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchEmails();
    }
  }, [isOpen]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleUseCode = (code: string) => {
    if (onVerifyCodeEntered) {
      onVerifyCodeEntered(code);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-slate-950/95 border-l border-white/10 z-50 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-900/50">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white text-base">Sandbox Mailbox</h3>
                  <p className="text-[10px] text-gray-400">Developer Verification Logs</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {emails.length > 0 && (
                  <button
                    onClick={onClearMailbox}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-white/5 transition-colors cursor-pointer"
                    title="Clear Mailbox"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Email List or Detail View */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {selectedEmail ? (
                /* DETAIL VIEW */
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <button
                    onClick={() => setSelectedEmail(null)}
                    className="text-xs text-brand-cyan hover:underline flex items-center gap-1 mb-2 cursor-pointer"
                  >
                    ← Back to inbox
                  </button>

                  <div className="glass-panel rounded-xl p-4 space-y-3">
                    <div className="border-b border-white/5 pb-3">
                      <p className="text-[10px] text-gray-400">From: <span className="text-gray-200">Anizo Accounts &lt;noreply@anizo.com&gt;</span></p>
                      <p className="text-[10px] text-gray-400">To: <span className="text-gray-200">{selectedEmail.to}</span></p>
                      <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" /> {selectedEmail.sentAt}
                      </p>
                      <h4 className="font-display font-bold text-white text-base mt-2">{selectedEmail.subject}</h4>
                    </div>

                    <div className="whitespace-pre-line text-xs text-gray-300 leading-relaxed font-mono bg-black/40 p-3 rounded-lg border border-white/5">
                      {selectedEmail.body}
                    </div>

                    {selectedEmail.code && (
                      <div className="flex flex-col items-center justify-center p-4 bg-brand-purple/10 border border-brand-purple/20 rounded-xl space-y-2.5">
                        <span className="text-[10px] text-brand-purple-hover font-semibold tracking-wider uppercase">Verification Code</span>
                        <span className="font-mono text-2xl font-black text-white tracking-widest">{selectedEmail.code}</span>
                        <div className="flex gap-2 w-full">
                          <button
                            onClick={() => handleCopyCode(selectedEmail.code)}
                            className="flex-1 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-semibold cursor-pointer flex items-center justify-center gap-1 transition-all"
                          >
                            {copiedCode === selectedEmail.code ? <Check className="w-3.5 h-3.5 text-green-400" /> : null}
                            {copiedCode === selectedEmail.code ? 'Copied' : 'Copy Code'}
                          </button>
                          {onVerifyCodeEntered && (
                            <button
                              onClick={() => handleUseCode(selectedEmail.code)}
                              className="flex-1 py-1.5 rounded-lg bg-gradient-to-r from-brand-purple to-brand-cyan text-white text-xs font-semibold cursor-pointer flex items-center justify-center gap-1 transition-all hover:brightness-110"
                            >
                              Auto-Verify <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                /* INBOX VIEW */
                <div className="space-y-3">
                  {emails.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center text-gray-600">
                        <Mail className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-400">Inbox is empty</h4>
                        <p className="text-xs text-gray-600 max-w-[200px] mt-1">
                          Create an account or request verification to receive codes in real time.
                        </p>
                      </div>
                    </div>
                  ) : (
                    emails.map((email) => (
                      <div
                        key={email.id}
                        onClick={() => setSelectedEmail(email)}
                        className="glass-panel hover:bg-white/5 rounded-xl p-3 cursor-pointer transition-all border border-white/5 hover:border-white/10 flex flex-col gap-1.5 group relative overflow-hidden"
                      >
                        {/* Gradient corner hover */}
                        <span className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-tr from-transparent to-brand-cyan/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-bl-full" />
                        
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-brand-cyan font-mono truncate max-w-[150px]">
                            To: {email.to}
                          </span>
                          <span className="text-[9px] text-gray-500 font-mono">
                            {email.sentAt}
                          </span>
                        </div>
                        <h4 className="text-xs font-semibold text-gray-100 group-hover:text-white truncate">
                          {email.subject}
                        </h4>
                        <p className="text-[10px] text-gray-400 line-clamp-2">
                          {email.body}
                        </p>
                        
                        {email.code && (
                          <div className="flex items-center justify-between border-t border-white/5 pt-2 mt-1">
                            <span className="text-[10px] text-brand-purple font-semibold font-mono">
                              Code: {email.code}
                            </span>
                            <span className="text-[9px] text-brand-cyan hover:underline flex items-center gap-0.5 font-medium">
                              Open Email <ArrowRight className="w-2.5 h-2.5" />
                            </span>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-white/10 text-center bg-slate-950 text-[10px] text-gray-500 font-mono">
              Anizo Sandbox Network • Port 3000 Ingress
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
