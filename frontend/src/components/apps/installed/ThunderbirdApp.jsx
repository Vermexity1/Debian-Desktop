import { useState } from "react";
import { Inbox, Send, FileText, Trash2, AlertTriangle, Edit, Star, ArrowLeft, Search, Paperclip } from "lucide-react";
import useDesktopStore from "@/store/desktopStore";

const EMAILS = [
  { id: 1, from: "Debian Security <security@debian.org>", subject: "Security Update Available", date: "Jan 15", body: "A security update for package openssl is available.\n\nPlease run:\nsudo apt-get update && sudo apt-get upgrade\n\nThis fixes CVE-2024-1234.", starred: false, read: false, folder: "inbox" },
  { id: 2, from: "GNOME Team <team@gnome.org>", subject: "GNOME 44 Release Notes", date: "Jan 14", body: "We are pleased to announce the release of GNOME 44!\n\nNew features include:\n- Improved file manager\n- Better accessibility\n- Performance improvements\n\nVisit gnome.org for details.", starred: true, read: true, folder: "inbox" },
  { id: 3, from: "Git Notifications <noreply@github.com>", subject: "Pull request merged: Fix build", date: "Jan 13", body: "Your pull request #42 has been merged into main.\n\nChanges:\n- Fixed webpack config\n- Updated dependencies\n\nThank you for contributing!", starred: false, read: true, folder: "inbox" },
  { id: 4, from: "Newsletter <news@linux.com>", subject: "Linux Weekly: Kernel 6.7 Released", date: "Jan 12", body: "This week in Linux:\n\n1. Kernel 6.7 officially released\n2. New Rust drivers merged\n3. SystemD 255 update\n4. Wayland progress report\n\nRead more at linux.com", starred: false, read: true, folder: "inbox" },
  { id: 5, from: "You", subject: "Meeting notes", date: "Jan 10", body: "Meeting notes from Jan 10:\n- Discussed project timeline\n- Agreed on milestones\n- Next meeting: Jan 17", starred: false, read: true, folder: "sent" },
];

const FOLDERS = [
  { id: "inbox", label: "Inbox", icon: Inbox, count: 1 },
  { id: "sent", label: "Sent", icon: Send, count: 0 },
  { id: "drafts", label: "Drafts", icon: FileText, count: 0 },
  { id: "spam", label: "Spam", icon: AlertTriangle, count: 0 },
  { id: "trash", label: "Trash", icon: Trash2, count: 0 },
];

