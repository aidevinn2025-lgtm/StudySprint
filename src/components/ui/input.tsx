import React from "react";
import { Input as ShadcnInput } from "@/components/ui/input";

const Input = ({ children, ...props }: React.ComponentProps<typeof ShadcnInput>) => {
  return <ShadcnInput {...props}>{children}</ShadcnInput>;
};

export default Input;