import React from "react";
import { Button } from "@/components/ui/button";

const TopNavigation = () => {
  return (
    <header className="bg-background p-4 flex justify-between items-center">
      <h1 className="text-xl font-bold">My App</h1>
      <Button variant="outline" onClick={() => console.log("Logout")}>
        Logout
      </Button>
    </header>
  );
};

export default TopNavigation;