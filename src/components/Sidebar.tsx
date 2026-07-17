import React from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const Sidebar = () => {
  return (
    <aside className="bg-sidebar p-4 w-64 flex flex-col justify-between h-screen">
      <div>
        <h2 className="text-lg font-bold mb-4">My App</h2>
        <DropdownMenu>
          <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem href="/">Dashboard</DropdownMenuItem>
            <DropdownMenuItem href="/goals">Goals</DropdownMenuItem>
            <DropdownMenuItem href="/sessions">Sessions</DropdownMenuItem>
            <DropdownMenuItem href="/history">History</DropdownMenuItem>
            <DropdownMenuItem href="/settings">Settings</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
};

export default Sidebar;