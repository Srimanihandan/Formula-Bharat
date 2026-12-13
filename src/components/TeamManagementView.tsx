import React, { useState } from "react";
import { 
  Users, 
  Calendar, 
  Clipboard, 
  CheckCircle, 
  AlertCircle, 
  Plus, 
  UserPlus, 
  BookOpen, 
  TrendingUp, 
  ChevronRight,
  Briefcase,
  Check,
  Award
} from "lucide-react";

interface Member {
  id: string;
  name: string;
  role: string;
  subsystem: string;
  avatarInitials: string;
  status: "active_wall" | "active_bay" | "standby" | "off";
  skills: string[];
}

interface Task {
  id: string;
  title: string;
  assignedTo: string;
  dueDate: string;
  status: "todo" | "in_progress" | "review" | "done";
  subsystem: string;
}

export default function TeamManagementView() {
  const [activeTab, setActiveTab] = useState<"roster" | "tasks" | "matrix" | "org">("roster");
  
  // Roster members state
  const [members, setMembers] = useState<Member[]>([
    { id: "1", name: "Arjun R.", role: "Team Captain", subsystem: "Leadership", avatarInitials: "AR", status: "active_wall", skills: ["Embedded Systems", "CAD Design", "Data Analytics"] },
    { id: "2", name: "Neha S.", role: "Accumulator Chief", subsystem: "Accumulator / BMS", avatarInitials: "NS", status: "active_bay", skills: ["BMS Packaging", "Wiring Schematics", "Thermal Simulation"] },
    { id: "3", name: "Rahul K.", role: "Powertrain Lead", subsystem: "Powertrain", avatarInitials: "RK", status: "standby", skills: ["Motor Dynamics", "Inverter Calibration", "Mechanical Machining"] },
    { id: "4", name: "Priya M.", role: "Aerodynamics Head", subsystem: "Aerodynamics", avatarInitials: "PM", status: "active_wall", skills: ["CFD Analysis", "Composite Layering", "3D Printing"] },
    { id: "5", name: "Vikram A.", role: "Suspension Chief", subsystem: "Suspension", avatarInitials: "VA", status: "active_bay", skills: ["Suspension Kinematics", "FEA Analysis", "Tig Welding"] },
    { id: "6", name: "Kiran P.", role: "Driver", subsystem: "Dynamic Operations", avatarInitials: "KP", status: "standby", skills: ["Race Craft", "Friction Circles", "Reaction Coaching"] },
  ]);

  // Task list states
  const [tasks, setTasks] = useState<Task[]>([
    { id: "t1", title: "Brake System Plausibility (BSPD) PCB validation", assignedTo: "Arjun R.", dueDate: "July 20, 2026", status: "done", subsystem: "Electronics" },
    { id: "t2", title: "Composite Monocoque shear strength calculations (SES)", assignedTo: "Priya M.", dueDate: "July 24, 2026", status: "in_progress", subsystem: "Aerodynamics" },
    { id: "t3", title: "Nomex insulating film packing for 96S module casing", assignedTo: "Neha S.", dueDate: "July 28, 2026", status: "todo", subsystem: "Accumulator" },
    { id: "t4", title: "Ohlins dampening travel sensor calibration curves", assignedTo: "Vikram A.", dueDate: "July 18, 2026", status: "review", subsystem: "Suspension" },
    { id: "t5", title: "Inverter cooling hose clamping line layout simulation", assignedTo: "Rahul K.", dueDate: "Aug 02, 2026", status: "todo", subsystem: "Powertrain" }
  ]);

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskAssignee, setNewTaskAssignee] = useState(members[0].name);
  const [newTaskSubsystem, setNewTaskSubsystem] = useState("Suspension");

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const t: Task = {
      id: `t-${Date.now()}`,
      title: newTaskTitle,
      assignedTo: newTaskAssignee,
      dueDate: "Aug 10, 2026",
      status: "todo",
      subsystem: newTaskSubsystem
    };
    setTasks(prev => [...prev, t]);
    setNewTaskTitle("");
  };

  const toggleTaskStatus = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const nextStatus: Record<string, Task["status"]> = {
          "todo": "in_progress",
          "in_progress": "review",
          "review": "done",
          "done": "todo"
        };
        return { ...t, status: nextStatus[t.status] };
      }
      return t;
    }));
  };

  // Metrics for tasks
  const todoCount = tasks.filter(t => t.status === "todo").length;
  const progressCount = tasks.filter(t => t.status === "in_progress").length;
  const reviewCount = tasks.filter(t => t.status === "review").length;
  const doneCount = tasks.filter(t => t.status === "done").length;

  return (
    <div className="space-y-6 text-left" id="team-management-view">
      {/* Title section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600 animate-pulse" /> Team & Pit Crew Command Board
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Manage your crew roster, assign subsystem development sprints, track skill matrix mapping, and review the organization chart.
          </p>
        </div>

        {/* Inner Tabs navigation */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button 
            onClick={() => setActiveTab("roster")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === "roster" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            Crew Roster
          </button>
          <button 
            onClick={() => setActiveTab("tasks")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === "tasks" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            Sprint Planner
          </button>
          <button 
            onClick={() => setActiveTab("matrix")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === "matrix" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            Skill Matrix
          </button>
          <button 
            onClick={() => setActiveTab("org")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === "org" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            Org Chart
          </button>
        </div>
      </div>

      {activeTab === "roster" && (
        <div className="space-y-6">
          {/* Summary stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200/60 rounded-xl p-4 shadow-sm">
              <span className="text-[10px] font-black text-indigo-600 uppercase">Active Pitwall Status</span>
              <p className="text-xl font-extrabold text-slate-800 mt-1">2 Leads Online</p>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-xl p-4 shadow-sm">
              <span className="text-[10px] font-black text-indigo-600 uppercase">Active Garage Bays</span>
              <p className="text-xl font-extrabold text-slate-800 mt-1">2 Engineers Active</p>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-xl p-4 shadow-sm">
              <span className="text-[10px] font-black text-indigo-600 uppercase">Meeting Attendance</span>
              <p className="text-xl font-extrabold text-slate-800 mt-1">94% Core Average</p>
            </div>
          </div>

          {/* Members grid list */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {members.map((member) => (
              <div key={member.id} className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 flex items-center justify-center font-black text-indigo-700 text-lg shadow-sm">
                    {member.avatarInitials}
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-slate-800 text-sm leading-none">{member.name}</h4>
                    <p className="text-xs text-slate-400 font-bold">{member.role}</p>
                    <p className="text-[10px] text-indigo-600 font-bold bg-indigo-50/50 border border-indigo-50 px-1.5 py-0.5 rounded-full inline-block">
                      {member.subsystem}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-50 pt-3 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Live Status</span>
                  <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                    member.status === "active_wall" 
                      ? "bg-rose-50 text-rose-600 border border-rose-100" 
                      : member.status === "active_bay"
                      ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                      : "bg-slate-50 text-slate-400 border border-slate-100"
                  }`}>
                    {member.status === "active_wall" ? "Pitwall Stream" : member.status === "active_bay" ? "Active In Bay" : "Standby"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "tasks" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Quick Task Creation */}
          <div className="lg:col-span-4 bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
              Add Design Sprint Task
            </h3>
            <form onSubmit={handleAddTask} className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">Task Title</label>
                <input 
                  type="text"
                  placeholder="e.g. Conduct firewall composite structural FEA"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="bg-slate-50 text-slate-800 placeholder-slate-400 border border-slate-200 text-xs rounded-lg px-3 py-2 w-full outline-none focus:border-indigo-500 font-medium transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">Assignee</label>
                <select 
                  value={newTaskAssignee}
                  onChange={(e) => setNewTaskAssignee(e.target.value)}
                  className="bg-slate-50 text-slate-800 border border-slate-200 text-xs rounded-lg px-3 py-2 w-full outline-none focus:border-indigo-500 font-semibold transition-all"
                >
                  {members.map(m => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">Subsystem</label>
                <select 
                  value={newTaskSubsystem}
                  onChange={(e) => setNewTaskSubsystem(e.target.value)}
                  className="bg-slate-50 text-slate-800 border border-slate-200 text-xs rounded-lg px-3 py-2 w-full outline-none focus:border-indigo-500 font-semibold transition-all"
                >
                  <option value="Suspension">Suspension</option>
                  <option value="Chassis">Chassis</option>
                  <option value="Aerodynamics">Aerodynamics</option>
                  <option value="Accumulator">Accumulator</option>
                  <option value="Powertrain">Powertrain</option>
                  <option value="Electronics">Electronics</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Task
              </button>
            </form>
          </div>

          {/* Sprints Board columns */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex justify-between items-center bg-slate-100 p-2 rounded-xl text-[10.5px] font-black text-slate-500 uppercase tracking-wider border border-slate-200">
              <span className="px-2">Todo ({todoCount})</span>
              <span className="px-2">In Progress ({progressCount})</span>
              <span className="px-2">Review ({reviewCount})</span>
              <span className="px-2">Done ({doneCount})</span>
            </div>

            <div className="space-y-3">
              {tasks.map((task) => (
                <div 
                  key={task.id} 
                  onClick={() => toggleTaskStatus(task.id)}
                  className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer flex justify-between items-center"
                >
                  <div className="space-y-1.5 max-w-lg">
                    <div className="flex items-center gap-2">
                      <span className={`text-[8.5px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded ${
                        task.status === "todo" 
                          ? "bg-slate-100 text-slate-500 border border-slate-200"
                          : task.status === "in_progress"
                          ? "bg-blue-50 text-blue-700 border border-blue-100"
                          : task.status === "review"
                          ? "bg-amber-50 text-amber-700 border border-amber-100"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                      }`}>
                        {task.status.replace("_", " ")}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold">&bull; Due {task.dueDate}</span>
                    </div>
                    <h4 className="font-extrabold text-slate-800 text-xs">{task.title}</h4>
                    <p className="text-[10px] text-slate-400 font-bold">
                      Assigned to <span className="text-slate-600 font-bold">{task.assignedTo}</span> ({task.subsystem})
                    </p>
                  </div>
                  
                  <div className="w-5 h-5 rounded bg-slate-50 border border-slate-200 text-slate-400 flex items-center justify-center font-bold text-xs shrink-0 hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                    {task.status === "done" ? "✓" : "→"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "matrix" && (
        <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-indigo-600" /> Subsystem Engineering Skill Matrix
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold">
                  <th className="p-3">Team Member</th>
                  <th className="p-3">Department Role</th>
                  <th className="p-3">Top Competencies</th>
                  <th className="p-3 text-right">Self-Audit Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {members.map(m => (
                  <tr key={m.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-extrabold text-slate-800">{m.name}</td>
                    <td className="p-3 font-semibold text-indigo-700 text-[11px]">{m.role}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1.5">
                        {m.skills.map(s => (
                          <span key={s} className="bg-indigo-50/50 text-indigo-700 text-[9.5px] font-bold px-2 py-0.5 rounded border border-indigo-50">
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-right">
                      <span className="text-[9.5px] font-black uppercase text-emerald-600 flex items-center gap-1 justify-end">
                        <Check className="w-3.5 h-3.5 text-emerald-500" /> Approved Lead
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "org" && (
        <div className="bg-white border border-slate-200/60 rounded-xl p-6 shadow-sm space-y-8 flex flex-col items-center">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 w-full">
            Functional Structure & Organizational Chart
          </h3>

          <div className="flex flex-col items-center gap-6 max-w-lg w-full text-center">
            {/* Captain Node */}
            <div className="bg-indigo-600 text-white p-3.5 rounded-xl shadow-md w-56">
              <h4 className="font-extrabold text-xs">Arjun R.</h4>
              <p className="text-[10px] text-indigo-200 uppercase font-black tracking-widest mt-0.5">Team Captain</p>
            </div>

            {/* Downward connector pipe */}
            <div className="w-0.5 h-6 bg-slate-200 relative">
              <span className="absolute bottom-0 -left-1 w-2.5 h-2.5 bg-slate-200 rounded-full" />
            </div>

            {/* Department Nodes Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
              <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl shadow-sm">
                <h4 className="font-extrabold text-xs text-slate-800">Neha S.</h4>
                <p className="text-[9px] text-slate-400 uppercase font-bold tracking-widest mt-0.5">Accumulator Chief</p>
              </div>

              <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl shadow-sm">
                <h4 className="font-extrabold text-xs text-slate-800">Priya M.</h4>
                <p className="text-[9px] text-slate-400 uppercase font-bold tracking-widest mt-0.5">Aerodynamics Head</p>
              </div>

              <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl shadow-sm">
                <h4 className="font-extrabold text-xs text-slate-800">Rahul K.</h4>
                <p className="text-[9px] text-slate-400 uppercase font-bold tracking-widest mt-0.5">Powertrain Lead</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
