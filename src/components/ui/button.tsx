import React from "react";
import { Button as ShadcnButton } from "@/components/ui/button";

const Button = ({ children, ...props }: React.ComponentProps<typeof ShadcnButton>) => {
  return <ShadcnButton {...props}>{children}</ShadcnButton>;
};

export default Button;