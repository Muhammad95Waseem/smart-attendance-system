"use client";

import { useEffect, useState } from "react";
import { ClipboardList, Search, Filter, RefreshCw, Calendar, Download } from "lucide-react";
import { getAttendance, getStudents, getTodaySummary, AttendanceRecord, Student, TodaySummary } from "@/lib/api";
import { ToastContainer, useToast } from "@/components/Toast";
import { format } from "date-fns";

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [summary, setSummary] = useState<TodaySummary | null>(null);
  const [loading, setLoading] = useState(true);

  const [filterStudent, setFilterStudent] = useState("");
  const [filterDate, setFilterDate] = useState("");

  const { toasts, addToast, dismiss } = useToast();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [recs, studs, sum] = await Promise.all([
        getAttendance({ student_id: filterStudent || undefined, date_filter: filterDate || undefined }),
        getStudents(),
        getTodaySummary(),
      ]);
      setRecords(recs);
      setStudents(studs);
      setSummary(sum);
    } catch (err: unknown) {
      addToast("error", "Load Failed", err instanceof Error ? err.message : "Cannot load attendance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const applyFilters = () => fetchData();

  const clearFilters = () => {
    setFilterStudent("");
    setFilterDate("");
    setTimeout(fetchData, 0);
  };

  /** Export current records to CSV */
  const exportCSV = () => {
    const header = "Name,Student ID,Date,Time\n";
    const rows = records.map((r) => `${r.student_name},${r.student_id},${r.date},${r.time}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "attendance.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const StatCard = ({ label, value, color }: { label: string; value: number; color: string }) => (
    <div className="panel-card p-5">
      <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2">{label}</p>
      <p className={`font-display text-3xl font-bold ${color}`}>{value}</p>
    </div>
  );

  return (
    <div className="min-h-screen pt-16 bg-void bg-grid">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-8 animate-fade-in">
          <div>
            <p className="text-xs font-mono text-cyan-glow/60 uppercase tracking-[0.4em] mb-2">Module 03</p>
            <h1 className="font-display text-3xl font-bold text-text-primary uppercase tracking-wider">
              Attendance History
            </h1>
            <p className="text-sm font-body text-text-secondary mt-1">
              {records.length} record{records.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="flex gap-2">
            <button onClick={exportCSV} disabled={records.length === 0}
              className="flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-widest border border-border text-text-secondary hover:text-cyan-glow hover:border-cyan-glow/40 transition-all disabled:opacity-40">
              <Download size={12} /> Export CSV
            </button>
            <button onClick={fetchData} disabled={loading}
              className="flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-widest border border-border text-text-secondary hover:text-cyan-glow hover:border-cyan-glow/40 transition-all disabled:opacity-40">
              <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
        </div>

        {/* Today's summary cards */}
        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <StatCard label="Registered"  value={summary.total_registered} color="text-text-primary" />
            <StatCard label="Present Today" value={summary.total_present} color="text-emerald-glow" />
            <StatCard label="Absent Today"  value={summary.total_absent}  color="text-crimson-glow" />
            <StatCard label="Total Records" value={records.length} color="text-cyan-glow" />
          </div>
        )}

        {/* Filters */}
        <div className="panel-card p-5 mb-6 animate-fade-in" style={{ animationDelay: "0.15s" }}>
          <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-4 flex items-center gap-2">
            <Filter size={10} /> Filters
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={filterStudent}
              onChange={(e) => setFilterStudent(e.target.value)}
              className="flex-1 bg-surface border border-border px-3 py-2 text-xs font-mono text-text-primary focus:outline-none focus:border-cyan-glow/60 transition-colors"
            >
              <option value="">All Students</option>
              {students.map((s) => (
                <option key={s.id} value={s.student_id}>{s.name} ({s.student_id})</option>
              ))}
            </select>

            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="flex-1 bg-surface border border-border px-3 py-2 text-xs font-mono text-text-primary focus:outline-none focus:border-cyan-glow/60 transition-colors"
            />

            <button onClick={applyFilters}
              className="px-6 py-2 text-xs font-mono uppercase tracking-widest border border-cyan-glow/60 text-cyan-glow hover:bg-cyan-glow/10 transition-colors">
              Apply
            </button>
            <button onClick={clearFilters}
              className="px-6 py-2 text-xs font-mono uppercase tracking-widest border border-border text-text-secondary hover:text-text-primary transition-colors">
              Clear
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="panel-card overflow-hidden animate-fade-in" style={{ animationDelay: "0.2s" }}>
          {/* Table header */}
          <div className="grid grid-cols-4 px-6 py-3 border-b border-border bg-surface/50">
            {["Student Name", "Student ID", "Date", "Time"].map((col) => (
              <span key={col} className="text-[10px] font-mono text-text-muted uppercase tracking-widest">{col}</span>
            ))}
          </div>

          {/* Loading rows */}
          {loading && (
            <div className="divide-y divide-border/40">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="grid grid-cols-4 px-6 py-4 animate-pulse">
                  {Array.from({ length: 4 }).map((_, j) => (
                    <div key={j} className="h-3 bg-surface rounded w-3/4" />
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* Empty */}
          {!loading && records.length === 0 && (
            <div className="py-16 text-center">
              <Calendar size={28} className="mx-auto mb-3 text-text-muted" />
              <p className="text-xs font-mono text-text-muted uppercase tracking-widest">No attendance records found</p>
            </div>
          )}

          {/* Records */}
          {!loading && records.length > 0 && (
            <div className="divide-y divide-border/40 max-h-[60vh] overflow-y-auto">
              {records.map((r, i) => (
                <div
                  key={r.id}
                  className="grid grid-cols-4 px-6 py-4 hover:bg-surface/40 transition-colors group animate-fade-in"
                  style={{ animationDelay: `${Math.min(i * 0.03, 0.5)}s` }}
                >
                  <span className="text-sm font-body text-text-primary group-hover:text-cyan-glow transition-colors truncate pr-2">
                    {r.student_name}
                  </span>
                  <span className="text-xs font-mono text-cyan-glow/70 self-center">{r.student_id}</span>
                  <span className="text-xs font-mono text-text-secondary self-center">
                    {format(new Date(r.date), "dd MMM yyyy")}
                  </span>
                  <span className="text-xs font-mono text-text-muted self-center">{r.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
