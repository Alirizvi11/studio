"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { create } from 'zustand';
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { ShieldCheck, User, LogOut } from "lucide-react";
import { useToast } from "@/hooks/use-toast";


// In a real app, this would come from a secure backend
const ADMIN_WALLET_ADDRESS = "0x1fecffb1b8e5099bbcc9364deafac988204c0f5a"; 

type UserRole = "admin" | "user" | "guest";

interface RoleState {
  walletAddress: string | null;
  role: UserRole;
  isLoggedIn: boolean;
  setWalletAddress: (address: string | null) => void;
  setRole: (role: UserRole, isLoggedIn: boolean) => void;
  connectWallet: (isAdminCheck: boolean) => Promise<void>;
  logout: () => void;
}

export const useRoleStore = create<RoleState>((set, get) => ({
    walletAddress: null,
    role: "guest",
    isLoggedIn: false,
    setWalletAddress: (address) => set({ walletAddress: address }),
    setRole: (role, isLoggedIn) => set({ role, isLoggedIn }),
    logout: () => {
        set({ role: "guest", isLoggedIn: false, walletAddress: null });
    },
    connectWallet: async (isAdminCheck) => {
        if (window.ethereum) {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                const address = accounts[0];
                set({ walletAddress: address });

                if (isAdminCheck) {
                    if (address.toLowerCase() === ADMIN_WALLET_ADDRESS.toLowerCase()) {
                        set({ role: "admin", isLoggedIn: true });
                    } else {
                        // If admin check fails, we don't log them in as admin
                        set({ role: "guest", isLoggedIn: false });
                        throw new Error("This wallet is not authorized for admin access.");
                    }
                } else {
                    set({ role: "user", isLoggedIn: true });
                }
            } catch (error: any) {
                console.error("Error connecting to MetaMask", error);
                get().logout(); // Ensure clean state on error
                // Create a more user-friendly error to be caught by the component
                const message = error.code === 4001 
                    ? "The connection request was rejected by the user."
                    : `Failed to connect to MetaMask. Please try again. (${error.message || ""})`;
                throw new Error(message);
            }
        } else {
            alert("MetaMask is not installed. Please install it to use this feature.");
            throw new Error("MetaMask is not installed.");
        }
    }
}));


const Header = () => {
  const [scrolled, setScrolled] = React.useState(false);
  const { isLoggedIn, role, walletAddress, logout } = useRoleStore();
  const { toast } = useToast();
  const router = useRouter();


  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    toast({ title: "Logged Out", description: "You have been successfully logged out." });
    router.push('/login');
  }

  const navItems = [
    { name: "Features", href: "#features" },
    { name: "Demo", href: "#demo" },
    { name: "Admin", href: "/admin", adminOnly: true },
    { name: "Mission", href: "#spiritual" },
    { name: "Contact", href: "#contact" },
  ];

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        "bg-background/80 backdrop-blur-sm",
        scrolled ? "shadow-md border-b border-white/5" : ""
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <Logo className="h-8 w-8 text-primary" />
          <span className="font-bold text-lg">MedLedger</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            if (item.href.startsWith("#")) {
               return (
                 <Link
                    key={item.name}
                    href={"/" + item.href}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {item.name}
                  </Link>
               )
            }
            if (item.adminOnly && role !== 'admin') {
              return null;
            }
            return (
              <Link
                key={item.name}
                href={item.href}
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                {item.name}
              </Link>
            )
           })}
        </nav>
        <div className="flex items-center gap-4">
           {isLoggedIn ? (
            <>
                <Link href="/dashboard">
                    <Button>
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Dashboard
                    </Button>
                </Link>
                {role === 'admin' && walletAddress && (
                    <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground bg-card px-3 py-1.5 rounded-md border">
                        <User className="h-4 w-4 text-primary" />
                        <span>{`${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}`}</span>
                    </div>
                )}
                <Button variant="outline" size="icon" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" />
                </Button>
            </>
           ) : (
             <Link href="/login">
                <Button>
                    <User className="mr-2 h-4 w-4" />
                    Login
                </Button>
            </Link>
           )}
        </div>
      </div>
    </header>
  );
};

declare global {
  interface Window {
    ethereum?: any;
  }
}

export default Header;
