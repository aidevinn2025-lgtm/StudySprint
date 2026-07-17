import React from "react";
import { Menu, MenuItem } from "@/components/ui/menu";

const Sidebar = () => {
  return (
    <aside className="bg-sidebar p-4 w-64 flex flex-col justify-between h-screen">
      <div>
        <h2 className="text-lg font-bold mb-4">My App</h2>
        <Menu>
          <MenuItem href="/">Dashboard</MenuItem>
          <MenuItem href="/goals">Goals</MenuItem>
          <MenuItem href="/sessions">Sessions</MenuItem>
          <MenuItem href="/history">History</MenuItem>
          <MenuItem href="/settings">Settings</MenuItem>
        </Menu>
      </div>
    </aside>
  );
};

export default Sidebar;