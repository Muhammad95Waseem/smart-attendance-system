"use client";

import { useEffect, useState } from "react";
import { Users, Search, RefreshCw, UserX, Trash2 } from "lucide-react";
import { getStudents, getStudentImageUrl, Student } from "@/lib/api";
import { ToastContainer, useToast } from "@/components/Toast";
import { clsx } from "clsx";
import Image from "next/image";

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [filtered, setFiltered] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { toasts, addToast, dismiss } = useToast();

  /** Fetch all students from backend */
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const data = await getStudents();
      setStudents(data);
      setFiltered(data);
    } catch (err: unknown) {
      addToast("error", "Load Failed", err instanceof Error ? err.message : "Cannot load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStudents(); }, []);

  /** Filter students by name or ID as user types */
  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      students.filter(
        (s) => s.name.toLowerCase().includes(q) || s.student_id.toLowerCase().includes(q)
      )
    );
  }, [search, students]);

  const Avatar = ({ student }: { student: Student }) => {
    const [imgError, setImgError] = useState(false);
    const initials = student.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

    if (imgError) {
      return (
        <div className="w-full h-40 flex items-center justify-center bg-surface border-b border-border">
          <span className="font-display text-2xl font-bold text-cyan-glow/60">{initials}</span>
        </div>
      );
    }

    return (
      <div className="w-full h-40 overflow-hidden border-b border-border relative bg-surface">
        <img
          src={getStudentImageUrl(student.student_id)}
          alt={student.name}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
          style={{ transform: "scaleX(-1)" }}
        />
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-panel/60 to-transparent" />
      </div>
    );
  };

  return (
    <div className="min-h-screen pt-16 bg-void bg-grid">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-8 animate-fade-in">
          <div>
            <p className="text-xs font-mono text-cyan-glow/60 uppercase tracking-[0.4em] mb-2">Module 02</p>
            <h1 className="font-display text-3xl font-bold text-text-primary uppercase tracking-wider">
              Student Roster
            </h1>
            <p className="text-sm font-body text-text-secondary mt-1">
              {students.length} student{students.length !== 1 ? "s" : ""} registered
            </p>
          </div>

          <button
            onClick={fetchStudents}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-widest border border-border text-text-secondary hover:text-cyan-glow hover:border-cyan-glow/40 transition-all disabled:opacity-40"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Search bar */}
        <div className="relative mb-8 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-panel border border-border pl-10 pr-4 py-3 text-sm font-body text-text-primary placeholder-text-muted focus:outline-none focus:border-cyan-glow/60 transition-colors"
          />
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="panel-card overflow-hidden animate-pulse">
                <div className="h-40 bg-surface" />
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-surface rounded w-3/4" />
                  <div className="h-2.5 bg-surface rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <UserX size={36} className="text-text-muted" />
            <p className="text-sm font-mono text-text-muted uppercase tracking-widest">
              {search ? "No students match your search" : "No students registered yet"}
            </p>
            {!search && (
              <a href="/register" className="text-xs font-mono text-cyan-glow border border-cyan-glow/40 px-4 py-2 hover:bg-cyan-glow/10 transition-colors uppercase tracking-widest">
                Register First Student →
              </a>
            )}
          </div>
        )}

        {/* Student grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.map((student, i) => (
              <div
                key={student.id}
                className="panel-card overflow-hidden hover:border-cyan-glow/30 hover:shadow-card-hover transition-all duration-300 group animate-fade-in"
                style={{ animationDelay: `${Math.min(i * 0.05, 0.4)}s` }}
              >
                <Avatar student={student} />

                <div className="p-4">
                  <h3 className="font-display text-sm font-semibold text-text-primary uppercase tracking-wider truncate group-hover:text-cyan-glow transition-colors">
                    {student.name}
                  </h3>
                  <p className="text-xs font-mono text-text-muted mt-1">
                    ID: <span className="text-cyan-glow/70">{student.student_id}</span>
                  </p>
                </div>

                {/* Bottom accent bar */}
                <div className="h-0.5 bg-gradient-to-r from-cyan-glow/0 via-cyan-glow/40 to-cyan-glow/0 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        )}
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
