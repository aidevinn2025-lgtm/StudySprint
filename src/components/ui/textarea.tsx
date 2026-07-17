import React from "react";
import { Textarea as ShadcnTextarea } from "@/components/ui/textarea";

const Textarea = ({ children, ...props }: React.ComponentProps<typeof ShadcnTextarea>) => {
  return <ShadcnTextarea {...props}>{children}</ShadcnTextarea>;
};

export default Textarea;