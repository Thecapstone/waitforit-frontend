import React from "react";
import { ArrowRight } from "lucide-react";

interface SignUpButtonProps {
  signedIn: boolean;
  onSignUp: () => void;
  onOpenProfile: () => void;
}

export const SignUpButton: React.FC<SignUpButtonProps> = ({
  signedIn,
  onSignUp,
  onOpenProfile,
}) => (
  <div className="flex justify-center">
    <button
      type="button"
      onClick={signedIn ? onOpenProfile : onSignUp}
      className="shadow-glow px-6 py-3.5 rounded-full bg-[#6B7A3D] hover:bg-[#576431] text-[#FAF8F3] text-xs font-serif uppercase tracking-widest font-bold border border-[#576431] flex items-center space-x-2 transition-all transform hover:-translate-y-0.5"
    >
      <span>{signedIn ? "Go to your profile" : "Sign Up"}</span>
      <ArrowRight className="w-4 h-4" />
    </button>
  </div>
);
