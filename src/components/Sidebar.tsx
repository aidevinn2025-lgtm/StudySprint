import React from "react";
import { Link } from "react-router-dom";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Menu, LayoutDashboard, Target, Play, History, Settings } from "lucide-react";

const Sidebar = () => {
  return (
    <aside className="bg-zinc-900 text-zinc-100 p-4 w-64 flex flex-col justify-between h-screen border-r border-zinc-800">
      <div className="space-y-6">
        <div className="flex items-center gap-2 px-2">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Target className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">Neon Kraken</span>
        </div>

        <nav className="space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
          <Link
            to="/goals"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <Target className="h-4 w-4" />
            Goals
          </Link>
          <Link
            to="/sessions"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <Play className="h-4 w-4" />
            Sessions
          </Link>
          <Link
            to="/history"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <History className="h-4 w-4" />
            History
          </Link>
          <Link
            to="/settings"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
        </nav>
      </div>

      <div className="border-t border-zinc-800 pt-4">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors">
            <span className="flex items-center gap-2">
              <Menu className="h-4 w-4" />
              Quick Menu
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-zinc-900 border-zinc-800 text-zinc-100">
            <DropdownMenuItem asChild>
              <Link to="/" className="cursor-pointer">Dashboard</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/goals" className="cursor-pointer">Goals</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/sessions" className="cursor-pointer">Sessions</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/history" className="cursor-pointer">History</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/settings" className="cursor-pointer">Settings</Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
};

export default Sidebar;