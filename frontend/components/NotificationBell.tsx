"use client";
import { useState, useEffect } from "react";
import { Bell, Check, Trash } from "lucide-react";
import { api } from "@/lib/axios";
import { useRole } from "@/lib/useRole";

export default function NotificationBell() {
  const { role } = useRole();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fetchNotifs = async () => {
      if (!role) return;
      try {
        const res = await api.get(`/notifications?role=${role}`);
        setNotifications(res.data);
      } catch (e) {
        console.error("Failed to fetch notifications");
      }
    };

    fetchNotifs();
    // Poll every 1 minute
    const interval = setInterval(fetchNotifs, 60000);
    return () => clearInterval(interval);
  }, [role]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markAsRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white border-2 border-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-[400px] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 p-2">
          <div className="p-3 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white/90 backdrop-blur">
            <h3 className="font-bold text-sm text-slate-800">Notifikasi</h3>
            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-medium">{unreadCount} baru</span>
          </div>
          
          <div className="divide-y divide-slate-50">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">Belum ada notifikasi</div>
            ) : (
              notifications.map(n => (
                <div key={n.id} className={`p-3 transition-colors ${n.is_read ? "opacity-70" : "bg-blue-50/30"} hover:bg-slate-50 flex gap-3 group rounded-xl`}>
                  <div className="flex-1">
                    <p className={`text-xs mb-0.5 ${n.is_read ? "text-slate-600 font-medium" : "text-slate-900 font-bold"}`}>{n.title}</p>
                    <p className="text-[11px] text-slate-500 leading-tight">{n.message}</p>
                    <p className="text-[9px] text-slate-400 mt-1.5">{new Date(n.created_at).toLocaleString("id-ID")}</p>
                  </div>
                  {!n.is_read && (
                    <button 
                      onClick={() => markAsRead(n.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition h-fit"
                      title="Tandai dibaca"
                    >
                      <Check size={14} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