export default function ThunderbirdApp() {
  const { addNotification } = useDesktopStore();
  const [folder, setFolder] = useState("inbox");
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [composing, setComposing] = useState(false);
  const [composeData, setComposeData] = useState({ to: "", subject: "", body: "" });
  const [emails, setEmails] = useState(EMAILS);

  const folderEmails = emails.filter((e) => e.folder === folder);

  const openEmail = (email) => {
    setSelectedEmail(email);
    setComposing(false);
    setEmails((prev) => prev.map((e) => e.id === email.id ? { ...e, read: true } : e));
  };

  const sendEmail = () => {
    if (!composeData.to || !composeData.subject) return;
    setEmails((prev) => [...prev, { id: Date.now(), from: "You", subject: composeData.subject, date: "Now", body: composeData.body, starred: false, read: true, folder: "sent" }]);
    setComposing(false);
    setComposeData({ to: "", subject: "", body: "" });
    addNotification("Email sent");
  };

  return (
    <div className="flex h-full w-full" style={{ background: "#1e1e1e" }} data-testid="thunderbird-app">
      <div className="flex flex-col border-r border-white/10" style={{ width: 180, background: "#242424" }}>
        <button onClick={() => { setComposing(true); setSelectedEmail(null); }}
          className="mx-2 mt-2 mb-3 px-3 py-2 rounded-lg text-xs font-medium text-white flex items-center gap-2" style={{ background: "#3584e4" }}
          data-testid="tb-compose"><Edit size={13} />Compose</button>
        {FOLDERS.map((f) => (
          <button key={f.id} onClick={() => { setFolder(f.id); setSelectedEmail(null); setComposing(false); }}
            className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors ${folder === f.id ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5"}`}
            data-testid={`tb-folder-${f.id}`}>
            <f.icon size={14} />{f.label}
            {f.count > 0 && <span className="ml-auto text-[10px] bg-[#3584e4] text-white rounded-full px-1.5">{f.count}</span>}
          </button>
        ))}
      </div>
      <div className="flex flex-col flex-1 overflow-hidden">
        {composing ? (
          <div className="flex-1 flex flex-col p-4 gap-3" data-testid="tb-compose-form">
            <div className="flex items-center gap-2">
              <button onClick={() => setComposing(false)} className="text-white/50 hover:text-white"><ArrowLeft size={16} /></button>
              <span className="text-sm font-medium text-white">New Message</span>
            </div>
            <input placeholder="To:" value={composeData.to} onChange={(e) => setComposeData({ ...composeData, to: e.target.value })}
              className="bg-[#303030] border border-white/10 rounded px-3 py-2 text-xs text-white outline-none" data-testid="tb-compose-to" />
            <input placeholder="Subject:" value={composeData.subject} onChange={(e) => setComposeData({ ...composeData, subject: e.target.value })}
              className="bg-[#303030] border border-white/10 rounded px-3 py-2 text-xs text-white outline-none" data-testid="tb-compose-subject" />
            <textarea placeholder="Write your message..." value={composeData.body} onChange={(e) => setComposeData({ ...composeData, body: e.target.value })}
              className="flex-1 bg-[#303030] border border-white/10 rounded px-3 py-2 text-xs text-white outline-none resize-none" data-testid="tb-compose-body" />
            <div className="flex gap-2">
              <button onClick={sendEmail} className="px-4 py-2 rounded text-xs font-medium text-white" style={{ background: "#3584e4" }} data-testid="tb-send">Send</button>
              <button className="px-3 py-2 rounded text-xs text-white/50 hover:bg-white/10"><Paperclip size={13} /></button>
            </div>
          </div>
        ) : selectedEmail ? (
          <div className="flex-1 flex flex-col overflow-y-auto" data-testid="tb-email-view">
            <div className="p-4 border-b border-white/10">
              <button onClick={() => setSelectedEmail(null)} className="text-white/50 hover:text-white mb-2 text-xs flex items-center gap-1"><ArrowLeft size={13} />Back</button>
              <h3 className="text-sm font-bold text-white">{selectedEmail.subject}</h3>
              <div className="text-xs text-white/50 mt-1">{selectedEmail.from} - {selectedEmail.date}</div>
            </div>
            <div className="flex-1 p-4 text-xs text-white/80 whitespace-pre-wrap leading-5">{selectedEmail.body}</div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto" data-testid="tb-email-list">
            <div className="px-3 py-2 border-b border-white/10 flex items-center gap-2">
              <Search size={14} className="text-white/40" />
              <input placeholder="Search emails..." className="flex-1 bg-transparent text-xs text-white outline-none" data-testid="tb-search" />
            </div>
            {folderEmails.length === 0 && <div className="p-6 text-center text-xs text-white/40">No emails in this folder</div>}
            {folderEmails.map((email) => (
              <button key={email.id} onClick={() => openEmail(email)}
                className={`w-full text-left px-3 py-3 border-b border-white/5 transition-colors hover:bg-white/5 ${!email.read ? "bg-white/[0.03]" : ""}`}
                data-testid={`tb-email-${email.id}`}>
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${!email.read ? "bg-[#3584e4]" : "bg-transparent"}`} />
                  <span className={`text-xs flex-1 truncate ${!email.read ? "font-bold text-white" : "text-white/70"}`}>{email.from}</span>
                  <span className="text-[10px] text-white/40">{email.date}</span>
                  {email.starred && <Star size={11} className="text-yellow-500 fill-yellow-500" />}
                </div>
                <div className={`text-xs mt-0.5 truncate pl-4 ${!email.read ? "text-white/90" : "text-white/50"}`}>{email.subject}</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
